from django.contrib import admin
from .models import ConversionTask, SupportedFormat

@admin.register(ConversionTask)
class ConversionTaskAdmin(admin.ModelAdmin):
    list_display = ['original_filename', 'original_format', 'target_format', 'status', 'user', 'created_at']
    list_filter = ['status', 'created_at', 'original_format', 'target_format']
    search_fields = ['original_filename', 'user__email']
    readonly_fields = ['created_at', 'completed_at']
    
    fieldsets = (
        ('File Information', {
            'fields': ('user', 'original_filename', 'original_format', 'target_format', 'file_size')
        }),
        ('Conversion Status', {
            'fields': ('status', 'conversion_time', 'error_message')
        }),
        ('Files', {
            'fields': ('original_file', 'converted_file')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'completed_at')
        }),
    )

@admin.register(SupportedFormat)
class SupportedFormatAdmin(admin.ModelAdmin):
    list_display = ['name', 'extension', 'category', 'is_input', 'is_output']
    list_filter = ['category', 'is_input', 'is_output']
    search_fields = ['name', 'extension']