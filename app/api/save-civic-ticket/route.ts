import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { NextResponse } from "next/server";
import crypto from "crypto";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

// Forces AWS to ignore undefined values instead of crashing
const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: { removeUndefinedValues: true } 
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const ticketId = crypto.randomBytes(4).toString("hex").toUpperCase();

    const command = new PutCommand({
      TableName: "SahayakTickets",
      Item: {
        ticketId: ticketId,
        createdAt: new Date().toISOString(),
        type: "civic",
        status: body.status || "Pending Review",
        report: body.report || "No description provided",
        location: {
           lat: body.lat || 0,
           lng: body.lng || 0
        }
      },
    });

    await docClient.send(command);
    return NextResponse.json({ success: true, ticketId });
  } catch (error: any) {
    console.error("DynamoDB Civic Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}