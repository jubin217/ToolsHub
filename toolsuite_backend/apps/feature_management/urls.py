from django.urls import path
from . import views

urlpatterns = [
    # Tool discovery
    path('tools/public/', views.get_public_tools, name='public-tools'),
    path('tools/categorized/', views.get_tools_categorized,
         name='categorized-tools'),
    path('tools/upcoming/', views.get_upcoming_tools, name='upcoming-tools'),

    # Access control
    path('tools/check-access/', views.check_tool_access, name='check-tool-access'),
    path('tools/usage/<str:tool_slug>/',
         views.get_tool_usage, name='get-tool-usage'),

    # Usage tracking
    path('tools/track-usage/', views.track_guest_usage, name='track-guest-usage'),

    # Result management
    path('tools/save-result/', views.save_tool_result, name='save-tool-result'),
    path('tools/history/<str:tool_slug>/',
         views.get_user_tool_history, name='get-tool-history'),
]
