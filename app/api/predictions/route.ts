import { NextRequest, NextResponse } from "next/server"
import { dynamodb } from "@/lib/dynamodb"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    const requiredFields = [
      "name", "email", "phone", "birthDate", "birthTime", 
      "weight", "length", "headCircumference", "gender", 
      "eyeColor", "hairColor", "looksLike"
    ]
    
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    const prediction = await dynamodb.createPrediction(body)
    
    return NextResponse.json({
      success: true,
      data: prediction
    })
    
  } catch (error) {
    console.error("Error creating prediction:", error)
    return NextResponse.json(
      { error: "Failed to create prediction" },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const predictions = await dynamodb.getAllPredictions()
    
    return NextResponse.json({
      success: true,
      data: predictions
    })
    
  } catch (error) {
    console.error("Error fetching predictions:", error)
    return NextResponse.json(
      { error: "Failed to fetch predictions" },
      { status: 500 }
    )
  }
}