from django.contrib import admin
from .models import SafetyCheckResult, SuspiciousPattern

@admin.register(SafetyCheckResult)
class SafetyCheckResultAdmin(admin.ModelAdmin):
    list_display = ['url', 'safety_status', 'risk_score', 'user', 'checked_at']
    list_filter = ['safety_status', 'checked_at', 'is_phishing', 'is_malware']
    search_fields = ['url', 'user__email']
    readonly_fields = ['checked_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('user', 'url', 'checked_at')
        }),
        ('Safety Analysis', {
            'fields': ('safety_status', 'risk_score')
        }),
        ('Threat Details', {
            'fields': ('is_phishing', 'is_malware', 'is_spam', 'has_ssl')
        }),
        ('Additional Data', {
            'fields': ('domain_age_days', 'reputation_data')
        }),
    )

@admin.register(SuspiciousPattern)
class SuspiciousPatternAdmin(admin.ModelAdmin):
    list_display = ['pattern_type', 'pattern', 'risk_level', 'is_active']
    list_filter = ['pattern_type', 'is_active']
    search_fields = ['pattern', 'description']