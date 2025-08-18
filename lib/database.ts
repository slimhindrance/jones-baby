import { createClient } from "@/lib/supabase/client"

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
  payout_multiplier: number
  popularity_score: number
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
  ticket_id: string // Changed from ticket_number to ticket_id to match schema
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
    id: globalThis.crypto.randomUUID(), // Use globalThis.crypto for browser compatibility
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

export async function seedBetCategories(coupleId: string): Promise<void> {
  const supabase = createClient()

  const categories = [
    // EASY BETS ($10, 1.8x-2.2x payout)
    {
      couple_id: coupleId,
      name: "Baby's Gender",
      category_type: "easy",
      description: "Will the baby be a boy or girl?",
      options: ["Boy", "Girl"],
      bet_amount: 10,
      payout_multiplier: 1.8,
      popularity_score: 95,
      is_active: true,
    },
    {
      couple_id: coupleId,
      name: "Birth Weight Range",
      category_type: "easy",
      description: "What weight range will the baby be born in?",
      options: ["Under 6 lbs", "6-7 lbs", "7-8 lbs", "8-9 lbs", "Over 9 lbs"],
      bet_amount: 10,
      payout_multiplier: 2.0,
      popularity_score: 85,
      is_active: true,
    },
    {
      couple_id: coupleId,
      name: "Birth Month",
      category_type: "easy",
      description: "Which month will the baby be born?",
      options: [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ],
      bet_amount: 10,
      payout_multiplier: 2.2,
      popularity_score: 75,
      is_active: true,
    },
    {
      couple_id: coupleId,
      name: "Hair Color",
      category_type: "easy",
      description: "What color hair will the baby have?",
      options: ["Blonde", "Brown", "Black", "Red", "Bald"],
      bet_amount: 10,
      payout_multiplier: 2.1,
      popularity_score: 70,
      is_active: true,
    },

    // MEDIUM BETS ($15, 4x-8x payout)
    {
      couple_id: coupleId,
      name: "Exact Birth Weight",
      category_type: "medium",
      description: "Guess the exact birth weight (within 2 oz)",
      options: "range:4.0-12.0:0.125", // 4-12 lbs in 2oz increments
      bet_amount: 15,
      payout_multiplier: 6.0,
      popularity_score: 60,
      is_active: true,
    },
    {
      couple_id: coupleId,
      name: "Birth Day of Week",
      category_type: "medium",
      description: "What day of the week will the baby be born?",
      options: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      bet_amount: 15,
      payout_multiplier: 4.5,
      popularity_score: 55,
      is_active: true,
    },
    {
      couple_id: coupleId,
      name: "Head Circumference",
      category_type: "medium",
      description: "Baby's head circumference at birth (in cm)",
      options: ["32-33 cm", "33-34 cm", "34-35 cm", "35-36 cm", "36-37 cm", "37+ cm"],
      bet_amount: 15,
      payout_multiplier: 5.0,
      popularity_score: 45,
      is_active: true,
    },
    {
      couple_id: coupleId,
      name: "Birth Time Hour",
      category_type: "medium",
      description: "What hour will the baby be born? (24-hour format)",
      options: Array.from(
        { length: 24 },
        (_, i) => `${i.toString().padStart(2, "0")}:00-${i.toString().padStart(2, "0")}:59`,
      ),
      bet_amount: 15,
      payout_multiplier: 8.0,
      popularity_score: 40,
      is_active: true,
    },

    // LONGSHOT BETS ($20+, 7x-25x payout)
    {
      couple_id: coupleId,
      name: "Exact Birth Minute",
      category_type: "longshot",
      description: "Guess the exact minute the baby will be born (0-59)",
      options: Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, "0")),
      bet_amount: 25,
      payout_multiplier: 15.0,
      popularity_score: 25,
      is_active: true,
    },
    {
      couple_id: coupleId,
      name: "Delivering Doctor's Last Name",
      category_type: "longshot",
      description: "What's the last name of the delivering doctor?",
      options: "text", // Free text input
      bet_amount: 20,
      payout_multiplier: 12.0,
      popularity_score: 30,
      is_active: true,
    },
    {
      couple_id: coupleId,
      name: "Baby's First Word",
      category_type: "longshot",
      description: "What will be the baby's first recognizable word?",
      options: ["Mama", "Dada", "Hi", "Bye", "No", "More", "Other"],
      bet_amount: 30,
      payout_multiplier: 25.0,
      popularity_score: 20,
      is_active: true,
    },
    {
      couple_id: coupleId,
      name: "Eye Color at 6 Months",
      category_type: "longshot",
      description: "What color will the baby's eyes be at 6 months?",
      options: ["Blue", "Brown", "Green", "Hazel", "Gray"],
      bet_amount: 20,
      payout_multiplier: 7.0,
      popularity_score: 35,
      is_active: true,
    },
  ]

  const { error } = await supabase.from("bet_categories").insert(categories)

  if (error) {
    console.error("Error seeding bet categories:", error)
    throw new Error(error.message)
  }
}
