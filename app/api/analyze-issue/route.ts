import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("image") as File;
    if (!file) throw new Error("No image");

    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash-lite", 
        generationConfig: { responseMimeType: "application/json" }
    });

    // THE FIX: An expanded, highly specific prompt to force an empathetic, detailed response.
    // THE FIX: Forcing the AI to write a long, 3-part detailed paragraph instead of a summary.
    const prompt = `You are a highly observant and empathetic civic assistant for rural India. Analyze this civic hazard image in deep detail. 
    You MUST return ONLY a JSON object with these exact keys. Do not use markdown backticks:
    {
      "title": "A short, clear Hindi title for the issue (e.g., 'सड़क पर खतरनाक गड्ढा').",
      "severity": "'High' or 'Medium'",
      "description": "DO NOT WRITE A SHORT SUMMARY. Write a comprehensive, empathetic Hindi paragraph (at least 4 to 6 sentences). You must include: 1. A detailed explanation of EXACTLY what hazard you see in the photo and why it is dangerous. 2. Clear safety advice telling them how to stay safe right now. 3. Strong assurance that the Panchayat/Authorities have been notified and the issue is being tracked.",
      "voiceScript": "A warm, assuring conversational Hindi sentence for the audio playback."
    }`;

    const result = await model.generateContent([
      prompt,
      { inlineData: { data: base64Data, mimeType: file.type } }
    ]);

    const rawText = result.response.text().replace(/```json/gi, "").replace(/```/g, "").trim();
    return NextResponse.json({ success: true, data: JSON.parse(rawText) });
  } catch (error: any) {
    console.error("Analysis Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}