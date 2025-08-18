import { createClient } from "@/lib/supabase/client"

export interface Couple {
  id: string
  name: string
  description?: string
  due_date: string
  is_active: boolean
  created_at: string
  venmo_handle?: string
  fundraising_goal?: number
  baby_born?: boolean
  birth_date?: string
  actual_results?: any
}

export interface BetCategory {
  id: string
  couple_id: string
  category_name: string
  category_type: string
  options?: any
  min_value?: number
  max_value?: number
  base_payout: number
  popularity_score: number
  is_active: boolean
  created_at: string
}

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  created_at: string
}

export interface Ticket {
  id: string
  ticket_number: string
  user_id: string
  couple_id: string
  total_amount: number
  payment_status: string
  venmo_transaction_id?: string
  venmo_last_four?: string
  payment_confirmed_at?: string
  is_winner: boolean
  winnings: number
  created_at: string
  bets?: Bet[]
}

export interface Bet {
  id: string
  ticket_id: string
  category_id: string
  bet_value: string
  bet_amount: number
  payout_multiplier: number
  is_winner: boolean
  created_at: string
}

export interface Receipt {
  id: string
  ticket_id: string
  receipt_number: string
  amount: number
  payment_method: string
  transaction_details?: any
  issued_at: string
}

export async function getActiveCouples(): Promise<Couple[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("couples")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching couples:", error)
    return []
  }

  return data || []
}

export async function getBetCategories(coupleId: string): Promise<BetCategory[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("bet_categories")
    .select("*")
    .eq("couple_id", coupleId)
    .eq("is_active", true)
    .order("popularity_score", { ascending: false })

  if (error) {
    console.error("Error fetching bet categories:", error)
    return []
  }

  return data || []
}

export async function createUser(userData: { name: string; email: string; phone?: string }): Promise<User> {
  const supabase = createClient()

  // First try to find existing user by email
  const { data: existingUser } = await supabase.from("users").select("*").eq("email", userData.email).single()

  if (existingUser) {
    return existingUser
  }

  // Create new user if doesn't exist
  const { data, error } = await supabase.from("users").insert(userData).select().single()

  if (error) {
    console.error("Error creating user:", error)
    throw new Error(error.message)
  }

  return data
}

export async function createTicket(ticketData: {
  user_id: string
  couple_id: string
  total_amount: number
  ticket_number?: string
}): Promise<Ticket> {
  const supabase = createClient()

  const { data, error } = await supabase.from("tickets").insert(ticketData).select().single()

  if (error) {
    console.error("Error creating ticket:", error)
    throw new Error(error.message)
  }

  return data
}

export async function createBet(betData: {
  ticket_id: string
  category_id: string
  bet_value: string
  bet_amount: number
  payout_multiplier: number
}): Promise<Bet> {
  const supabase = createClient()

  const { data, error } = await supabase.from("bets").insert(betData).select().single()

  if (error) {
    console.error("Error creating bet:", error)
    throw new Error(error.message)
  }

  return data
}

export async function createReceipt(receiptData: {
  ticket_id: string
  amount: number
  payment_method: string
  transaction_details?: any
}): Promise<Receipt> {
  const supabase = createClient()

  const { data, error } = await supabase.from("receipts").insert(receiptData).select().single()

  if (error) {
    console.error("Error creating receipt:", error)
    throw new Error(error.message)
  }

  return data
}

export async function getUserTickets(email: string, coupleId: string): Promise<Ticket[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("tickets")
    .select(`
      *,
      bets (*)
    `)
    .eq("couple_id", coupleId)
    .in("user_id", [supabase.from("users").select("id").eq("email", email)])
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching user tickets:", error)
    return []
  }

  return data || []
}

export async function getFundraisingProgress(coupleId: string): Promise<{
  total_raised: number
  participant_count: number
  total_bets: number
  goal_percentage: number
}> {
  const supabase = createClient()

  const { data, error } = await supabase.rpc("get_fundraising_progress", {
    couple_uuid: coupleId,
  })

  if (error) {
    console.error("Error fetching fundraising progress:", error)
    return {
      total_raised: 0,
      participant_count: 0,
      total_bets: 0,
      goal_percentage: 0,
    }
  }

  return (
    data?.[0] || {
      total_raised: 0,
      participant_count: 0,
      total_bets: 0,
      goal_percentage: 0,
    }
  )
}

export async function getCategoryStats(categoryId: string): Promise<{
  total_bets: number
  total_amount: number
  average_bet: number
  most_popular_choice: string
}> {
  const supabase = createClient()

  const { data, error } = await supabase.rpc("get_category_stats", {
    category_uuid: categoryId,
  })

  if (error) {
    console.error("Error fetching category stats:", error)
    return {
      total_bets: 0,
      total_amount: 0,
      average_bet: 0,
      most_popular_choice: "",
    }
  }

  return (
    data?.[0] || {
      total_bets: 0,
      total_amount: 0,
      average_bet: 0,
      most_popular_choice: "",
    }
  )
}

export async function updatePaymentStatus(ticketId: string, status: string, transactionId?: string): Promise<void> {
  const supabase = createClient()

  const updateData: any = {
    payment_status: status,
    updated_at: new Date().toISOString(),
  }

  if (transactionId) {
    updateData.venmo_transaction_id = transactionId
  }

  if (status === "confirmed") {
    updateData.payment_confirmed_at = new Date().toISOString()
  }

  const { error } = await supabase.from("tickets").update(updateData).eq("id", ticketId)

  if (error) {
    console.error("Error updating payment status:", error)
    throw new Error(error.message)
  }
}

export async function determineWinners(categoryId: string, actualResult: string): Promise<any[]> {
  const supabase = createClient()

  const { data, error } = await supabase.rpc("determine_winners", {
    category_uuid: categoryId,
    actual_result: actualResult,
  })

  if (error) {
    console.error("Error determining winners:", error)
    return []
  }

  return data || []
}
