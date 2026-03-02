import boto3

# Initialize the Textract client in Mumbai region
textract_client = boto3.client('textract', region_name='us-east-1')

# Make sure this matches the image file you dropped into VS Code
file_name = 'sample_id.jpg' 

try:
    print(f"Sending {file_name} to Amazon Textract...")
    
    # Open the image file as raw bytes
    with open(file_name, 'rb') as document:
        image_bytes = document.read()

    # Call the OCR API
    response = textract_client.detect_document_text(
        Document={'Bytes': image_bytes}
    )

    print("\n✅ Success! Extracted Text:")
    print("-" * 30)
    
    # Textract returns a lot of metadata. We just want to print the 'LINE' blocks.
    for item in response['Blocks']:
        if item['BlockType'] == 'LINE':
            print(item['Text'])
            
    print("-" * 30)

except FileNotFoundError:
    print(f"❌ Error: Could not find '{file_name}'. Make sure it is in the sahayak-app folder.")
except Exception as e:
    print(f"❌ Error: {e}")