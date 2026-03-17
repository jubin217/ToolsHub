import os
import time
from abc import ABC, abstractmethod
from django.core.files.base import ContentFile

class BaseConverter(ABC):
    def __init__(self):
        self.supported_formats = []
    
    @abstractmethod
    def convert(self, input_file, output_format):
        pass
    
    def can_convert(self, input_format, output_format):
        return (input_format.lower() in self.supported_formats and 
                output_format.lower() in self.supported_formats)
    
    def get_output_filename(self, original_name, output_format):
        name, _ = os.path.splitext(original_name)
        return f"{name}.{output_format.lower()}"