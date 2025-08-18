export const dynamic = "force-dynamic"

import { NextResponse } from "next/server"
import { getPhotos } from "@/lib/images"

export async function GET() {
  try {
    const photos = await getPhotos()
    return NextResponse.json(photos)
  } catch (error) {
    console.error("Error fetching photos:", error)
    return NextResponse.json({ error: "Failed to fetch photos" }, { status: 500 })
  }
}
