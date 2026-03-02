import boto3
import time
import urllib.request
import json

# Initialize clients
s3_client = boto3.client('s3', region_name='us-east-1')
transcribe_client = boto3.client('transcribe', region_name='us-east-1')

bucket_name = 'sahayak-audio-abhaydixit-2026' # Replace with your actual S3 bucket name
file_name = 'test_audio.mp3'        # Replace with a short Hindi audio file you have locally
job_name = f"Sahayak_STT_Test_{int(time.time())}"

try:
    # 1. Upload the audio file to S3
    print(f"Uploading {file_name} to S3...")
    s3_client.upload_file(file_name, bucket_name, file_name)
    file_uri = f"s3://{bucket_name}/{file_name}"

    # 2. Start the transcription job
    print("Starting Amazon Transcribe job for Hindi (hi-IN)...")
    transcribe_client.start_transcription_job(
        TranscriptionJobName=job_name,
        Media={'MediaFileUri': file_uri},
        MediaFormat='mp3',
        LanguageCode='hi-IN' # specifically requesting Hindi transcription
    )

    # 3. Wait for the job to complete
    while True:
        status = transcribe_client.get_transcription_job(TranscriptionJobName=job_name)
        job_status = status['TranscriptionJob']['TranscriptionJobStatus']
        if job_status in ['COMPLETED', 'FAILED']:
            break
        print("Waiting for transcription to finish...")
        time.sleep(5)

    # 4. Fetch and print the results
    # 4. Fetch and print the results
    if job_status == 'COMPLETED':
        transcript_uri = status['TranscriptionJob']['Transcript']['TranscriptFileUri']
        
        # Mac SSL bypass fix
        import ssl
        ssl_context = ssl._create_unverified_context()
        
        response = urllib.request.urlopen(transcript_uri, context=ssl_context)
        data = json.loads(response.read())
        text = data['results']['transcripts'][0]['transcript']
        print("\nSuccess! Transcribed Text:")
        print(text)
    else:
        print("Transcription job failed.")

except Exception as e:
    print(f"Error: {e}")