import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Basic health check - you can add database connectivity check here
    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || "1.0.0",
    })
  } catch (error) {
    return NextResponse.json({ status: "unhealthy", error: "Service unavailable" }, { status: 503 })
  }
}
