import { type NextRequest, NextResponse } from "next/server"
import { verifyAdminToken } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("admin-token")?.value

    if (!token) {
      return NextResponse.json({ isAdmin: false })
    }

    const isValid = await verifyAdminToken(token)
    return NextResponse.json({ isAdmin: isValid })
  } catch (error) {
    return NextResponse.json({ isAdmin: false })
  }
}
