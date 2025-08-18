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
    const categories = db
      .prepare(`
      SELECT * FROM bet_categories 
      WHERE is_active = TRUE 
      ORDER BY difficulty, bet_amount
    `)
      .all()

    return NextResponse.json(categories)
  } catch (error) {
    console.error("Error fetching betting categories:", error)
    return NextResponse.json([])
  } finally {
    db.close()
  }
}
