from django.urls import path
from . import views

urlpatterns = [
    path('check/', views.check_link_safety, name='check-link-safety'),
    path('history/', views.get_check_history, name='link-safety-history'),
    path('result/<int:result_id>/', views.get_check_result, name='link-safety-result'),
]