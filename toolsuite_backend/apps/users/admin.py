from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('email', 'first_name', 'last_name',
                    'plan', 'monthly_usage', 'is_staff')
    list_filter = ('plan', 'is_staff', 'is_superuser')
    fieldsets = UserAdmin.fieldsets + (
        ('ToolSuite Info', {
         'fields': ('plan', 'monthly_usage', 'usage_limit')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('ToolSuite Info', {
         'fields': ('plan', 'monthly_usage', 'usage_limit')}),
    )
