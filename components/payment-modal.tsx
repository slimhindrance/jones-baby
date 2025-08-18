"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { CreditCard, Smartphone, Copy, Check } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  betDetails: {
    id: string
    category: string
    betValue: any
    amount: number
    coupleName: string
  }
  onPaymentSubmit: (paymentData: {
    transactionId: string
    paymentMethod: string
    notes?: string
  }) => Promise<void>
}

export default function PaymentModal({ isOpen, onClose, betDetails, onPaymentSubmit }: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<"venmo" | "other">("venmo")
  const [transactionId, setTransactionId] = useState("")
  const [notes, setNotes] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)

  const venmoUsername = "@BabyRaffle" // This would be configurable per couple

  const handleCopyVenmo = async () => {
    try {
      await navigator.clipboard.writeText(venmoUsername)
      setCopied(true)
      toast({
        title: "Copied!",
        description: "Venmo username copied to clipboard",
      })
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      })
    }
  }

  const handleSubmit = async () => {
    if (!transactionId.trim()) {
      toast({
        title: "Error",
        description: "Please enter a transaction ID",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      await onPaymentSubmit({
        transactionId: transactionId.trim(),
        paymentMethod,
        notes: notes.trim(),
      })

      toast({
        title: "Payment Submitted!",
        description: "Your payment has been submitted for verification. You'll receive a receipt once confirmed.",
      })

      onClose()
      setTransactionId("")
      setNotes("")
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit payment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif">Complete Your Payment</DialogTitle>
          <DialogDescription>Submit your payment to confirm your bet entry</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Bet Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Bet Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Raffle:</span>
                <span>{betDetails.coupleName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Category:</span>
                <span>{betDetails.category}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Your Bet:</span>
                <span className="font-medium">
                  {typeof betDetails.betValue === "string" ? betDetails.betValue : JSON.stringify(betDetails.betValue)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between font-medium">
                <span>Total Amount:</span>
                <span>${betDetails.amount}</span>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method Selection */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">Payment Method</Label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={paymentMethod === "venmo" ? "default" : "outline"}
                onClick={() => setPaymentMethod("venmo")}
                className="h-auto p-4 flex flex-col gap-2"
              >
                <Smartphone className="h-5 w-5" />
                <span className="text-sm">Venmo</span>
              </Button>
              <Button
                variant={paymentMethod === "other" ? "default" : "outline"}
                onClick={() => setPaymentMethod("other")}
                className="h-auto p-4 flex flex-col gap-2"
              >
                <CreditCard className="h-5 w-5" />
                <span className="text-sm">Other</span>
              </Button>
            </div>
          </div>

          {/* Payment Instructions */}
          {paymentMethod === "venmo" && (
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Smartphone className="h-4 w-4" />
                  Venmo Payment Instructions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Send payment to:</Label>
                  <div className="flex items-center gap-2">
                    <code className="bg-background px-2 py-1 rounded text-sm flex-1">{venmoUsername}</code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopyVenmo}
                      className="h-8 w-8 p-0 bg-transparent"
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Payment note:</Label>
                  <code className="bg-background px-2 py-1 rounded text-sm block">
                    Baby Raffle - {betDetails.category}
                  </code>
                </div>
                <p className="text-xs text-muted-foreground">
                  After sending payment, enter your transaction ID below to confirm your bet.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Transaction ID Input */}
          <div className="space-y-2">
            <Label htmlFor="transactionId">
              {paymentMethod === "venmo" ? "Venmo Transaction ID" : "Transaction/Reference ID"}
            </Label>
            <Input
              id="transactionId"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder={paymentMethod === "venmo" ? "e.g., 1234567890123456789" : "Enter transaction ID"}
            />
          </div>

          {/* Optional Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional information about your payment..."
              rows={2}
            />
          </div>

          {/* Submit Button */}
          <Button onClick={handleSubmit} disabled={!transactionId.trim() || isSubmitting} className="w-full">
            {isSubmitting ? "Submitting..." : "Submit Payment"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
