from django.http import JsonResponse
from django.conf import settings
from .models import MaintenanceMode
import ipaddress


class MaintenanceModeMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Check if maintenance mode is active
        maintenance = MaintenanceMode.objects.first()

        if maintenance and maintenance.is_active:
            # Get client IP
            client_ip = self.get_client_ip(request)

            # Check if IP is in allowed list
            allowed_ips = [ip.strip() for ip in maintenance.allowed_ips.split(
                ',')] if maintenance.allowed_ips else []

            if client_ip not in allowed_ips and '127.0.0.1' not in allowed_ips:
                if request.path.startswith('/api/'):
                    return JsonResponse({
                        'error': 'Maintenance in progress',
                        'message': maintenance.message,
                        'expected_end': maintenance.expected_end_time.isoformat() if maintenance.expected_end_time else None
                    }, status=503)
                else:
                    # For non-API requests, you might want to show a maintenance page
                    from django.shortcuts import render
                    return render(request, 'maintenance.html', {
                        'message': maintenance.message,
                        'expected_end': maintenance.expected_end_time
                    }, status=503)

        return self.get_response(request)

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip
