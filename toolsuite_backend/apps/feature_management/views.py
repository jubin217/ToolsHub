from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.decorators import login_required
from .utils import (
    get_available_tools, get_tools_by_category, can_user_use_tool,
    get_tool_usage_info, save_user_tool_result, track_guest_usage,
    get_user_tool_usage
)
from .models import Tool, UserToolResult


@api_view(['GET'])
@permission_classes([])  # Public endpoint
def get_public_tools(request):
    """Get ALL tools available - show everything but indicate access levels"""
    # Get ALL active tools (except disabled ones)
    tools = Tool.objects.filter(
        is_active=True).exclude(access_level='disabled')

    tools_data = []
    for tool in tools:
        tools_data.append({
            'id': tool.id,
            'name': tool.name,
            'slug': tool.slug,
            'description': tool.description,
            'icon': tool.icon,
            'category': tool.category.name,
            'access_level': tool.access_level,
            'supports_guest_usage': tool.supports_guest_usage,
            'supports_result_persistence': tool.supports_result_persistence,
            'requires_login_for_usage': tool.requires_login_for_usage,
            'is_premium': tool.access_level == 'premium',
            'is_public': tool.access_level == 'public',
            'file_size_limit': tool.file_size_limit,
        })

    return Response({'tools': tools_data})

@api_view(['GET'])
@permission_classes([])  # Public endpoint
def get_tools_categorized(request):
    """Get ALL tools grouped by category - show everything to everyone"""
    # Get ALL active tools (except disabled ones)
    tools = Tool.objects.filter(
        is_active=True).exclude(access_level='disabled')

    # Group by category
    from collections import defaultdict
    categories = defaultdict(list)

    for tool in tools.select_related('category'):
        if tool.category.is_active:
            categories[tool.category].append(tool)

    categories_data = []
    for category, category_tools in categories.items():
        tools_data = []
        for tool in category_tools:
            tools_data.append({
                'id': tool.id,
                'name': tool.name,
                'slug': tool.slug,
                'description': tool.description,
                'icon': tool.icon,
                'access_level': tool.access_level,
                'supports_guest_usage': tool.supports_guest_usage,
                'supports_result_persistence': tool.supports_result_persistence,
                'requires_login_for_usage': tool.requires_login_for_usage,
                'is_premium': tool.access_level == 'premium',
                'is_public': tool.access_level == 'public',
            })

        categories_data.append({
            'category': {
                'id': category.id,
                'name': category.name,
                'icon': category.icon,
                'description': category.description,
            },
            'tools': tools_data
        })

    return Response({'categories': categories_data})

@api_view(['POST'])
def check_tool_access(request):
    """Check if user can access a specific tool"""
    tool_slug = request.data.get('tool_slug')
    action = request.data.get('action', 'use')

    if not tool_slug:
        return Response({'error': 'Tool slug is required'}, status=status.HTTP_400_BAD_REQUEST)

    can_access, message = can_user_use_tool(request.user, tool_slug, action)

    # Get usage info
    usage_info = get_tool_usage_info(
        request.user, tool_slug, request.session.session_key)

    return Response({
        'can_access': can_access,
        'message': message,
        'tool_slug': tool_slug,
        'action': action,
        'usage_info': usage_info,
        'requires_login': can_access and request.user.is_authenticated
    })


@api_view(['GET'])
@permission_classes([])  # Public endpoint
def get_upcoming_tools(request):
    """Get list of upcoming tools"""
    upcoming_tools = Tool.objects.filter(
        is_active=True,
        access_level='upcoming'
    ).order_by('launch_date', 'display_order')

    tools_data = []
    for tool in upcoming_tools:
        tools_data.append({
            'name': tool.name,
            'slug': tool.slug,
            'description': tool.description,
            'icon': tool.icon,
            'launch_date': tool.launch_date.isoformat() if tool.launch_date else None,
            'category': tool.category.name,
        })

    return Response({'upcoming_tools': tools_data})


@api_view(['POST'])
def save_tool_result(request):
    """Save tool result for logged-in user"""
    if not request.user.is_authenticated:
        return Response({'error': 'Login required to save results'}, status=status.HTTP_401_UNAUTHORIZED)

    tool_slug = request.data.get('tool_slug')
    result_data = request.data.get('result_data', {})
    files = request.data.get('files', [])
    input_data = request.data.get('input_data', {})

    result = save_user_tool_result(
        request.user, tool_slug, result_data, files, input_data)

    if not result:
        return Response({'error': 'Failed to save result'}, status=status.HTTP_400_BAD_REQUEST)

    return Response({
        'success': True,
        'result_id': result.id,
        'message': 'Result saved successfully'
    })


@api_view(['GET'])
def get_user_tool_history(request, tool_slug):
    """Get user's history for a specific tool"""
    if not request.user.is_authenticated:
        return Response({'error': 'Login required'}, status=status.HTTP_401_UNAUTHORIZED)

    results = UserToolResult.objects.filter(
        user=request.user, tool__slug=tool_slug)

    results_data = []
    for result in results:
        results_data.append({
            'id': result.id,
            'result_data': result.result_data,
            'files': result.files,
            'input_data': result.input_data,
            'created_at': result.created_at.isoformat(),
            'tool_name': result.tool.name,
        })

    return Response({'results': results_data})


@api_view(['POST'])
@permission_classes([])  # Public endpoint
def track_guest_usage(request):
    """Track guest tool usage for rate limiting"""
    tool_slug = request.data.get('tool_slug')
    session_key = request.session.session_key

    if not session_key:
        return Response({'error': 'Session required'}, status=status.HTTP_400_BAD_REQUEST)

    guest_session = track_guest_usage(tool_slug, session_key)

    if not guest_session:
        return Response({'error': 'Tool not found'}, status=status.HTTP_404_NOT_FOUND)

    usage_info = get_tool_usage_info(request.user, tool_slug, session_key)

    return Response({
        'success': True,
        'usage_info': usage_info,
        'message': 'Usage tracked successfully'
    })


@api_view(['GET'])
def get_tool_usage(request, tool_slug):
    """Get current usage information for a tool"""
    usage_info = get_tool_usage_info(
        request.user, tool_slug, request.session.session_key)

    if not usage_info:
        return Response({'error': 'Tool not found'}, status=status.HTTP_404_NOT_FOUND)

    return Response({'usage_info': usage_info})
