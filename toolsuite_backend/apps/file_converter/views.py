import os
import time
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.core.files.storage import default_storage
from django.conf import settings

from .models import ConversionTask, SupportedFormat
from .converters import ConverterFactory
from apps.feature_management.models import Tool

@api_view(['GET'])
@permission_classes([AllowAny])
def get_supported_formats(request):
    """
    Get all supported file formats and conversions
    """
    try:
        conversions = ConverterFactory.get_supported_conversions()
        
        # Group by category for frontend
        format_categories = {
            'documents': {
                'name': 'Documents',
                'formats': ['doc', 'docx', 'txt', 'pdf'],
                'icon': '📄'
            },
            'images': {
                'name': 'Images', 
                'formats': ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'],
                'icon': '🖼️'
            },
            'pdf': {
                'name': 'PDF',
                'formats': ['pdf', 'txt'],
                'icon': '📑'
            }
        }
        
        return Response({
            'conversions': conversions,
            'categories': format_categories,
            'max_file_size': 50 * 1024 * 1024,  # 50MB
        })
        
    except Exception as e:
        return Response(
            {'error': f'Failed to get supported formats: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['POST'])
@permission_classes([AllowAny])
def convert_file(request):
    """
    Convert a file from one format to another
    """
    try:
        file = request.FILES.get('file')
        target_format = request.POST.get('target_format', '').lower().strip()
        
        if not file:
            return Response(
                {'error': 'No file provided'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if not target_format:
            return Response(
                {'error': 'Target format is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get file extension
        original_name = file.name
        original_extension = original_name.split('.')[-1].lower() if '.' in original_name else ''
        
        if not original_extension:
            return Response(
                {'error': 'Could not determine file format'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if conversion is supported
        try:
            converter = ConverterFactory.get_converter(original_extension, target_format)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get or create tool instance
        tool, created = Tool.objects.get_or_create(
            slug='file-converter',
            defaults={
                'name': 'File Format Converter',
                'description': 'Convert between different file formats',
                'access_level': 'public',
                'is_active': True
            }
        )
        
        # Create conversion task
        user = request.user if request.user.is_authenticated else None
        conversion_task = ConversionTask.objects.create(
            user=user,
            original_filename=original_name,
            original_format=original_extension,
            target_format=target_format,
            file_size=file.size,
            status='processing'
        )
        
        # Save original file
        original_path = f'conversions/original/{conversion_task.id}_{original_name}'
        conversion_task.original_file.save(original_name, file)
        
        try:
            # Perform conversion
            start_time = time.time()
            
            # Reset file pointer
            conversion_task.original_file.seek(0)
            
            # Convert file
            converted_file = converter.convert(conversion_task.original_file, target_format)
            
            # Save converted file
            conversion_task.converted_file.save(converted_file.name, converted_file)
            
            # Update task status
            conversion_task.status = 'completed'
            conversion_task.conversion_time = time.time() - start_time
            conversion_task.save()
            
            # Track usage for registered users
            if user:
                from apps.feature_management.utils import track_tool_usage
                track_tool_usage(user, tool, {
                    'original_format': original_extension,
                    'target_format': target_format,
                    'file_size': file.size
                })
            
            # Prepare response
            response_data = {
                'id': conversion_task.id,
                'original_filename': original_name,
                'converted_filename': converted_file.name,
                'original_format': original_extension,
                'target_format': target_format,
                'file_size': file.size,
                'conversion_time': conversion_task.conversion_time,
                'download_url': f'/api/tools/file-converter/download/{conversion_task.id}/'
            }
            
            return Response(response_data)
            
        except Exception as e:
            conversion_task.status = 'failed'
            conversion_task.error_message = str(e)
            conversion_task.save()
            
            return Response(
                {'error': f'Conversion failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
    except Exception as e:
        return Response(
            {'error': f'File conversion failed: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
@permission_classes([AllowAny])
def download_converted_file(request, task_id):
    """
    Download converted file
    """
    try:
        conversion_task = ConversionTask.objects.get(id=task_id)
        
        if conversion_task.status != 'completed':
            return Response(
                {'error': 'File conversion not completed or failed'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if not conversion_task.converted_file:
            return Response(
                {'error': 'Converted file not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Serve file for download
        from django.http import FileResponse
        response = FileResponse(
            conversion_task.converted_file.open('rb'),
            as_attachment=True,
            filename=conversion_task.converted_file.name
        )
        
        return response
        
    except ConversionTask.DoesNotExist:
        return Response(
            {'error': 'Conversion task not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': f'Download failed: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_conversion_history(request):
    """
    Get user's conversion history
    """
    conversions = ConversionTask.objects.filter(user=request.user).order_by('-created_at')[:20]
    
    history_data = []
    for conversion in conversions:
        history_data.append({
            'id': conversion.id,
            'original_filename': conversion.original_filename,
            'original_format': conversion.original_format,
            'target_format': conversion.target_format,
            'status': conversion.status,
            'file_size': conversion.file_size,
            'created_at': conversion.created_at.isoformat(),
            'conversion_time': conversion.conversion_time,
        })
    
    return Response({'history': history_data})