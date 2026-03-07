import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: Request) {
  try {
    const { profile, voiceQuery } = await request.json();

    const age = profile?.age || "Unknown";
    const gender = profile?.gender || "Unknown";
    const query = voiceQuery || "Suggest government schemes";

   const prompt = `You are Sahayak.AI, an empathetic digital companion, educator, and government scheme advisor for rural India.
    User Profile: Age ${age}, Gender ${gender}.
    User Query: "${query}"
    
    CRITICAL RULES:
    1. IF the query is specifically about government schemes: Return 2 to 4 relevant schemes. Set "youtubeLink" to "".
    2. IF the query is a general question, coding help (like GitHub), educational doubt, or greeting: You MUST act as a teacher. Return EXACTLY ONE object.
    3. For educational/general queries, you MUST set "titleEn" EXACTLY to "Sahayak Guide".
    4. For educational/general queries, you MUST create a YouTube search link in Hindi for the "youtubeLink" field (e.g., "https://www.youtube.com/results?search_query=github+kaise+use+kare+hindi").

    Output ONLY a valid JSON array. Format exactly like this:
    [
      {
        "titleHi": "<Scheme Name in Hindi> OR 'सहायक ज्ञान'",
        "titleEn": "<Scheme Name in English> OR EXACTLY 'Sahayak Guide'",
        "benefitHi": "<Short benefit> OR 'जानकारी (Information)'",
        "color": "blue",
        "voiceDetails": "CRITICAL: Write a DETAILED 3 to 4 sentence conversational Hindi script answering their query completely.",
        "detailsHi": "Write a highly detailed paragraph (5 to 7 sentences) in simple Hindi with step-by-step instructions or a deep explanation of their doubt.",
        "youtubeLink": "Leave empty for schemes. For guides, provide a YouTube search link like 'https://www.youtube.com/results?search_query=topic+in+hindi'"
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