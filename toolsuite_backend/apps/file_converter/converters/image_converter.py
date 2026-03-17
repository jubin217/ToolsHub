import os
from io import BytesIO
from .base import BaseConverter
from django.core.files.base import ContentFile
from PIL import Image

class ImageConverter(BaseConverter):
    def __init__(self):
        super().__init__()
        self.supported_formats = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp']
    
    def convert(self, input_file, output_format):
        try:
            # Open the image
            image = Image.open(input_file)
            
            # Convert RGB if needed (for PNG, JPEG, etc.)
            if image.mode in ('RGBA', 'LA') and output_format.lower() in ['jpg', 'jpeg']:
                # Create a white background
                background = Image.new('RGB', image.size, (255, 255, 255))
                if image.mode == 'RGBA':
                    background.paste(image, mask=image.split()[-1])
                else:
                    background.paste(image)
                image = background
            
            # Save to bytes buffer
            output_buffer = BytesIO()
            
            if output_format.lower() == 'jpg' or output_format.lower() == 'jpeg':
                image = image.convert('RGB')
                image.save(output_buffer, format='JPEG', quality=85)
            elif output_format.lower() == 'png':
                image.save(output_buffer, format='PNG')
            elif output_format.lower() == 'gif':
                image.save(output_buffer, format='GIF')
            elif output_format.lower() == 'bmp':
                image.save(output_buffer, format='BMP')
            elif output_format.lower() == 'webp':
                image.save(output_buffer, format='WEBP', quality=80)
            else:
                raise ValueError(f"Unsupported output format: {output_format}")
            
            output_buffer.seek(0)
            
            original_name = input_file.name
            output_filename = self.get_output_filename(original_name, output_format)
            
            return ContentFile(output_buffer.getvalue(), name=output_filename)
            
        except ImportError:
            # Fallback if PIL is not available
            raise Exception("Image conversion requires Pillow library. Please install it: pip install Pillow")
        except Exception as e:
            raise Exception(f"Image conversion failed: {str(e)}")