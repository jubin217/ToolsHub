from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class ConversionTask(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    original_filename = models.CharField(max_length=255)
    original_format = models.CharField(max_length=10)
    target_format = models.CharField(max_length=10)
    file_size = models.IntegerField()  # in bytes
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    # File storage paths
    original_file = models.FileField(upload_to='conversions/original/')
    converted_file = models.FileField(upload_to='conversions/converted/', null=True, blank=True)
    
    # Conversion details
    conversion_time = models.FloatField(null=True, blank=True)  # in seconds
    error_message = models.TextField(blank=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.original_filename} ({self.original_format} → {self.target_format})"

class SupportedFormat(models.Model):
    FORMAT_CATEGORIES = [
        ('document', 'Document'),
        ('image', 'Image'),
        ('pdf', 'PDF'),
        ('archive', 'Archive'),
    ]
    
    name = models.CharField(max_length=50)
    extension = models.CharField(max_length=10)
    category = models.CharField(max_length=20, choices=FORMAT_CATEGORIES)
    is_input = models.BooleanField(default=True)
    is_output = models.BooleanField(default=True)
    mime_type = models.CharField(max_length=100)
    
    def __str__(self):
        return f"{self.name} (.{self.extension})"