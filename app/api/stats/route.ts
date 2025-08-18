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
    // Get total participants (unique tickets)
    const participantsResult = db
      .prepare(`
      SELECT COUNT(DISTINCT contact_email) as total_participants
      FROM tickets
    `)
      .get() as { total_participants: number }

    // Get total raised (from approved payments only)
    const raisedResult = db
      .prepare(`
      SELECT COALESCE(SUM(total_amount), 0) as total_raised
      FROM tickets
      WHERE is_paid = 1
    `)
      .get() as { total_raised: number }

    // Get total bets
    const betsResult = db
      .prepare(`
      SELECT COUNT(*) as total_bets
      FROM bets
    `)
      .get() as { total_bets: number }

    const stats = {
      total_participants: participantsResult.total_participants,
      total_raised: raisedResult.total_raised,
      total_bets: betsResult.total_bets,
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("Error fetching app stats:", error)
    return NextResponse.json({ error: "Failed to fetch statistics" }, { status: 500 })
  } finally {
    db.close()
  }
}
