import { createClient } from "@/lib/supabase/server"

export interface Payment {
  id: string
  bet_id: string
  user_id: string
  amount: number
  payment_method: string
  transaction_id: string | null
  status: "pending" | "completed" | "failed"
  receipt_url: string | null
  created_at: string
}

export async function createPayment(betId: string, userId: string, amount: number, paymentMethod = "venmo") {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("payments")
    .insert({
      bet_id: betId,
      user_id: userId,
      amount: amount,
      payment_method: paymentMethod,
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

export async function updatePaymentStatus(
  paymentId: string,
  status: "pending" | "completed" | "failed",
  transactionId?: string,
  receiptUrl?: string,
) {
  const supabase = createClient()

  const updateData: any = { status }
  if (transactionId) updateData.transaction_id = transactionId
  if (receiptUrl) updateData.receipt_url = receiptUrl

  const { data, error } = await supabase.from("payments").update(updateData).eq("id", paymentId).select().single()

  if (error) {
    console.error("Error updating payment:", error)
    throw new Error(error.message)
  }

  // Also update the bet status
  if (status === "completed") {
    await supabase.from("bets").update({ status: "paid" }).eq("id", data.bet_id)
  }

  return data
}

export async function getUserPayments(userId: string): Promise<Payment[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("payments")
    .select(`
      *,
      bet:bets(
        *,
        category:bet_categories(name)
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching user payments:", error)
    return []
  }

  return data || []
}

export async function getPendingPayments(): Promise<Payment[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("payments")
    .select(`
      *,
      bet:bets(
        *,
        category:bet_categories(name),
        user_profile:user_profiles(display_name)
      )
    `)
    .eq("status", "pending")
    .order("created_at", { ascending: true })

  if (error) {
    console.error("Error fetching pending payments:", error)
    return []
  }

  return data || []
}

export function generateReceiptData(payment: any) {
  return {
    receiptId: `BR-${payment.id.slice(0, 8).toUpperCase()}`,
    date: new Date(payment.created_at).toLocaleDateString(),
    amount: payment.amount,
    paymentMethod: payment.payment_method,
    betDetails: {
      category: payment.bet?.category?.name || "Unknown",
      value: payment.bet?.bet_value,
      couple: payment.bet?.couple?.name || "Unknown",
    },
    transactionId: payment.transaction_id,
    status: payment.status,
  }
}
