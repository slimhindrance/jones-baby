import { createClient } from "@/lib/supabase/server"

export interface Couple {
  id: string
  name: string
  description: string | null
  due_date: string | null
  is_active: boolean
  created_at: string
}

export interface BetCategory {
  id: string
  couple_id: string
  name: string
  description: string | null
  category_type: "range" | "exact" | "multiple_choice"
  options: any
  bet_amount: number
  is_active: boolean
  created_at: string
}

export interface UserBet {
  id: string
  user_id: string
  couple_id: string
  category_id: string
  bet_value: any
  amount: number
  status: string
  created_at: string
  category: BetCategory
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
