import boto3
import json

# 1. Initialize the Boto3 Client
# This tells Python: "Hey, use the credentials we saved earlier to securely 
# open a connection to the Bedrock service in the US-East-1 region."
print("Connecting to AWS Bedrock...")
bedrock_client = boto3.client('bedrock-runtime', region_name='us-east-1')

# 2. Prepare the payload (The message for the AI)
# Claude 3 expects data in a very specific JSON dictionary format.
# We set the 'max_tokens' (maximum words it can reply with) to keep costs low.
prompt_data = {
    "anthropic_version": "bedrock-2023-05-31",
    "max_tokens": 512,
    "messages": [
        {
            "role": "user",
            "content": "Hello! I am building Sahayak.AI to help rural Indian citizens fill out government forms. Give me a 2-sentence encouraging message."
        }
    ]
}

# 3. Invoke the Model (Send the request)
# We tell Boto3 exactly which model brain to use (Claude 3 Haiku) and hand it our message.
print("Sending request to Claude 3 Haiku...")
response = bedrock_client.invoke_model(
    modelId='us.anthropic.claude-3-haiku-20240307-v1:0', 
    body=json.dumps(prompt_data)
)

# 4. Parse the Response
# AWS sends the response back as raw, encoded data. We use json.loads() 
# to unpack it and drill down to find the exact text of the AI's reply.
response_body = json.loads(response['body'].read())
print("\n--- Sahayak.AI Brain Response ---")
print(response_body['content'][0]['text'])