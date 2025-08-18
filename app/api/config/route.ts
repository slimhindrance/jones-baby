export const dynamic = "force-dynamic"

import { NextResponse } from "next/server"
import Database from "better-sqlite3"
import path from "path"

function getDatabase() {
  const dbPath = path.join(process.cwd(), "database", "baby-raffle.db")
  return new Database(dbPath)
}

export async function GET() {
  const db = getDatabase()

  try {
    const config = db
      .prepare(`
      SELECT * FROM app_config WHERE id = 1
    `)
      .get()

    return NextResponse.json(config || {})
  } catch (error) {
    console.error("Error fetching app config:", error)
    return NextResponse.json({ error: "Failed to fetch configuration" }, { status: 500 })
  } finally {
    db.close()
  }
}
