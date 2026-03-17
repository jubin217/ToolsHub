from django.apps import AppConfig

class FileConverterConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.file_converter'
    verbose_name = 'File Format Converter'