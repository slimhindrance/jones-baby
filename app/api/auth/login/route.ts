export const dynamic = "force-dynamic"

import { type NextRequest, NextResponse } from "next/server"
import { signAdminToken } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    const adminUsername = process.env.ADMIN_USERNAME || "user"
    const adminPassword = process.env.ADMIN_PASSWORD || "password"

    if (username === adminUsername && password === adminPassword) {
      const token = signAdminToken({ username })

      const response = NextResponse.json({ success: true })
      response.cookies.set("admin-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24, // 24 hours
      })

      return response
    } else {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }
  } catch (error) {
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}
