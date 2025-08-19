// Email service utilities
export interface EmailTemplate {
  to: string
  subject: string
  html: string
}

export interface ReceiptData {
  ticketId: string
  contactName: string
  contactEmail: string
  amount: number
  bets: Array<{
    categoryName: string
    prediction: string
    amount: number
  }>
  coupleName: string
  confirmationDate: string
}

export function generateReceiptEmail(data: ReceiptData): EmailTemplate {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Baby Pool Receipt</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%); padding: 30px; text-align: center; border-radius: 10px; margin-bottom: 30px; }
        .header h1 { color: #be185d; margin: 0; font-size: 28px; }
        .header p { color: #9d174d; margin: 10px 0 0 0; font-size: 16px; }
        .receipt-box { background: #f9fafb; border: 2px solid #e5e7eb; border-radius: 10px; padding: 25px; margin-bottom: 25px; }
        .receipt-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #d1d5db; }
        .ticket-id { font-size: 18px; font-weight: bold; color: #be185d; }
        .amount { font-size: 24px; font-weight: bold; color: #059669; }
        .bet-item { background: white; border-radius: 8px; padding: 15px; margin-bottom: 10px; border-left: 4px solid #be185d; }
        .bet-category { font-weight: bold; color: #be185d; margin-bottom: 5px; }
        .bet-prediction { color: #374151; margin-bottom: 5px; }
        .bet-amount { color: #059669; font-weight: bold; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        .important { background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 15px; margin: 20px 0; }
        .important h3 { color: #92400e; margin-top: 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🍼 Baby Pool Receipt</h1>
          <p>Payment Confirmed for ${data.coupleName}</p>
        </div>

        <div class="receipt-box">
          <div class="receipt-header">
            <div>
              <div class="ticket-id">Ticket #${data.ticketId}</div>
              <div style="color: #6b7280; font-size: 14px;">Confirmed on ${data.confirmationDate}</div>
            </div>
            <div class="amount">$${data.amount.toFixed(2)}</div>
          </div>

          <h3 style="color: #be185d; margin-bottom: 15px;">Your Predictions:</h3>
          ${data.bets
            .map(
              (bet) => `
            <div class="bet-item">
              <div class="bet-category">${bet.categoryName}</div>
              <div class="bet-prediction">Your prediction: ${bet.prediction}</div>
              <div class="bet-amount">$${bet.amount.toFixed(2)}</div>
            </div>
          `,
            )
            .join("")}
        </div>

        <div class="important">
          <h3>🎉 You're In the Pool!</h3>
          <p>Your payment has been confirmed and your predictions are now official. Good luck!</p>
          <p><strong>Prize Structure:</strong> 50% of all entry fees go to winners, 50% goes to help the new family.</p>
        </div>

        <div class="footer">
          <p>Thank you for participating in ${data.coupleName}'s Baby Pool!</p>
          <p>Winners will be notified after the baby arrives. 💕</p>
        </div>
      </div>
    </body>
    </html>
  `

  return {
    to: data.contactEmail,
    subject: `Baby Pool Receipt - Ticket #${data.ticketId}`,
    html,
  }
}

export function generateWelcomeEmail(
  contactName: string,
  contactEmail: string,
  ticketId: string,
  coupleName: string,
): EmailTemplate {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to Baby Pool</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%); padding: 30px; text-align: center; border-radius: 10px; margin-bottom: 30px; }
        .header h1 { color: #be185d; margin: 0; font-size: 28px; }
        .content { background: #f9fafb; border-radius: 10px; padding: 25px; margin-bottom: 25px; }
        .highlight { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🍼 Welcome to the Baby Pool!</h1>
          <p>Your predictions have been submitted</p>
        </div>

        <div class="content">
          <h2 style="color: #be185d;">Hi ${contactName}!</h2>
          <p>Thank you for joining ${coupleName}'s Baby Pool! Your predictions have been submitted successfully.</p>
          
          <div class="highlight">
            <h3 style="margin-top: 0; color: #92400e;">Next Steps:</h3>
            <ol style="margin-bottom: 0;">
              <li>Send your payment via Venmo with the note: <strong>${ticketId}</strong></li>
              <li>Wait for the admin to confirm your payment</li>
              <li>You'll receive a receipt email once confirmed</li>
              <li>Cross your fingers and wait for the baby! 🤞</li>
            </ol>
          </div>

          <p><strong>Your Ticket ID:</strong> ${ticketId}</p>
          <p><em>Keep this for your records!</em></p>
        </div>

        <div class="footer">
          <p>Good luck with your predictions! 💕</p>
          <p>Winners will be announced after the baby arrives.</p>
        </div>
      </div>
    </body>
    </html>
  `

  return {
    to: contactEmail,
    subject: `Welcome to ${coupleName}'s Baby Pool - Ticket #${ticketId}`,
    html,
  }
}

// Mock email sending function - in production, integrate with actual email service
export async function sendEmail(template: EmailTemplate): Promise<boolean> {
  try {
    // In production, replace this with actual email service integration
    // Examples: Resend, SendGrid, AWS SES, etc.
    console.log("[v0] Email would be sent:", {
      to: template.to,
      subject: template.subject,
      htmlLength: template.html.length,
    })

    // Simulate email sending delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    return true
  } catch (error) {
    console.error("[v0] Email sending failed:", error)
    return false
  }
}
