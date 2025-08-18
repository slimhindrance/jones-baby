import { createClient } from "@/lib/supabase/client"
import { crypto } from "crypto" // Import crypto for generating temporary IDs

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
  email?: string // Added missing email field from actual schema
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
  ticket_id?: string // Added ticket_id field from actual schema
  contact_name?: string // Added contact fields from actual schema
  contact_email?: string
  contact_phone?: string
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
  receipt_number?: string // Added receipt_number field from actual schema
  contact_name?: string // Added contact fields from actual schema
  contact_email?: string
  venmo_username?: string
  transaction_id?: string
  payment_id?: string // Added payment_id field from actual schema
  created_at: string
}

export interface Ticket {
  id: string
  ticket_id: string // Changed from ticket_number to ticket_id to match schema
  contact_name?: string // Added contact fields from actual schema
  contact_email?: string
  contact_phone?: string
  couple_id: string
  total_amount: number
  total_bets?: number // Added total_bets field from actual schema
  status: string
  created_at: string
  updated_at?: string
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

export async function createUser(userData: {
  display_name: string
  email: string
  phone?: string
  venmo_username?: string
}): Promise<{ id: string; display_name: string; email: string; phone?: string; venmo_username?: string }> {
  // For frictionless users, we don't create user_profiles (which require auth)
  // Instead, we return a mock user object with the contact info
  // The actual data will be stored in tickets/bets/payments tables
  return {
    id: crypto.randomUUID(), // Generate a temporary ID for frontend use
    display_name: userData.display_name,
    email: userData.email,
    phone: userData.phone,
    venmo_username: userData.venmo_username,
  }
}

export async function createBet(betData: {
  couple_id: string
  category_id: string
  bet_value: any
  amount: number
  ticket_id: string
  contact_name: string
  contact_email: string
  contact_phone?: string
}): Promise<Bet> {
  const supabase = createClient()

  const fullBetData = {
    ...betData,
    user_id: null, // Set to null since we're not using authenticated users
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
  bet_id: string
  amount: number
  payment_method: string
  transaction_id?: string
  contact_name: string
  contact_email: string
  contact_phone?: string
  venmo_username?: string
}): Promise<Payment> {
  const supabase = createClient()

  const fullPaymentData = {
    ...paymentData,
    user_id: null, // Set to null since we're not using authenticated users
    status: "pending",
  }

  const { data, error } = await supabase.from("payments").insert(fullPaymentData).select().single()

  if (error) {
    console.error("Error creating payment:", error)
    throw new Error(error.message)
  }

  return data
}

export async function getUserBets(contactEmail: string, coupleId: string): Promise<Bet[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("bets")
    .select(`
      *,
      bet_categories (name, category_type),
      payments (*)
    `)
    .eq("contact_email", contactEmail)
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
      contact_email,
      bets!inner (couple_id)
    `)
    .eq("bets.couple_id", coupleId)
    .eq("status", "confirmed")

  if (paymentsError) {
    console.error("Error fetching fundraising progress:", paymentsError)
    return { total_raised: 0, participant_count: 0, total_bets: 0, goal_percentage: 0 }
  }

  // Get unique participants by contact email
  const { data: participants, error: participantsError } = await supabase
    .from("bets")
    .select("contact_email")
    .eq("couple_id", coupleId)

  const totalRaised = payments?.reduce((sum, payment) => sum + Number(payment.amount), 0) || 0
  const participantCount = new Set(participants?.map((p) => p.contact_email).filter(Boolean) || []).size
  const totalBets = participants?.length || 0

  return {
    total_raised: totalRaised,
    participant_count: participantCount,
    total_bets: totalBets,
    goal_percentage: 0, // Would need couple's goal to calculate
  }
}

export async function createTicket(ticketData: {
  contact_name: string // Updated to use contact fields instead of user_id
  contact_email: string
  contact_phone?: string
  couple_id: string
  total_amount: number
  total_bets?: number
}): Promise<Ticket> {
  const supabase = createClient()

  // Generate a human-readable ticket ID
  const ticketId = `BR${Date.now().toString().slice(-6)}`

  const fullTicketData = {
    ...ticketData,
    ticket_id: ticketId, // Changed from ticket_number to ticket_id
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
  contact_name?: string // Added contact fields from actual schema
  contact_email?: string
  venmo_username?: string
  transaction_id?: string
  payment_id?: string
}): Promise<Receipt> {
  const supabase = createClient()

  // Generate receipt number
  const receiptNumber = `REC${Date.now().toString().slice(-8)}`

  const fullReceiptData = {
    ...receiptData,
    receipt_number: receiptNumber, // Added receipt number generation
  }

  const { data, error } = await supabase.from("receipts").insert(fullReceiptData).select().single()

  if (error) {
    console.error("Error creating receipt:", error)
    throw new Error(error.message)
  }

  return data
}

export async function getUserTickets(contactEmail: string, coupleId: string): Promise<Ticket[]> {
  // Changed from userId to contactEmail
  const supabase = createClient()

  const { data, error } = await supabase
    .from("tickets")
    .select("*")
    .eq("contact_email", contactEmail) // Changed from user_id to contact_email
    .eq("couple_id", coupleId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching user tickets:", error)
    return []
  }

  return data || []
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
