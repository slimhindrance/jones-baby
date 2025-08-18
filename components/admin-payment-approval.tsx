"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "@/hooks/use-toast"

interface PendingPayment {
  id: number
  ticket_id: string
  contact_name: string
  contact_email: string
  contact_phone?: string
  total_amount: number
  created_at: string
  bets: Array<{
    id: number
    category_id: number
    bet_value: string
    bet_amount: number
    potential_payout: number
  }>
  categories: Array<{
    id: number
    name: string
    difficulty: string
  }>
}

export default function AdminPaymentApproval() {
  const [pendingPayments, setPendingPayments] = useState<PendingPayment[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadPendingPayments()
  }, [])

  const loadPendingPayments = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/admin/pending-payments")
      const data = await response.json()
      setPendingPayments(data)
    } catch (error) {
      console.error("Error loading pending payments:", error)
      toast({
        title: "Error",
        description: "Failed to load pending payments",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleApprove = async (ticketId: string) => {
    try {
      const response = await fetch("/api/admin/approve-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId }),
      })

      if (response.ok) {
        toast({
          title: "Payment Approved",
          description: "The payment has been approved and the bet is now active",
        })
        loadPendingPayments() // Refresh the list
      } else {
        throw new Error("Failed to approve payment")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to approve payment",
        variant: "destructive",
      })
    }
  }

  const handleReject = async (ticketId: string) => {
    try {
      const response = await fetch("/api/admin/reject-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId }),
      })

      if (response.ok) {
        toast({
          title: "Payment Rejected",
          description: "The payment has been rejected and the bet has been removed",
        })
        loadPendingPayments() // Refresh the list
      } else {
        throw new Error("Failed to reject payment")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reject payment",
        variant: "destructive",
      })
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Payment Approvals</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading pending payments...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Approvals</CardTitle>
        <CardDescription>
          Review and approve payments from participants. Only approved payments count toward the total pool.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {pendingPayments.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No pending payments to review</p>
        ) : (
          <div className="space-y-4">
            {pendingPayments.map((payment) => (
              <Card key={payment.ticket_id} className="border-yellow-200 bg-yellow-50">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{payment.contact_name}</CardTitle>
                      <CardDescription>{payment.contact_email}</CardDescription>
                    </div>
                    <Badge variant="outline" className="bg-yellow-100">
                      Pending
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Ticket ID:</span>
                      <div className="font-mono">{payment.ticket_id}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Total Amount:</span>
                      <div className="font-semibold">${payment.total_amount}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Phone:</span>
                      <div>{payment.contact_phone || "Not provided"}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Submitted:</span>
                      <div>{new Date(payment.created_at).toLocaleDateString()}</div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium mb-2">Bets Placed:</h4>
                    <div className="space-y-2">
                      {payment.bets.map((bet, index) => (
                        <div key={bet.id} className="flex justify-between items-center text-sm bg-white p-2 rounded">
                          <div>
                            <span className="font-medium">{payment.categories[index]?.name}</span>
                            <span className="text-muted-foreground ml-2">• {bet.bet_value}</span>
                          </div>
                          <div className="text-right">
                            <div>${bet.bet_amount}</div>
                            <div className="text-xs text-muted-foreground">Potential: ${bet.potential_payout}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={() => handleApprove(payment.ticket_id)}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      ✓ Approve Payment
                    </Button>
                    <Button onClick={() => handleReject(payment.ticket_id)} variant="destructive" className="flex-1">
                      ✗ Reject Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
