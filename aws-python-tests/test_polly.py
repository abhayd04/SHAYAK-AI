import boto3
import os

# Initialize the Polly client (ap-south-1 is Mumbai, best for Indian accounts)
polly_client = boto3.client('polly', region_name='us-east-1')

# The SSML text exactly as outlined in your design.md
ssml_text = """
<speak>
    <prosody rate="slow" volume="loud">
      नमस्ते, मैं सहायक हूँ। आपका फॉर्म सफलतापूर्वक भरा गया है।
      <break time="1s"/>
      अब सबमिट बटन दबाएं।
    </prosody>
</speak>
"""

try:
    print("Generating audio with Amazon Polly (Kajal)...")
    response = polly_client.synthesize_speech(
        Text=ssml_text,
        OutputFormat='mp3',
        VoiceId='Kajal',
        TextType='ssml',
        Engine='neural'
    )

    # Save the audio stream to a file
    audio_file = 'sahayak_guidance.mp3'
    with open(audio_file, 'wb') as file:
        file.write(response['AudioStream'].read())
        
    print(f"Success! Audio saved to {audio_file}. Open it to hear Aditi's voice.")

except Exception as e:
    print(f"Error: {e}")