from django.contrib import admin
from django.utils.html import format_html
from .models import ToolCategory, Tool, UserToolResult, GuestToolSession, FeatureSettings, MaintenanceMode


@admin.register(ToolCategory)
class ToolCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'icon', 'display_order', 'is_active', 'tool_count']
    list_editable = ['display_order', 'is_active']
    list_filter = ['is_active']
    search_fields = ['name']

    def tool_count(self, obj):
        return obj.tools.count()
    tool_count.short_description = 'Tools'


@admin.register(Tool)
class ToolAdmin(admin.ModelAdmin):
    list_display = [
        'name', 'category', 'access_level_badge', 'is_active',
        'supports_guest_usage', 'supports_result_persistence', 'requires_login_for_usage',
        'guest_usage_limit', 'free_usage_limit', 'display_order'
    ]
    list_editable = ['is_active', 'display_order', 'guest_usage_limit', 'free_usage_limit',
                     'supports_guest_usage', 'supports_result_persistence', 'requires_login_for_usage']
    list_filter = ['category', 'access_level', 'is_active']
    search_fields = ['name', 'description']
    readonly_fields = ['created_at', 'updated_at']

    # Fix: Specify which field should be linked to the change form
    list_display_links = ['name', 'access_level_badge']

    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'slug', 'description', 'icon', 'category')
        }),
        ('Access Control', {
            'fields': ('access_level', 'is_active', 'display_order')
        }),
        ('Usage Features', {
            'fields': ('supports_guest_usage', 'supports_result_persistence', 'requires_login_for_usage')
        }),
        ('Usage Limits', {
            'fields': ('guest_usage_limit', 'free_usage_limit', 'premium_usage_limit', 'file_size_limit')
        }),
        ('Feature Flags', {
            'fields': ('has_batch_processing', 'has_advanced_features')
        }),
        ('Timeline', {
            'fields': ('launch_date', 'created_at', 'updated_at')
        }),
    )

    def access_level_badge(self, obj):
        colors = {
            'public': 'green',
            'registered': 'blue',
            'premium': 'orange',
            'upcoming': 'gray',
            'disabled': 'red'
        }
        return format_html(
            '<span style="background: {}; color: white; padding: 2px 8px; border-radius: 10px; font-size: 12px;">{}</span>',
            colors.get(obj.access_level, 'gray'),
            obj.get_access_level_display()
        )
    access_level_badge.short_description = 'Access Level'


@admin.register(UserToolResult)
class UserToolResultAdmin(admin.ModelAdmin):
    list_display = ['user', 'tool', 'created_at', 'result_preview']
    list_filter = ['tool', 'created_at']
    search_fields = ['user__email', 'tool__name']
    readonly_fields = ['created_at']

    def result_preview(self, obj):
        return str(obj.result_data)[:50] + '...' if len(str(obj.result_data)) > 50 else str(obj.result_data)
    result_preview.short_description = 'Result Preview'


@admin.register(GuestToolSession)
class GuestToolSessionAdmin(admin.ModelAdmin):
    list_display = ['session_key', 'tool', 'usage_count', 'last_used']
    list_filter = ['tool', 'last_used']
    readonly_fields = ['created_at', 'last_used']


@admin.register(FeatureSettings)
class FeatureSettingsAdmin(admin.ModelAdmin):
    list_display = ['key', 'value', 'data_type', 'description']
    list_editable = ['value', 'data_type']
    search_fields = ['key', 'description']

    # Fix: Set list_display_links since first field is editable
    list_display_links = ['key']


@admin.register(MaintenanceMode)
class MaintenanceModeAdmin(admin.ModelAdmin):
    list_display = ['is_active', 'start_time', 'expected_end_time']
    list_editable = ['is_active']

    # Fix: Set list_display_links to a field that's not editable
    list_display_links = ['start_time']

    def has_add_permission(self, request):
        # Only allow one maintenance mode instance
        return not MaintenanceMode.objects.exists()
