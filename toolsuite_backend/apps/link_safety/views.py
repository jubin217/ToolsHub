from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt

from .models import SafetyCheckResult
from .safety_checker import LinkSafetyChecker
from apps.feature_management.models import Tool

@api_view(['POST'])
@permission_classes([AllowAny])
def check_link_safety(request):
    """
    Check the safety of a provided URL
    """
    url = request.data.get('url', '').strip()
    
    if not url:
        return Response(
            {'error': 'URL is required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Add http:// if missing
    if not url.startswith(('http://', 'https://')):
        url = 'https://' + url
    
    # Initialize safety checker
    checker = LinkSafetyChecker()
    
    try:
        # Perform safety analysis
        analysis_result = checker.check_url_safety(url)
        
        # Get or create tool instance
        tool, created = Tool.objects.get_or_create(
            slug='link-safety-checker',
            defaults={
                'name': 'Link Safety Checker',
                'description': 'Check if URLs are safe to visit',
                'access_level': 'public',
                'is_active': True
            }
        )
        
        # Save result for authenticated users
        user = request.user if request.user.is_authenticated else None
        
        safety_result = SafetyCheckResult.objects.create(
            user=user,
            url=url,
            safety_status=analysis_result.get('safety_status', 'unknown'),
            risk_score=analysis_result.get('risk_score', 50),
            is_phishing=analysis_result.get('is_phishing', False),
            is_malware=analysis_result.get('is_malware', False),
            is_spam=analysis_result.get('is_spam', False),
            has_ssl=analysis_result.get('has_ssl', False),
            domain_age_days=analysis_result.get('domain_age'),
            reputation_data=analysis_result.get('reputation_data', {})
        )
        
        # Track usage for registered users
        if user:
            from apps.feature_management.utils import track_tool_usage
            track_tool_usage(user, tool, {'url': url})
        
        # Prepare response
        response_data = {
            'id': safety_result.id,
            'url': url,
            'safety_status': safety_result.safety_status,
            'risk_score': safety_result.risk_score,
            'analysis': analysis_result,
            'checked_at': safety_result.checked_at.isoformat(),
            'result_id': safety_result.id
        }
        
        return Response(response_data)
        
    except Exception as e:
        return Response(
            {'error': f'Safety check failed: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_check_history(request):
    """
    Get user's link safety check history
    """
    checks = SafetyCheckResult.objects.filter(user=request.user).order_by('-checked_at')[:50]
    
    history_data = []
    for check in checks:
        history_data.append({
            'id': check.id,
            'url': check.url,
            'safety_status': check.safety_status,
            'risk_score': check.risk_score,
            'checked_at': check.checked_at.isoformat(),
            'has_ssl': check.has_ssl,
            'is_phishing': check.is_phishing
        })
    
    return Response({'history': history_data})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_check_result(request, result_id):
    """
    Get detailed result of a specific safety check
    """
    try:
        check = SafetyCheckResult.objects.get(id=result_id, user=request.user)
        
        result_data = {
            'id': check.id,
            'url': check.url,
            'safety_status': check.safety_status,
            'risk_score': check.risk_score,
            'checked_at': check.checked_at.isoformat(),
            'analysis_details': {
                'has_ssl': check.has_ssl,
                'is_phishing': check.is_phishing,
                'is_malware': check.is_malware,
                'is_spam': check.is_spam,
                'domain_age_days': check.domain_age_days,
                'reputation_data': check.reputation_data
            }
        }
        
        return Response(result_data)
        
    except SafetyCheckResult.DoesNotExist:
        return Response(
            {'error': 'Result not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )