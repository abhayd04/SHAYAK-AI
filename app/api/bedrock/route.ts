import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: Request) {
  const body = await request.json();
  const { age, gender, voiceInput, history = [] } = body; // Now we accept history!

  if (!voiceInput) {
    return NextResponse.json({ error: "Missing required profile data" }, { status: 400 });
  }

  try {
    const systemPrompt = `Aap ek madadgaar aur friendly Indian government scheme assistant 'Sahayak' hain. 
    User profile: Age ${age}, Gender ${gender}.
    Response chhota aur aasan bhasha mein rakhein (maximum 2-3 sentences).
    Hamesha user ki pichli baaton ko dhyan mein rakhein.`;

    // 1. Initialize Gemini with System Instructions
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash-lite",
      systemInstruction: systemPrompt 
    });

    // 2. Format the history array for Gemini
    const formattedHistory = history.map((msg: any) => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    // 3. Start a chat session with the past memory included!
    const chat = model.startChat({ history: formattedHistory });
    const result = await chat.sendMessage(voiceInput);
    const aiReply = result.response.text();

    return NextResponse.json({ success: true, reply: aiReply, source: "Gemini AI" });

  } catch (error: any) {
    console.warn("AI Cloud Error:", error.message);
    return NextResponse.json({ error: `AI Error: ${error.message}` }, { status: 500 });
  }
}