import Database from "better-sqlite3"
import path from "path"

export interface AppConfig {
  id: number
  app_name: string
  couple_names: string
  expected_due_date: string | null
  admin_venmo_username: string | null
  admin_venmo_link: string | null
  baby_born: boolean
  birth_date: string | null
  birth_time: string | null
  created_at: string
  updated_at: string
}

export interface BetCategory {
  id: number
  name: string
  description: string | null
  category_type: string
  options: string | null
  min_value: number | null
  max_value: number | null
  difficulty: string
  bet_amount: number
  payout_multiplier: number
  is_active: boolean
  created_at: string
}

export interface Ticket {
  id: number
  ticket_id: string
  contact_name: string
  contact_email: string
  contact_phone: string | null
  total_amount: number
  is_paid: boolean
  payment_approved_by: string | null
  payment_approved_at: string | null
  created_at: string
}

export interface Bet {
  id: number
  ticket_id: string
  category_id: number
  bet_value: string
  bet_amount: number
  potential_payout: number
  is_winner: boolean
  created_at: string
}

export interface Photo {
  id: number
  filename: string
  caption: string | null
  display_order: number
  is_active: boolean
  created_at: string
}

function getDatabase() {
  const dbPath = path.join(process.cwd(), "database", "baby-raffle.db")
  return new Database(dbPath)
}

export async function getAppConfig(): Promise<AppConfig | null> {
  const db = getDatabase()

  try {
    const config = db
      .prepare(`
      SELECT * FROM app_config WHERE id = 1
    `)
      .get() as AppConfig | undefined

    return config || null
  } catch (error) {
    console.error("Error fetching app config:", error)
    return null
  } finally {
    db.close()
  }
}

export async function getBetCategories(): Promise<BetCategory[]> {
  const db = getDatabase()

  try {
    const categories = db
      .prepare(`
      SELECT * FROM bet_categories 
      WHERE is_active = 1 
      ORDER BY difficulty, bet_amount ASC
    `)
      .all() as BetCategory[]

    return categories
  } catch (error) {
    console.error("Error fetching bet categories:", error)
    return []
  } finally {
    db.close()
  }
}

export async function createTicket(ticketData: {
  contact_name: string
  contact_email: string
  contact_phone?: string
  total_amount: number
}): Promise<Ticket> {
  const db = getDatabase()

  try {
    // Generate a human-readable ticket ID
    const ticketId = `BR${Date.now().toString().slice(-6)}`

    const result = db
      .prepare(`
      INSERT INTO tickets (ticket_id, contact_name, contact_email, contact_phone, total_amount, is_paid, created_at)
      VALUES (?, ?, ?, ?, ?, 0, datetime('now'))
    `)
      .run(
        ticketId,
        ticketData.contact_name,
        ticketData.contact_email,
        ticketData.contact_phone || null,
        ticketData.total_amount,
      )

    const ticket = db
      .prepare(`
      SELECT * FROM tickets WHERE id = ?
    `)
      .get(result.lastInsertRowid) as Ticket

    return ticket
  } catch (error) {
    console.error("Error creating ticket:", error)
    throw new Error("Failed to create ticket")
  } finally {
    db.close()
  }
}

export async function createBet(betData: {
  ticket_id: string
  category_id: number
  bet_value: string
  bet_amount: number
  potential_payout: number
}): Promise<Bet> {
  const db = getDatabase()

  try {
    const result = db
      .prepare(`
      INSERT INTO bets (ticket_id, category_id, bet_value, bet_amount, potential_payout, is_winner, created_at)
      VALUES (?, ?, ?, ?, ?, 0, datetime('now'))
    `)
      .run(betData.ticket_id, betData.category_id, betData.bet_value, betData.bet_amount, betData.potential_payout)

    const bet = db
      .prepare(`
      SELECT * FROM bets WHERE id = ?
    `)
      .get(result.lastInsertRowid) as Bet

    return bet
  } catch (error) {
    console.error("Error creating bet:", error)
    throw new Error("Failed to create bet")
  } finally {
    db.close()
  }
}

// Legacy compatibility functions
export async function getActiveCouples() {
  return []
}

export async function createUser(userData: any) {
  return {
    id: globalThis.crypto.randomUUID(),
    display_name: userData.display_name,
    email: userData.email,
    phone: userData.phone,
  }
}

export async function createReceipt(receiptData: any) {
  return { id: globalThis.crypto.randomUUID(), ...receiptData }
}

export async function getUserTickets(email: string) {
  return []
}

export async function getFundraisingProgress() {
  return { total_raised: 0, participant_count: 0, total_bets: 0, goal_percentage: 0 }
}
