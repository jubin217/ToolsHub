from django.core.management.base import BaseCommand
from apps.feature_management.models import ToolCategory, Tool


class Command(BaseCommand):
    help = 'Seed initial tool categories and tools'

    def handle(self, *args, **options):
        # Create Categories
        categories_data = [
            {'name': 'AI Tools', 'icon': '🤖', 'description': 'AI-powered tools'},
            {'name': 'Privacy Tools', 'icon': '🛡️',
                'description': 'Security and privacy tools'},
            {'name': 'Document Tools', 'icon': '📄',
                'description': 'Document processing tools'},
            {'name': 'Social Tools', 'icon': '📱',
                'description': 'Social media and content tools'},
        ]

        for cat_data in categories_data:
            category, created = ToolCategory.objects.get_or_create(
                name=cat_data['name'],
                defaults=cat_data
            )
            if created:
                self.stdout.write(f'Created category: {category.name}')

        # Create Tools with enhanced features
        tools_data = [
            # Public Tools (Use Now, Save Later)
            {
                'name': 'QR Code Generator',
                'slug': 'qr-generator',
                'category': 'Social Tools',
                'access_level': 'public',
                'supports_guest_usage': True,
                'supports_result_persistence': True,
                'requires_login_for_usage': False,
                'guest_usage_limit': 10,
                'free_usage_limit': 100,
                'description': 'Generate QR codes for URLs, text, WiFi, and contact cards'
            },
            {
                'name': 'Link Safety Checker',
                'slug': 'link-safety-checker',
                'category': 'Privacy Tools',
                'access_level': 'public',
                'supports_guest_usage': True,
                'supports_result_persistence': True,
                'requires_login_for_usage': False,
                'guest_usage_limit': 20,
                'free_usage_limit': 200,
                'description': 'Check if URLs are safe or malicious before clicking'
            },
            {
                'name': 'File Format Converter',
                'slug': 'file-converter',
                'category': 'Document Tools',
                'access_level': 'public',
                'supports_guest_usage': True,
                'supports_result_persistence': True,
                'requires_login_for_usage': False,
                'guest_usage_limit': 5,
                'free_usage_limit': 50,
                'description': 'Convert between PDF, Word, Excel, PowerPoint, and image formats'
            },

            # Registered Tools (Account Required)
            {
                'name': 'Metadata Cleaner',
                'slug': 'metadata-cleaner',
                'category': 'Privacy Tools',
                'access_level': 'registered',
                'supports_guest_usage': False,
                'supports_result_persistence': True,
                'requires_login_for_usage': True,
                'free_usage_limit': 30,
                'description': 'Remove hidden metadata from images, videos, and PDFs'
            },
            {
                'name': 'Citation Generator',
                'slug': 'citation-generator',
                'category': 'Document Tools',
                'access_level': 'registered',
                'supports_guest_usage': False,
                'supports_result_persistence': True,
                'requires_login_for_usage': True,
                'free_usage_limit': 50,
                'description': 'Generate proper citations in APA, MLA, Chicago, and IEEE formats'
            },

            # Premium Tools (Paid Subscription)
            {
                'name': 'AI Notes Maker',
                'slug': 'ai-notes-maker',
                'category': 'AI Tools',
                'access_level': 'premium',
                'supports_guest_usage': False,
                'supports_result_persistence': True,
                'requires_login_for_usage': True,
                'premium_usage_limit': 100,
                'description': 'Convert PDFs and documents into AI-summarized notes'
            },
            {
                'name': 'Resume Analyzer',
                'slug': 'resume-analyzer',
                'category': 'AI Tools',
                'access_level': 'premium',
                'supports_guest_usage': False,
                'supports_result_persistence': True,
                'requires_login_for_usage': True,
                'premium_usage_limit': 50,
                'description': 'AI-powered resume analysis with improvement suggestions'
            },

            # Upcoming Tools
            {
                'name': 'Video to Text',
                'slug': 'video-to-text',
                'category': 'AI Tools',
                'access_level': 'upcoming',
                'description': 'Convert video and audio speech to text transcripts'
            },
            {
                'name': 'Smart PDF Editor',
                'slug': 'pdf-editor',
                'category': 'Document Tools',
                'access_level': 'upcoming',
                'description': 'Edit, merge, split, and compress PDF files'
            },
        ]

        for tool_data in tools_data:
            category_name = tool_data.pop('category')
            category = ToolCategory.objects.get(name=category_name)

            tool, created = Tool.objects.get_or_create(
                slug=tool_data['slug'],
                defaults={
                    **tool_data,
                    'category': category,
                }
            )
            if created:
                self.stdout.write(
                    f'Created tool: {tool.name} ({tool.access_level})')

        self.stdout.write(self.style.SUCCESS(
            'Successfully seeded tools data!'))
