export const dynamic = "force-dynamic"

import { type NextRequest, NextResponse } from "next/server"
import Database from "better-sqlite3"
import path from "path"
import { verifyAdminToken } from "@/lib/auth"

function getDatabase() {
  const dbPath = path.join(process.cwd(), "database", "baby-raffle.db")
  return new Database(dbPath)
}

export async function POST(request: NextRequest) {
  try {
    const isAdmin = await verifyAdminToken(request)
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { ticketId } = await request.json()
    const db = getDatabase()

    const updateStmt = db.prepare(`
      UPDATE tickets 
      SET is_paid = TRUE, 
          payment_approved_by = 'admin',
          payment_approved_at = CURRENT_TIMESTAMP
      WHERE ticket_id = ?
    `)

    updateStmt.run(ticketId)
    db.close()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error approving payment:", error)
    return NextResponse.json({ error: "Failed to approve payment" }, { status: 500 })
  }
}
