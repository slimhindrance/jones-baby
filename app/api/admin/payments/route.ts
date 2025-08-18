export const dynamic = "force-dynamic"

import { type NextRequest, NextResponse } from "next/server"
import Database from "better-sqlite3"
import path from "path"
import { verifyAdminToken } from "@/lib/auth"

function getDatabase() {
  const dbPath = path.join(process.cwd(), "database", "baby-raffle.db")
  return new Database(dbPath)
}

export async function GET(request: NextRequest) {
  try {
    const isAdmin = await verifyAdminToken(request)
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = getDatabase()

    const pendingPayments = db
      .prepare(`
      SELECT * FROM tickets 
      WHERE is_paid = FALSE 
      ORDER BY created_at DESC
    `)
      .all()

    db.close()

    return NextResponse.json({ pendingPayments })
  } catch (error) {
    console.error("Error fetching payments:", error)
    return NextResponse.json({ error: "Failed to fetch payments" }, { status: 500 })
  }
}
