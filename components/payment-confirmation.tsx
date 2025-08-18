"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Check, X, Clock, CreditCard, User } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { getPendingPayments, updatePaymentStatus } from "@/lib/payments"

export default function PaymentConfirmation() {
  const [pendingPayments, setPendingPayments] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [processingPayment, setProcessingPayment] = useState<string | null>(null)

  useEffect(() => {
    loadPendingPayments()
  }, [])

  const loadPendingPayments = async () => {
    try {
      const payments = await getPendingPayments()
      setPendingPayments(payments)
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

  const handleConfirmPayment = async (paymentId: string) => {
    setProcessingPayment(paymentId)
    try {
      await updatePaymentStatus(paymentId, "completed")
      toast({
        title: "Payment Confirmed",
        description: "Payment has been confirmed and bet is now active",
      })
      await loadPendingPayments()
    } catch (error) {
      console.error("Error confirming payment:", error)
      toast({
        title: "Error",
        description: "Failed to confirm payment",
        variant: "destructive",
      })
    } finally {
      setProcessingPayment(null)
    }
  }

  const handleRejectPayment = async (paymentId: string) => {
    setProcessingPayment(paymentId)
    try {
      await updatePaymentStatus(paymentId, "failed")
      toast({
        title: "Payment Rejected",
        description: "Payment has been rejected",
      })
      await loadPendingPayments()
    } catch (error) {
      console.error("Error rejecting payment:", error)
      toast({
        title: "Error",
        description: "Failed to reject payment",
        variant: "destructive",
      })
    } finally {
      setProcessingPayment(null)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-serif flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Pending Payments
          </CardTitle>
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
        <CardTitle className="font-serif flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Pending Payments
          <Badge variant="secondary">{pendingPayments.length}</Badge>
        </CardTitle>
        <CardDescription>Review and confirm user payments to activate their bets</CardDescription>
      </CardHeader>
      <CardContent>
        {pendingPayments.length === 0 ? (
          <div className="text-center py-8">
            <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No pending payments to review</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingPayments.map((payment) => (
              <Card key={payment.id} className="border-l-4 border-l-yellow-500">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {/* User and Bet Info */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            {payment.bet?.user_profile?.display_name || "Unknown User"}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <p>
                            <strong>Category:</strong> {payment.bet?.category?.name}
                          </p>
                          <p>
                            <strong>Bet Value:</strong> {JSON.stringify(payment.bet?.bet_value)}
                          </p>
                          <p>
                            <strong>Amount:</strong> ${payment.amount}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-800 border-yellow-200">
                        Pending Review
                      </Badge>
                    </div>

                    <Separator />

                    {/* Payment Details */}
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Payment Details</h4>
                      <div className="text-sm space-y-1">
                        <p>
                          <strong>Method:</strong> {payment.payment_method}
                        </p>
                        {payment.transaction_id && (
                          <p>
                            <strong>Transaction ID:</strong>
                            <code className="ml-2 bg-muted px-1 py-0.5 rounded text-xs">{payment.transaction_id}</code>
                          </p>
                        )}
                        <p>
                          <strong>Submitted:</strong> {new Date(payment.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        onClick={() => handleConfirmPayment(payment.id)}
                        disabled={processingPayment === payment.id}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Check className="h-4 w-4 mr-2" />
                        {processingPayment === payment.id ? "Confirming..." : "Confirm Payment"}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRejectPayment(payment.id)}
                        disabled={processingPayment === payment.id}
                      >
                        <X className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                    </div>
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
