import { createClient } from "@/lib/supabase/client"
import { v4 as crypto } from "uuid"

export interface Couple {
  id: string
  name: string
  description?: string
  due_date: string
  is_active: boolean
  created_at: string
  updated_at?: string
}

export interface BetCategory {
  id: string
  couple_id: string
  name: string
  category_type: string
  description?: string
  options?: any
  bet_amount: number
  is_active: boolean
  created_at: string
}

export interface UserProfile {
  id: string
  display_name?: string
  phone?: string
  venmo_username?: string
  created_at: string
  updated_at?: string
}

export interface Bet {
  id: string
  user_id: string
  couple_id: string
  category_id: string
  bet_value: any
  amount: number
  status: string
  created_at: string
}

export interface Payment {
  id: string
  user_id: string
  bet_id: string
  amount: number
  payment_method: string
  transaction_id?: string
  status: string
  receipt_url?: string
  created_at: string
}

export interface Receipt {
  id: string
  ticket_id: string
  amount: number
  payment_method: string
  transaction_details?: any
  created_at: string
}

export interface Ticket {
  id: string
  ticket_number: string
  user_id: string
  couple_id: string
  total_amount: number
  status: string
  created_at: string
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
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching bet categories:", error)
    return []
  }

  return data || []
}

export async function createUserProfile(userData: {
  display_name: string
  phone?: string
  venmo_username?: string
}): Promise<UserProfile> {
  const supabase = createClient()

  // Generate a UUID for the user profile
  const userId = crypto()

  const profileData = {
    id: userId,
    ...userData,
  }

  const { data, error } = await supabase.from("user_profiles").insert(profileData).select().single()

  if (error) {
    console.error("Error creating user profile:", error)
    throw new Error(error.message)
  }

  return data
}

export async function createUser(userData: {
  display_name: string
  phone?: string
  venmo_username?: string
}): Promise<UserProfile> {
  return createUserProfile(userData)
}

export async function createBet(betData: {
  user_id: string
  couple_id: string
  category_id: string
  bet_value: any
  amount: number
}): Promise<Bet> {
  const supabase = createClient()

  const fullBetData = {
    ...betData,
    status: "pending",
  }

  const { data, error } = await supabase.from("bets").insert(fullBetData).select().single()

  if (error) {
    console.error("Error creating bet:", error)
    throw new Error(error.message)
  }

  return data
}

export async function createPayment(paymentData: {
  user_id: string
  bet_id: string
  amount: number
  payment_method: string
  transaction_id?: string
}): Promise<Payment> {
  const supabase = createClient()

  const fullPaymentData = {
    ...paymentData,
    status: "pending",
  }

  const { data, error } = await supabase.from("payments").insert(fullPaymentData).select().single()

  if (error) {
    console.error("Error creating payment:", error)
    throw new Error(error.message)
  }

  return data
}

export async function getUserBets(userId: string, coupleId: string): Promise<Bet[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("bets")
    .select(`
      *,
      bet_categories (name, category_type),
      payments (*)
    `)
    .eq("user_id", userId)
    .eq("couple_id", coupleId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching user bets:", error)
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

  // Get all confirmed payments for this couple
  const { data: payments, error: paymentsError } = await supabase
    .from("payments")
    .select(`
      amount,
      bets!inner (couple_id)
    `)
    .eq("bets.couple_id", coupleId)
    .eq("status", "confirmed")

  if (paymentsError) {
    console.error("Error fetching fundraising progress:", paymentsError)
    return { total_raised: 0, participant_count: 0, total_bets: 0, goal_percentage: 0 }
  }

  // Get unique participants
  const { data: participants, error: participantsError } = await supabase
    .from("bets")
    .select("user_id")
    .eq("couple_id", coupleId)

  const totalRaised = payments?.reduce((sum, payment) => sum + Number(payment.amount), 0) || 0
  const participantCount = new Set(participants?.map((p) => p.user_id) || []).size
  const totalBets = participants?.length || 0

  return {
    total_raised: totalRaised,
    participant_count: participantCount,
    total_bets: totalBets,
    goal_percentage: 0, // Would need couple's goal to calculate
  }
}

export async function updatePaymentStatus(paymentId: string, status: string, transactionId?: string): Promise<void> {
  const supabase = createClient()

  const updateData: any = {
    status: status,
  }

  if (transactionId) {
    updateData.transaction_id = transactionId
  }

  const { error } = await supabase.from("payments").update(updateData).eq("id", paymentId)

  if (error) {
    console.error("Error updating payment status:", error)
    throw new Error(error.message)
  }
}

export async function createTicket(ticketData: {
  user_id: string
  couple_id: string
  total_amount: number
}): Promise<Ticket> {
  const supabase = createClient()

  // Generate a human-readable ticket number
  const ticketNumber = `BR${Date.now().toString().slice(-6)}`

  const fullTicketData = {
    ...ticketData,
    ticket_number: ticketNumber,
    status: "active",
  }

  const { data, error } = await supabase.from("tickets").insert(fullTicketData).select().single()

  if (error) {
    console.error("Error creating ticket:", error)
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

export async function getUserTickets(userId: string, coupleId: string): Promise<Ticket[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("tickets")
    .select("*")
    .eq("user_id", userId)
    .eq("couple_id", coupleId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching user tickets:", error)
    return []
  }

  return data || []
}
