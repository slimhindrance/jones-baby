import { createClient } from "@/lib/supabase/server"

export interface Couple {
  id: string
  name: string
  description: string | null
  due_date: string | null
  is_active: boolean
  created_at: string
  updated_at?: string
}

export interface BetCategory {
  id: string
  couple_id: string
  name: string
  description: string | null
  category_type: "range" | "exact" | "multiple_choice" | "date" | "time" | "text"
  options: any
  bet_amount: number
  multiplier: number
  popularity_score: number
  total_bets: number
  is_active: boolean
  created_at: string
}

export interface UserProfile {
  id: string
  email?: string
  full_name?: string
  display_name?: string
  phone?: string
  venmo_username?: string
  created_at: string
  updated_at?: string
}

export interface UserBet {
  id: string
  user_id?: string
  couple_id: string
  category_id: string
  bet_value: any
  amount: number
  status: string
  ticket_id: string
  created_at: string
  category?: BetCategory
  user_profile?: UserProfile
}

export interface Payment {
  id: string
  user_id?: string
  bet_id: string
  amount: number
  payment_method: string
  transaction_id?: string
  status: "pending" | "confirmed" | "failed"
  receipt_url?: string
  created_at: string
}

export interface CoupleImage {
  id: string
  couple_id: string
  image_url: string
  caption?: string
  display_order: number
  is_active: boolean
  created_at: string
}

export interface ContactInfo {
  full_name: string
  email: string
  phone: string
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
    .order("created_at", { ascending: true })

  if (error) {
    console.error("Error fetching bet categories:", error)
    return []
  }

  return data || []
}

export async function getUserBets(userId: string, coupleId?: string): Promise<UserBet[]> {
  const supabase = createClient()

  let query = supabase
    .from("bets")
    .select(`
      *,
      category:bet_categories(*)
    `)
    .eq("user_id", userId)

  if (coupleId) {
    query = query.eq("couple_id", coupleId)
  }

  const { data, error } = await query.order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching user bets:", error)
    return []
  }

  return data || []
}

export async function createBet(userId: string, coupleId: string, categoryId: string, betValue: any, amount: number) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("bets")
    .insert({
      user_id: userId,
      couple_id: coupleId,
      category_id: categoryId,
      bet_value: betValue,
      amount: amount,
      status: "pending",
    })
    .select()
    .single()

  if (error) {
    console.error("Error creating bet:", error)
    throw new Error(error.message)
  }

  return data
}

export async function getTotalPot(coupleId: string): Promise<number> {
  const supabase = createClient()

  const { data, error } = await supabase.rpc("get_total_pot", { couple_uuid: coupleId })

  if (error) {
    console.error("Error fetching total pot:", error)
    return 0
  }

  return data || 0
}

export async function createBetWithContact(
  contactInfo: ContactInfo,
  coupleId: string,
  categoryId: string,
  betValue: any,
  amount: number,
) {
  const supabase = createClient()

  // First create or get user profile
  const { data: existingProfile } = await supabase
    .from("user_profiles")
    .select("id")
    .eq("email", contactInfo.email)
    .single()

  let userId = existingProfile?.id

  if (!userId) {
    const { data: newProfile, error: profileError } = await supabase
      .from("user_profiles")
      .insert({
        email: contactInfo.email,
        full_name: contactInfo.full_name,
        phone: contactInfo.phone,
        display_name: contactInfo.full_name,
      })
      .select("id")
      .single()

    if (profileError) {
      console.error("Error creating user profile:", profileError)
      throw new Error(profileError.message)
    }

    userId = newProfile.id
  }

  // Create the bet
  const { data, error } = await supabase
    .from("bets")
    .insert({
      user_id: userId,
      couple_id: coupleId,
      category_id: categoryId,
      bet_value: betValue,
      amount: amount,
      status: "pending",
    })
    .select(`
      *,
      category:bet_categories(*),
      user_profile:user_profiles(*)
    `)
    .single()

  if (error) {
    console.error("Error creating bet:", error)
    throw new Error(error.message)
  }

  // Update category popularity
  await supabase.rpc("increment_category_popularity", { category_uuid: categoryId })

  return data
}

export async function getBetByTicketId(ticketId: string): Promise<UserBet | null> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("bets")
    .select(`
      *,
      category:bet_categories(*),
      user_profile:user_profiles(*)
    `)
    .eq("ticket_id", ticketId)
    .single()

  if (error) {
    console.error("Error fetching bet by ticket ID:", error)
    return null
  }

  return data
}

export async function createPayment(
  betId: string,
  amount: number,
  paymentMethod: string,
  transactionId?: string,
): Promise<Payment> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("payments")
    .insert({
      bet_id: betId,
      amount: amount,
      payment_method: paymentMethod,
      transaction_id: transactionId,
      status: "pending",
    })
    .select()
    .single()

  if (error) {
    console.error("Error creating payment:", error)
    throw new Error(error.message)
  }

  return data
}

export async function getCoupleImages(coupleId: string): Promise<CoupleImage[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("couple_images")
    .select("*")
    .eq("couple_id", coupleId)
    .eq("is_active", true)
    .order("display_order", { ascending: true })

  if (error) {
    console.error("Error fetching couple images:", error)
    return []
  }

  return data || []
}

export async function getBettingStats(coupleId: string) {
  const supabase = createClient()

  const { data: totalPot } = await supabase.rpc("get_total_pot", { couple_uuid: coupleId })
  const { data: totalBets } = await supabase.rpc("get_total_bets", { couple_uuid: coupleId })
  const { data: uniqueParticipants } = await supabase.rpc("get_unique_participants", { couple_uuid: coupleId })

  return {
    totalPot: totalPot || 0,
    totalBets: totalBets || 0,
    uniqueParticipants: uniqueParticipants || 0,
  }
}

export async function getPopularCategories(coupleId: string, limit = 5): Promise<BetCategory[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("bet_categories")
    .select("*")
    .eq("couple_id", coupleId)
    .eq("is_active", true)
    .order("popularity_score", { ascending: false })
    .limit(limit)

  if (error) {
    console.error("Error fetching popular categories:", error)
    return []
  }

  return data || []
}

export async function getPaymentsForCouple(coupleId: string): Promise<Payment[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("payments")
    .select(`
      *,
      bet:bets(
        *,
        category:bet_categories(*),
        user_profile:user_profiles(*)
      )
    `)
    .eq("bet.couple_id", coupleId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching payments:", error)
    return []
  }

  return data || []
}

export async function updatePaymentStatus(
  paymentId: string,
  status: "pending" | "confirmed" | "failed",
): Promise<void> {
  const supabase = createClient()

  const { error } = await supabase.from("payments").update({ status }).eq("id", paymentId)

  if (error) {
    console.error("Error updating payment status:", error)
    throw new Error(error.message)
  }
}

export async function getPendingPayments(coupleId: string): Promise<Payment[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("payments")
    .select(`
      *,
      bet:bets(
        *,
        category:bet_categories(*),
        user_profile:user_profiles(*)
      )
    `)
    .eq("bet.couple_id", coupleId)
    .eq("status", "pending")
    .order("created_at", { ascending: true })

  if (error) {
    console.error("Error fetching pending payments:", error)
    return []
  }

  return data || []
}
