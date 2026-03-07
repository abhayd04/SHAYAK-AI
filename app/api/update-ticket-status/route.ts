import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { NextResponse } from "next/server";

const region = process.env.AWS_REGION || "us-east-1";
const credentials = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
};

const client = new DynamoDBClient({ region, credentials });
const docClient = DynamoDBDocumentClient.from(client);

export async function POST(request: Request) {
  try {
    const { ticketId, status } = await request.json();

    const command = new UpdateCommand({
      TableName: "SahayakTickets",
      Key: { ticketId: ticketId },
      UpdateExpression: "set #s = :status",
      ExpressionAttributeNames: {
        "#s": "status", // 'status' is a reserved word in DynamoDB, so we alias it
      },
      ExpressionAttributeValues: {
        ":status": status,
      },
    });

    await docClient.send(command);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DynamoDB Update Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}