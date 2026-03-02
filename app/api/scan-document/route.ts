import { TextractClient, DetectDocumentTextCommand } from "@aws-sdk/client-textract";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { NextResponse } from "next/server";

// Initialize AWS Clients
const region = process.env.AWS_REGION || "ap-south-1";
const credentials = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
};

const textractClient = new TextractClient({ region, credentials });
const ddbClient = new DynamoDBClient({ region, credentials });
const docClient = DynamoDBDocumentClient.from(ddbClient);

// --- NEW: Smart Eligibility Algorithm ---
function analyzeEligibility(extractedLines: string[]) {
  const textString = extractedLines.join(" ").toUpperCase();
  let gender = "Unknown";
  let age = 0;

  // 1. Detect Gender
  if (textString.includes("FEMALE")) gender = "Female";
  else if (textString.includes("MALE")) gender = "Male";

  // 2. Detect Year of Birth to calculate Age
  // Looks for DD-MM-YYYY or just a 4 digit year
  const dobMatch = textString.match(/(\d{2}-\d{2}-\d{4})|(\b19\d{2}\b|\b20\d{2}\b)/);
  if (dobMatch) {
    let yearStr = "";
    if (dobMatch[1]) yearStr = dobMatch[1].split("-")[2]; 
    else if (dobMatch[2]) yearStr = dobMatch[2];
    
    if (yearStr) {
      const currentYear = new Date().getFullYear();
      age = currentYear - parseInt(yearStr);
    }
  }

  // 3. Match Government Schemes based on rules
  const schemes = ["Ayushman Bharat Yojana (Free Healthcare)"]; // Everyone gets this
  
  if (age >= 60) schemes.push("Atal Pension Yojana (Senior Pension)");
  if (gender === "Female") schemes.push("PM Matru Vandana Yojana (Women Support)");
  if (gender === "Male" && age >= 18) schemes.push("PM Kisan Samman Nidhi (Farmer Aid)");

  return { gender, age, schemes };
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) return NextResponse.json({ error: "No image file provided" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());

    // 1. Scan with Textract
    const command = new DetectDocumentTextCommand({ Document: { Bytes: buffer } });
    const response = await textractClient.send(command);

    const extractedLines = response.Blocks
      ?.filter(block => block.BlockType === 'LINE' && block.Text)
      .map(block => block.Text as string) || [];

    // 2. Run the Eligibility Algorithm
    const analysis = analyzeEligibility(extractedLines);

    // 3. Save EVERYTHING to DynamoDB
    const dbCommand = new PutCommand({
      TableName: "SahayakUsers",
      Item: {
        id: crypto.randomUUID(),
        scannedData: extractedLines,
        demographics: { gender: analysis.gender, age: analysis.age },
        eligibleSchemes: analysis.schemes, // Saving the matched schemes!
        timestamp: new Date().toISOString(),
        status: "verified"
      }
    });
    
    await docClient.send(dbCommand);

    return NextResponse.json({ 
      success: true, 
      data: extractedLines,
      analysis: analysis // Sending the analysis back to the frontend
    });

  } catch (error: any) {
    console.error("AWS Error:", error);
    return NextResponse.json({ error: `Backend Error: ${error.message}` }, { status: 500 });
  }
}