import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

// Initialize Gemini using your existing API key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: Request) {
  try {
   const formData = await request.formData();
    
    // Smartly grab the file
    let file = (formData.get("document") || formData.get("file") || formData.get("image")) as File;
    
    if (!file) {
      for (const value of formData.values()) {
        if (typeof value === "object" && "arrayBuffer" in value) {
          file = value as File;
          break;
        }
      }
    }

    if (!file) {
      return NextResponse.json({ error: "No document provided" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Data = buffer.toString("base64");
    const mimeType = file.type;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    // The Master Prompt
    const prompt = `
You are a STRICT government document verification AI. 

STEP 1: Check the image. Is it a REAL, official document containing text and ID features (like an Aadhar Card, PAN Card, Ration Card, or Voter ID)?
If the image is a logo, a bridge, a cartoon, a selfie, a hand, scenery, or any random object, YOU MUST REJECT IT.

If it is NOT a real document, respond with ONLY this JSON:
{
  "success": false,
  "isValidDocument": false,
  "errorMessage": "अमान्य दस्तावेज़। कृपया आधार कार्ड या राशन कार्ड की वास्तविक फोटो अपलोड करें। (Invalid Document. Please upload a real ID.)"
}

STEP 2: If and ONLY IF it is a real document, extract the details and respond with ONLY this JSON:
{
  "success": true,
  "isValidDocument": true,
  "profile": {
    "name": "Extracted Name",
    "age": 25,
    "gender": "Male/Female"
  }
}

CRITICAL: Return ONLY raw, valid JSON. Do not include markdown formatting like \`\`\`json.
`;
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType,
        },
      },
    ]);

    // Parse the AI's response safely
    const rawText = result.response.text().replace(/```json/g, "").replace(/```/g, "").trim();
    const parsedData = JSON.parse(rawText);

    // THE FIX: Stop the code immediately if the AI rejected the image!
    if (parsedData.isValidDocument === false || parsedData.success === false) {
      return NextResponse.json({
        success: false,
        isValidDocument: false,
        errorMessage: parsedData.errorMessage || "अमान्य दस्तावेज़। (Invalid Document)"
      });
    }

    // THE FIX: Use the actual data from the AI, no more 35-year-old bridges!
    return NextResponse.json({
      success: true,
      isValidDocument: true,
      profile: {
        name: parsedData.profile?.name || "Unknown Name", 
        aadhar: parsedData.profile?.aadhar || "XXXX-XXXX-XXXX", 
        age: parsedData.profile?.age || 0,                     
        gender: parsedData.profile?.gender || "Unknown",
      },
      rawText: rawText
    });

  } catch (error: any) {
    console.error("Textract Error:", error);
    return NextResponse.json({ error: `OCR Error: ${error.message}` }, { status: 500 });
  }
}