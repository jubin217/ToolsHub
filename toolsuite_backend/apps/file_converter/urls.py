from django.urls import path
from . import views

urlpatterns = [
    path('formats/', views.get_supported_formats, name='get-supported-formats'),
    path('convert/', views.convert_file, name='convert-file'),
    path('download/<int:task_id>/', views.download_converted_file, name='download-converted-file'),
    path('history/', views.get_conversion_history, name='conversion-history'),
]