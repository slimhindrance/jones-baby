import { createClient } from "@/lib/supabase/server"

export interface AdminRole {
  id: string
  user_id: string
  couple_id: string | null
  role: "super_admin" | "couple_admin" | "bet_handler"
  permissions: any
  created_at: string
}

export async function checkAdminRole(userId: string): Promise<AdminRole | null> {
  const supabase = createClient()

  const { data, error } = await supabase.from("admin_roles").select("*").eq("user_id", userId).single()

  if (error) {
    console.error("Error checking admin role:", error)
    return null
  }

  return data
}

export async function isUserAdmin(userId: string): Promise<boolean> {
  const role = await checkAdminRole(userId)
  return role !== null
}

export async function createAdminRole(
  userId: string,
  coupleId: string | null,
  role: "super_admin" | "couple_admin" | "bet_handler",
  permissions: any = {},
) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("admin_roles")
    .insert({
      user_id: userId,
      couple_id: coupleId,
      role,
      permissions,
    })
    .select()
    .single()

  if (error) {
    console.error("Error creating admin role:", error)
    throw new Error(error.message)
  }

  return data
}

export async function getAdminStats(coupleId?: string) {
  const supabase = createClient()

  // Get total bets
  let betsQuery = supabase.from("bets").select("id, amount, status")

  if (coupleId) {
    betsQuery = betsQuery.eq("couple_id", coupleId)
  }

  const { data: bets } = await betsQuery

  // Get total payments
  let paymentsQuery = supabase.from("payments").select("id, amount, status")

  if (coupleId) {
    paymentsQuery = paymentsQuery.eq("bet_id", "IN", `(${bets?.map((b) => b.id).join(",") || ""})`)
  }

  const { data: payments } = await paymentsQuery

  // Get pending payments
  const { data: pendingPayments } = await supabase.from("payments").select("id").eq("status", "pending")

  return {
    totalBets: bets?.length || 0,
    totalRevenue: payments?.filter((p) => p.status === "completed").reduce((sum, p) => sum + p.amount, 0) || 0,
    pendingPayments: pendingPayments?.length || 0,
    completedPayments: payments?.filter((p) => p.status === "completed").length || 0,
  }
}

export async function getAllBetsWithDetails(coupleId?: string) {
  const supabase = createClient()

  let query = supabase
    .from("bets")
    .select(`
      *,
      category:bet_categories(name),
      user_profile:user_profiles(display_name),
      payment:payments(*)
    `)
    .order("created_at", { ascending: false })

  if (coupleId) {
    query = query.eq("couple_id", coupleId)
  }

  const { data, error } = await query

  if (error) {
    console.error("Error fetching bets:", error)
    return []
  }

  return data || []
}

export async function updateCoupleStatus(coupleId: string, isActive: boolean) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("couples")
    .update({ is_active: isActive })
    .eq("id", coupleId)
    .select()
    .single()

  if (error) {
    console.error("Error updating couple status:", error)
    throw new Error(error.message)
  }

  return data
}

export async function createCouple(name: string, description: string, dueDate: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("couples")
    .insert({
      name,
      description,
      due_date: dueDate,
      is_active: true,
    })
    .select()
    .single()

  if (error) {
    console.error("Error creating couple:", error)
    throw new Error(error.message)
  }

  return data
}

export async function createBetCategory(
  coupleId: string,
  name: string,
  description: string,
  categoryType: "range" | "exact" | "multiple_choice",
  options: any,
  betAmount: number,
) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("bet_categories")
    .insert({
      couple_id: coupleId,
      name,
      description,
      category_type: categoryType,
      options,
      bet_amount: betAmount,
      is_active: true,
    })
    .select()
    .single()

  if (error) {
    console.error("Error creating bet category:", error)
    throw new Error(error.message)
  }

  return data
}
