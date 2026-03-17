from django.db import models
from django.conf import settings
from django.utils import timezone


class ToolCategory(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=50, default='🔧')
    display_order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = "Tool Categories"
        ordering = ['display_order', 'name']

    def __str__(self):
        return self.name


class Tool(models.Model):
    ACCESS_LEVEL_CHOICES = [
        ('public', 'Public - Use Now, Save Later'),
        ('registered', 'Registered - Account Required'),
        ('premium', 'Premium - Paid Features'),
        ('upcoming', 'Upcoming - Coming Soon'),
        ('disabled', 'Disabled - Not Available'),
    ]

    # Basic Information
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    icon = models.CharField(max_length=50, default='🔧')
    category = models.ForeignKey(
        ToolCategory, on_delete=models.CASCADE, related_name='tools')

    # Access Control
    access_level = models.CharField(
        max_length=20, choices=ACCESS_LEVEL_CHOICES, default='public')
    is_active = models.BooleanField(default=True)
    display_order = models.IntegerField(default=0)

    # Enhanced Features
    supports_guest_usage = models.BooleanField(
        default=True, help_text="Can be used without login")
    supports_result_persistence = models.BooleanField(
        default=True, help_text="Can save results when logged in")
    requires_login_for_usage = models.BooleanField(
        default=False, help_text="Must be logged in to use at all")

    # Usage Limits
    guest_usage_limit = models.IntegerField(
        default=5, help_text="Daily usage limit for guests")
    free_usage_limit = models.IntegerField(
        default=50, help_text="Monthly usage limit for free users")
    premium_usage_limit = models.IntegerField(
        default=1000, help_text="Monthly usage limit for premium users")

    # Feature Flags
    has_batch_processing = models.BooleanField(default=False)
    has_advanced_features = models.BooleanField(default=False)
    file_size_limit = models.IntegerField(
        default=10, help_text="MB limit for file uploads")

    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    launch_date = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ['category__display_order', 'display_order', 'name']

    def __str__(self):
        return f"{self.name} ({self.get_access_level_display()})"

    @property
    def is_available(self):
        """Check if tool is available for use"""
        if not self.is_active:
            return False
        if self.access_level == 'disabled':
            return False
        if self.access_level == 'upcoming':
            return False
        return True

    @property
    def can_use_without_login(self):
        """Check if tool can be used without any account"""
        return self.supports_guest_usage and self.is_available

    @property
    def can_save_results(self):
        """Check if tool supports saving results when logged in"""
        return self.supports_result_persistence and self.is_available

    @property
    def requires_login(self):
        """Check if login is required to use the tool"""
        return self.requires_login_for_usage and self.is_available


class UserToolResult(models.Model):
    """Store results from tool usage for logged-in users"""
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='tool_results')
    tool = models.ForeignKey(
        Tool, on_delete=models.CASCADE, related_name='user_results')
    result_data = models.JSONField(
        help_text="Structured data of the tool result")
    files = models.JSONField(default=list, help_text="List of generated files")
    input_data = models.JSONField(
        default=dict, help_text="Input provided by user")
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(
        null=True, blank=True, help_text="When this result should expire")

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'tool', 'created_at']),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.tool.name} - {self.created_at.date()}"


class GuestToolSession(models.Model):
    """Track guest usage for rate limiting"""
    session_key = models.CharField(max_length=100)
    tool = models.ForeignKey(Tool, on_delete=models.CASCADE)
    usage_count = models.IntegerField(default=0)
    last_used = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['session_key', 'tool']

    def __str__(self):
        return f"Guest - {self.tool.name} - {self.usage_count} uses"


class FeatureSettings(models.Model):
    """Global feature settings"""
    key = models.CharField(max_length=100, unique=True)
    value = models.TextField()
    description = models.TextField(blank=True)
    data_type = models.CharField(
        max_length=20,
        choices=[
            ('boolean', 'Boolean'),
            ('integer', 'Integer'),
            ('string', 'String'),
            ('json', 'JSON'),
        ],
        default='string'
    )

    class Meta:
        verbose_name_plural = "Feature Settings"

    def __str__(self):
        return self.key

    def get_value(self):
        """Get typed value"""
        if self.data_type == 'boolean':
            return self.value.lower() in ('true', '1', 'yes')
        elif self.data_type == 'integer':
            return int(self.value)
        elif self.data_type == 'json':
            import json
            return json.loads(self.value)
        else:
            return self.value


class MaintenanceMode(models.Model):
    """Maintenance mode settings"""
    is_active = models.BooleanField(default=False)
    message = models.TextField(blank=True)
    allowed_ips = models.TextField(
        blank=True,
        help_text="Comma-separated IPs that can access during maintenance"
    )
    start_time = models.DateTimeField(default=timezone.now)
    expected_end_time = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Maintenance Mode ({'Active' if self.is_active else 'Inactive'})"
