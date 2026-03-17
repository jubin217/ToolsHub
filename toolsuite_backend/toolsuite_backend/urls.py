from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.users.urls')),
    path('api/features/', include('apps.feature_management.urls')),
    path('api/tools/link-safety/', include('apps.link_safety.urls')),
    path('api/tools/file-converter/', include('apps.file_converter.urls')),  # Add this line
]