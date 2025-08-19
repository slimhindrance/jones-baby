"use server"

import { createClient } from "@/lib/supabase/server"
import { generateReceiptEmail, generateWelcomeEmail, sendEmail } from "@/lib/email"
import type { ReceiptData } from "@/lib/email"

export async function confirmPaymentAndSendReceipt(betId: string) {
  const supabase = createClient()

  try {
    // Get bet details with category information
    const { data: bet, error: betError } = await supabase
      .from("bets")
      .select(`
        *,
        bet_categories (name),
        couples (name)
      `)
      .eq("id", betId)
      .single()

    if (betError || !bet) {
      throw new Error("Bet not found")
    }

    // Update bet status to confirmed
    const { error: updateError } = await supabase
      .from("bets")
      .update({
        status: "confirmed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", betId)

    if (updateError) {
      throw new Error("Failed to update bet status")
    }

    // Get all bets for this ticket to include in receipt
    const { data: allTicketBets, error: ticketError } = await supabase
      .from("bets")
      .select(`
        *,
        bet_categories (name)
      `)
      .eq("ticket_id", bet.ticket_id)
      .eq("status", "confirmed")

    if (ticketError) {
      throw new Error("Failed to get ticket bets")
    }

    // Create receipt record
    const receiptNumber = `RCP-${Date.now()}`
    const { error: receiptError } = await supabase.from("receipts").insert({
      ticket_id: bet.ticket_id,
      contact_name: bet.contact_name,
      contact_email: bet.contact_email,
      amount: allTicketBets?.reduce((sum, b) => sum + b.amount, 0) || bet.amount,
      receipt_number: receiptNumber,
      created_at: new Date().toISOString(),
    })

    if (receiptError) {
      console.error("[v0] Failed to create receipt record:", receiptError)
    }

    // Prepare receipt data
    const receiptData: ReceiptData = {
      ticketId: bet.ticket_id,
      contactName: bet.contact_name,
      contactEmail: bet.contact_email,
      amount: allTicketBets?.reduce((sum, b) => sum + b.amount, 0) || bet.amount,
      bets:
        allTicketBets?.map((b) => ({
          categoryName: b.bet_categories?.name || "Unknown Category",
          prediction: typeof b.bet_value === "object" ? JSON.stringify(b.bet_value) : String(b.bet_value),
          amount: b.amount,
        })) || [],
      coupleName: bet.couples?.name || "Baby Pool",
      confirmationDate: new Date().toLocaleDateString(),
    }

    // Generate and send receipt email
    const receiptEmail = generateReceiptEmail(receiptData)
    const emailSent = await sendEmail(receiptEmail)

    if (!emailSent) {
      console.error("[v0] Failed to send receipt email")
    }

    return { success: true, emailSent }
  } catch (error) {
    console.error("[v0] Error confirming payment:", error)
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" }
  }
}

export async function sendWelcomeEmailAction(
  ticketId: string,
  contactName: string,
  contactEmail: string,
  coupleName: string,
) {
  try {
    const welcomeEmail = generateWelcomeEmail(contactName, contactEmail, ticketId, coupleName)
    const emailSent = await sendEmail(welcomeEmail)

    return { success: emailSent }
  } catch (error) {
    console.error("[v0] Error sending welcome email:", error)
    return { success: false }
  }
}

export async function rejectPayment(betId: string) {
  const supabase = createClient()

  try {
    const { error } = await supabase
      .from("bets")
      .update({
        status: "rejected",
        updated_at: new Date().toISOString(),
      })
      .eq("id", betId)

    if (error) {
      throw new Error("Failed to reject payment")
    }

    return { success: true }
  } catch (error) {
    console.error("[v0] Error rejecting payment:", error)
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" }
  }
}
