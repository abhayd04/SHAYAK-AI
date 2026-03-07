import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { TranscribeClient, StartTranscriptionJobCommand, GetTranscriptionJobCommand } from "@aws-sdk/client-transcribe";
import { NextResponse } from "next/server";

// Initialize AWS Clients
const region = process.env.AWS_REGION || "us-east-1";
const credentials = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
};

const s3Client = new S3Client({ region, credentials });
const transcribeClient = new TranscribeClient({ region, credentials });
const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME || "";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File;

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 });
    }

    // 1. Convert audio to buffer and upload to S3
    const buffer = Buffer.from(await audioFile.arrayBuffer());
    const fileKey = `audio-${Date.now()}.webm`; 

    await s3Client.send(new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileKey,
      Body: buffer,
      ContentType: audioFile.type,
    }));

    const s3Uri = `s3://${BUCKET_NAME}/${fileKey}`;
    const jobName = `Sahayak-Voice-${Date.now()}`;

    // 2. Start the AWS Transcribe Job (Configured for Hindi/English)
    await transcribeClient.send(new StartTranscriptionJobCommand({
      TranscriptionJobName: jobName,
      LanguageCode: "hi-IN", // Hindi (India) - You can change to en-IN for Indian English
      MediaFormat: "webm",
      Media: { MediaFileUri: s3Uri },
    }));

    // 3. Poll for the result (Hackathon shortcut for short audio clips)
    let isComplete = false;
    let transcriptUrl = "";

    // We will check every 2 seconds to see if AWS is done translating
    while (!isComplete) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const jobStatus = await transcribeClient.send(new GetTranscriptionJobCommand({ TranscriptionJobName: jobName }));
      
      if (jobStatus.TranscriptionJob?.TranscriptionJobStatus === "COMPLETED") {
        isComplete = true;
        transcriptUrl = jobStatus.TranscriptionJob.Transcript?.TranscriptFileUri || "";
      } else if (jobStatus.TranscriptionJob?.TranscriptionJobStatus === "FAILED") {
        throw new Error("AWS Transcribe Job Failed");
      }
    }

    // 4. Fetch the final text from the AWS results URL
    const transcriptResponse = await fetch(transcriptUrl);
    const transcriptData = await transcriptResponse.json();
    const extractedText = transcriptData.results.transcripts[0].transcript;

    return NextResponse.json({ success: true, text: extractedText });

  } catch (error: any) {
    console.error("Transcribe Error:", error);
    return NextResponse.json({ error: `Voice Processing Error: ${error.message}` }, { status: 500 });
  }
}