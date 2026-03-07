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

    const prompt = `Analyze this civic hazard repair. You MUST return ONLY a JSON object with these exact keys:
    {
      "isFixed": true or false,
      "statusTitle": "A short Hindi title like 'मरम्मत पूरी हुई' or 'काम अधूरा'",
      "description": "A Hindi explanation of what you see.",
      "voiceScript": "A conversational Hindi message for the user."
    }`;

    const result = await model.generateContent([
      prompt,
      { inlineData: { data: base64Data, mimeType: file.type } }
    ]);

    const rawText = result.response.text().replace(/```json/gi, "").replace(/```/g, "").trim();
    return NextResponse.json({ success: true, data: JSON.parse(rawText) });
  } catch (error: any) {
    console.error("Verify Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}