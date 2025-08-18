export const dynamic = "force-dynamic"

import { type NextRequest, NextResponse } from "next/server"
import Database from "better-sqlite3"
import path from "path"
import { verifyAdminToken } from "@/lib/auth"

function getDatabase() {
  const dbPath = path.join(process.cwd(), "database", "baby-raffle.db")
  return new Database(dbPath)
}

export async function PUT(request: NextRequest) {
  try {
    const isAdmin = await verifyAdminToken(request)
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const updates = await request.json()
    const db = getDatabase()

    const updateStmt = db.prepare(`
      UPDATE app_config 
      SET couple_names = COALESCE(?, couple_names),
          expected_due_date = COALESCE(?, expected_due_date),
          admin_venmo_username = COALESCE(?, admin_venmo_username),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
    `)

    updateStmt.run(updates.couple_names, updates.expected_due_date, updates.admin_venmo_username)
    db.close()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating config:", error)
    return NextResponse.json({ error: "Failed to update configuration" }, { status: 500 })
  }
}
