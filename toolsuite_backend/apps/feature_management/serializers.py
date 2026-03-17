from rest_framework import serializers
from .models import Tool, ToolCategory

class ToolSerializer(serializers.ModelSerializer):
    is_public = serializers.SerializerMethodField()
    is_premium = serializers.SerializerMethodField()
    
    class Meta:
        model = Tool
        fields = [
            'id', 'name', 'slug', 'description', 'icon', 
            'access_level', 'supports_guest_usage', 
            'supports_result_persistence', 'requires_login_for_usage',
            'is_premium', 'is_public', 'is_active'  # Make sure is_active is included
        ]
        read_only_fields = ['is_active']  # Add this line
    
    def get_is_public(self, obj):
        return obj.access_level == 'public'
    
    def get_is_premium(self, obj):
        return obj.access_level == 'premium'