import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: Request) {
  try {
    const { profile, voiceQuery } = await request.json();

    const age = profile?.age || "Unknown";
    const gender = profile?.gender || "Unknown";
    const query = voiceQuery || "Suggest government schemes";

    const prompt = `You are an expert Indian Government Scheme Advisor.
    User Profile: Age ${age}, Gender ${gender}.
    User spoken context: "${query}"
    
    CRITICAL INSTRUCTIONS: 
    1. Analyze the exact age, gender, and context provided. 
    2. Search your database and generate ALL highly relevant Indian government schemes this specific user is eligible for (aim for 4 to 6 schemes if possible).
    3. DO NOT output default, generic, or placeholder data. Only output schemes that legitimately match the profile.
    
    Output ONLY a valid JSON array. DO NOT use markdown or backticks. Format exactly like this:
    [
      {
        "titleHi": "Scheme Name in Hindi",
        "titleEn": "Scheme Name in English",
        "benefitHi": "Short benefit summary in Hindi",
        "color": "green",
        "voiceDetails": "1-sentence conversational Hinglish explanation for audio playback.",
        "detailsHi": "Detailed 2-3 sentence explanation of eligibility and benefits in pure Hindi."
      }
    ]`;

    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" }
    });

    const result = await model.generateContent(prompt);
    let rawText = result.response.text();
    rawText = rawText.replace(/```json/gi, "").replace(/```/g, "").trim();
    
    return NextResponse.json({ success: true, schemes: JSON.parse(rawText) });
  } catch (error: any) {
    console.error("Schemes API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}