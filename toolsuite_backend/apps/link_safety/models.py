from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class SafetyCheckResult(models.Model):
    SAFETY_STATUS_CHOICES = [
        ('safe', 'Safe'),
        ('suspicious', 'Suspicious'),
        ('malicious', 'Malicious'),
        ('unknown', 'Unknown'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    url = models.URLField(max_length=2000)
    safety_status = models.CharField(max_length=20, choices=SAFETY_STATUS_CHOICES)
    risk_score = models.IntegerField(default=0)
    checked_at = models.DateTimeField(auto_now_add=True)
    
    # Analysis details
    is_phishing = models.BooleanField(default=False)
    is_malware = models.BooleanField(default=False)
    is_spam = models.BooleanField(default=False)
    has_ssl = models.BooleanField(default=False)
    domain_age_days = models.IntegerField(null=True, blank=True)
    reputation_data = models.JSONField(default=dict)
    
    class Meta:
        app_label = 'link_safety'  # Add this line
        ordering = ['-checked_at']
    
    def __str__(self):
        return f"{self.url} - {self.safety_status}"

class SuspiciousPattern(models.Model):
    pattern_type = models.CharField(max_length=50)
    pattern = models.CharField(max_length=200)
    description = models.TextField()
    risk_level = models.IntegerField(default=50)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        app_label = 'link_safety'  # Add this line
    
    def __str__(self):
        return f"{self.pattern_type}: {self.pattern}"