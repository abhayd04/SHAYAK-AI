import { PollyClient, SynthesizeSpeechCommand } from "@aws-sdk/client-polly";
import { NextResponse } from "next/server";

const pollyClient = new PollyClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  }
});

export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    // Using the exact SSML structure from your design document
    const command = new SynthesizeSpeechCommand({
      Text: `<speak><prosody rate="slow" volume="loud">${text}</prosody></speak>`,
      OutputFormat: "mp3",
      VoiceId: "Kajal", // AWS Hindi Neural Voice
      TextType: "ssml",
      Engine: "neural"
    });

    const response = await pollyClient.send(command);

    // Convert the AWS audio stream into a playable buffer
    const byteArray = await response.AudioStream?.transformToByteArray();
    if (!byteArray) throw new Error("Audio stream is empty");
    
    const buffer = Buffer.from(byteArray);

    // Return the raw MP3 file to the browser
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": buffer.length.toString(),
      },
    });

  } catch (error: any) {
    console.error("Polly Error:", error);
    return NextResponse.json({ error: `Backend Error: ${error.message}` }, { status: 500 });
  }
}