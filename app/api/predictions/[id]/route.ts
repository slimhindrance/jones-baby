import { NextRequest, NextResponse } from "next/server"
import { dynamodb } from "@/lib/dynamodb"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const prediction = await dynamodb.getPrediction(params.id)
    
    if (!prediction) {
      return NextResponse.json(
        { error: "Prediction not found" },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: prediction
    })
    
  } catch (error) {
    console.error("Error fetching prediction:", error)
    return NextResponse.json(
      { error: "Failed to fetch prediction" },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    
    if (typeof body.approved !== "boolean") {
      return NextResponse.json(
        { error: "Invalid approval status" },
        { status: 400 }
      )
    }
    
    const updatedPrediction = await dynamodb.updateApprovalStatus(
      params.id,
      body.approved
    )
    
    return NextResponse.json({
      success: true,
      data: updatedPrediction
    })
    
  } catch (error) {
    console.error("Error updating prediction:", error)
    return NextResponse.json(
      { error: "Failed to update prediction" },
      { status: 500 }
    )
  }
}