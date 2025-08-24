import { DynamoDBClient } from "@aws-sdk/client-dynamodb"
import { DynamoDBDocumentClient, PutCommand, GetCommand, ScanCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb"

const client = new DynamoDBClient({
  region: process.env.NEXT_PUBLIC_AWS_REGION || process.env.AWS_REGION || "us-east-1",
})

const docClient = DynamoDBDocumentClient.from(client)

export interface RafflePrediction {
  id: string
  name: string
  email: string
  phone: string
  birthDate: string
  birthTime: string
  weight: string
  length: string
  headCircumference: string
  gender: string
  eyeColor: string
  hairColor: string
  looksLike: string
  approved: boolean
  submittedAt: string
  updatedAt?: string
}

export const dynamodb = {
  async createPrediction(prediction: Omit<RafflePrediction, "id" | "approved" | "submittedAt">) {
    const item: RafflePrediction = {
      ...prediction,
      id: crypto.randomUUID(),
      approved: false,
      submittedAt: new Date().toISOString(),
    }

    const command = new PutCommand({
      TableName: process.env.DYNAMODB_TABLE_NAME || process.env.NEXT_PUBLIC_DYNAMODB_TABLE_NAME || "baby-raffle-predictions",
      Item: item,
    })

    await docClient.send(command)
    return item
  },

  async getPrediction(id: string) {
    const command = new GetCommand({
      TableName: process.env.DYNAMODB_TABLE_NAME || process.env.NEXT_PUBLIC_DYNAMODB_TABLE_NAME || "baby-raffle-predictions",
      Key: { id },
    })

    const response = await docClient.send(command)
    return response.Item as RafflePrediction | undefined
  },

  async getAllPredictions() {
    const command = new ScanCommand({
      TableName: process.env.DYNAMODB_TABLE_NAME || process.env.NEXT_PUBLIC_DYNAMODB_TABLE_NAME || "baby-raffle-predictions",
    })

    const response = await docClient.send(command)
    return response.Items as RafflePrediction[]
  },

  async updateApprovalStatus(id: string, approved: boolean) {
    const command = new UpdateCommand({
      TableName: process.env.DYNAMODB_TABLE_NAME || process.env.NEXT_PUBLIC_DYNAMODB_TABLE_NAME || "baby-raffle-predictions",
      Key: { id },
      UpdateExpression: "SET approved = :approved, updatedAt = :updatedAt",
      ExpressionAttributeValues: {
        ":approved": approved,
        ":updatedAt": new Date().toISOString(),
      },
      ReturnValues: "ALL_NEW",
    })

    const response = await docClient.send(command)
    return response.Attributes as RafflePrediction
  },
}