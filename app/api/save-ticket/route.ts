import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { NextResponse } from "next/server";
import crypto from "crypto";

const region = process.env.AWS_REGION || "us-east-1";
const credentials = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
};

const client = new DynamoDBClient({ region, credentials });
const docClient = DynamoDBDocumentClient.from(client);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Generate a quick random ID for the ticket
    const ticketId = crypto.randomBytes(4).toString("hex").toUpperCase();

    const command = new PutCommand({
      TableName: "SahayakTickets",
      Item: {
        ticketId: ticketId,
        createdAt: new Date().toISOString(),
        type: body.type || "scheme",
        status: "Resolved - Info Provided", // Scheme inquiries are instantly 'resolved'
        conversation: { 
          query: body.query, 
          response: body.response 
        }
      },
    });

    await docClient.send(command);

    return NextResponse.json({ success: true, ticketId });
  } catch (error: any) {
    console.error("DynamoDB Save Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}