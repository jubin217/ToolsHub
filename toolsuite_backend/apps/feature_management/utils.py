from .models import Tool, UserToolResult, GuestToolSession, FeatureSettings
from django.utils import timezone
from datetime import timedelta


def get_tool(slug):
    """Get tool by slug with availability check"""
    try:
        return Tool.objects.get(slug=slug, is_active=True)
    except Tool.DoesNotExist:
        return None


def get_available_tools(for_user=None):
    """Get all available tools based on user status"""
    tools = Tool.objects.filter(
        is_active=True).exclude(access_level='disabled')

    if for_user and for_user.is_authenticated:
        if for_user.plan == 'premium':
            # Premium users can access all available tools
            return tools.exclude(access_level='upcoming')
        else:
            # Free users can access public and registered tools
            return tools.exclude(access_level__in=['premium', 'upcoming'])
    else:
        # Non-authenticated users can only access public tools that support guest usage
        return tools.filter(access_level='public', supports_guest_usage=True)


def can_user_use_tool(user, tool_slug, action='use'):
    """
    Check if user can use a specific tool
    Actions: 'use', 'save', 'batch'
    """
    tool = get_tool(tool_slug)
    if not tool:
        return False, "Tool not found"

    if not tool.is_available:
        return False, "Tool is not available"

    if tool.access_level == 'upcoming':
        return False, "Tool is coming soon"

    # Check if login is required for basic usage
    if tool.requires_login_for_usage and not user.is_authenticated:
        return False, "Login required to use this tool"

    # Check if user can save results
    if action == 'save' and not user.is_authenticated:
        return False, "Login required to save results"

    # Check premium requirements
    if tool.access_level == 'premium':
        if not user.is_authenticated:
            return False, "Account required for premium tools"
        if getattr(user, 'plan', 'free') != 'premium':
            return False, "Premium subscription required"

    return True, "Access granted"


def get_tool_usage_info(user, tool_slug, session_key=None):
    """Get usage information for a specific tool"""
    tool = get_tool(tool_slug)
    if not tool:
        return None

    if user.is_authenticated:
        if getattr(user, 'plan', 'free') == 'premium':
            limit = tool.premium_usage_limit
            used = get_user_tool_usage(user, tool_slug)
        else:
            limit = tool.free_usage_limit
            used = get_user_tool_usage(user, tool_slug)
    else:
        limit = tool.guest_usage_limit
        used = get_guest_tool_usage(tool_slug, session_key)

    return {
        'used': used,
        'limit': limit,
        'remaining': limit - used,
        'can_use_more': used < limit,
        'requires_login_for_more': not user.is_authenticated and used >= limit
    }


def get_user_tool_usage(user, tool_slug):
    """Get user's usage count for a tool this month"""
    from datetime import datetime
    first_day = datetime.now().replace(day=1)

    tool = get_tool(tool_slug)
    if not tool:
        return 0

    return UserToolResult.objects.filter(
        user=user,
        tool=tool,
        created_at__gte=first_day
    ).count()


def get_guest_tool_usage(tool_slug, session_key):
    """Get guest usage count for a tool today"""
    if not session_key:
        return 0

    tool = get_tool(tool_slug)
    if not tool:
        return 0

    today = timezone.now().date()

    try:
        session = GuestToolSession.objects.get(
            session_key=session_key,
            tool=tool,
            last_used__date=today
        )
        return session.usage_count
    except GuestToolSession.DoesNotExist:
        return 0


def save_user_tool_result(user, tool_slug, result_data, files=None, input_data=None):
    """Save tool result for logged-in user"""
    tool = get_tool(tool_slug)
    if not tool:
        return None

    if not user.is_authenticated:
        return None

    result = UserToolResult.objects.create(
        user=user,
        tool=tool,
        result_data=result_data,
        files=files or [],
        input_data=input_data or {}
    )

    return result


def track_guest_usage(tool_slug, session_key):
    """Track guest tool usage for rate limiting"""
    if not session_key:
        return None

    tool = get_tool(tool_slug)
    if not tool:
        return None

    # Get or create guest session for today
    today = timezone.now().date()

    guest_session, created = GuestToolSession.objects.get_or_create(
        session_key=session_key,
        tool=tool,
        last_used__date=today,
        defaults={'usage_count': 1}
    )

    if not created:
        guest_session.usage_count += 1
        guest_session.save()

    return guest_session


def get_tools_by_category(for_user=None):
    """Get tools grouped by category"""
    from collections import defaultdict
    tools = get_available_tools(for_user)
    categories = defaultdict(list)

    for tool in tools.select_related('category'):
        if tool.category.is_active:
            categories[tool.category].append(tool)

    return dict(categories)


def get_feature_setting(key, default=None):
    """Get feature setting value"""
    try:
        setting = FeatureSettings.objects.get(key=key)
        return setting.get_value()
    except FeatureSettings.DoesNotExist:
        return default
