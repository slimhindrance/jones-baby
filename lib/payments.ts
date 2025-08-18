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

export function generateReceiptData(bet: any) {
  return {
    receiptId: `BR-${bet.ticket_id.slice(0, 8).toUpperCase()}`,
    date: new Date(bet.created_at).toLocaleDateString(),
    amount: bet.amount,
    paymentMethod: "venmo",
    betDetails: {
      category: bet.category_name || "Unknown",
      value: bet.bet_value,
      difficulty: bet.difficulty || "Easy",
    },
    transactionId: bet.venmo_transaction_id,
    status: bet.payment_status,
    contactInfo: {
      name: bet.contact_name,
      email: bet.contact_email,
      phone: bet.contact_phone,
    },
  }
}

export async function getPendingPayments() {
  try {
    // This would typically fetch from the database
    // For now, return mock data structure that matches expected format
    return []
  } catch (error) {
    console.error("Error fetching pending payments:", error)
    return []
  }
}

export async function updatePaymentStatus(paymentId: string, status: "approved" | "rejected") {
  try {
    // This would typically update the database
    // For now, return success response
    return { success: true, paymentId, status }
  } catch (error) {
    console.error("Error updating payment status:", error)
    throw error
  }
}
