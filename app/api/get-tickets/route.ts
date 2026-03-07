import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { NextResponse } from "next/server";

const region = process.env.AWS_REGION || "us-east-1";
const credentials = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
};

const client = new DynamoDBClient({ region, credentials });
const docClient = DynamoDBDocumentClient.from(client);

export async function GET() {
  try {
    // For the hackathon demo, we will scan the table to get the latest tickets.
    // In production, you would use a QueryCommand with the user's specific ID.
    const command = new ScanCommand({
      TableName: "SahayakTickets",
    });

    const response = await docClient.send(command);
    const tickets = response.Items || [];

    // Sort tickets by newest first
    tickets.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ success: true, tickets });
  } catch (error: any) {
    console.error("DynamoDB Fetch Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}