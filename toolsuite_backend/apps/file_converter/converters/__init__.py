# This file makes the directory a Python package
from .document_converter import DocumentConverter
from .image_converter import ImageConverter
from .pdf_converter import PDFConverter

class ConverterFactory:
    @staticmethod
    def get_converter(input_format, output_format):
        input_format = input_format.lower()
        output_format = output_format.lower()
        
        converters = [
            DocumentConverter(),
            ImageConverter(),
            PDFConverter(),
        ]
        
        for converter in converters:
            if converter.can_convert(input_format, output_format):
                return converter
        
        raise ValueError(f"No converter found for {input_format} to {output_format}")
    
    @staticmethod
    def get_supported_conversions():
        converters = [DocumentConverter(), ImageConverter(), PDFConverter()]
        conversions = []
        
        for converter in converters:
            for input_fmt in converter.supported_formats:
                for output_fmt in converter.supported_formats:
                    if input_fmt != output_fmt:
                        conversions.append({
                            'from': input_fmt,
                            'to': output_fmt,
                            'category': converter.__class__.__name__.replace('Converter', '').lower()
                        })
        
        return conversions