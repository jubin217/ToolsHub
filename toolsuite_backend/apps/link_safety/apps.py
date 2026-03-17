from django.apps import AppConfig

class LinkSafetyConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.link_safety'
    label = 'link_safety'  # Add this line
    verbose_name = 'Link Safety Checker'