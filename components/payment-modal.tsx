"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { toast } from "@/hooks/use-toast"

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  betDetails: any
  onPaymentSubmit: (transactionId: string) => Promise<void>
}

export default function PaymentModal({ isOpen, onClose, betDetails, onPaymentSubmit }: PaymentModalProps) {
  const [transactionId, setTransactionId] = useState("")
  const [notes, setNotes] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)

  const venmoUsername = "@admin-venmo" // This will be loaded from app_config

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
      await onPaymentSubmit(transactionId.trim())

      toast({
        title: "Payment Submitted!",
        description: "Your payment has been submitted for admin approval. You'll be notified once confirmed.",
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

  if (!betDetails) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif">Complete Your Payment</DialogTitle>
          <DialogDescription>Send payment via Venmo and submit your transaction ID</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Bet Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Bet Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Category:</span>
                <span>{betDetails.category?.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Your Bet:</span>
                <span className="font-medium">{betDetails.bet_value}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Ticket ID:</span>
                <span className="font-mono text-xs">{betDetails.ticketId}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-medium">
                <span>Total Amount:</span>
                <span>${betDetails.amount}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                📱 Venmo Payment Instructions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Send payment to:</Label>
                <div className="flex items-center gap-2">
                  <code className="bg-background px-2 py-1 rounded text-sm flex-1">{venmoUsername}</code>
                  <Button size="sm" variant="outline" onClick={handleCopyVenmo} className="h-8 w-8 p-0 bg-transparent">
                    {copied ? "✓" : "📋"}
                  </Button>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Payment note:</Label>
                <code className="bg-background px-2 py-1 rounded text-sm block">
                  Baby Raffle - {betDetails.ticketId}
                </code>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                <p className="text-xs text-yellow-800">
                  <strong>Important:</strong> Your bet will be pending until the admin approves your payment. Make sure
                  to include your ticket ID in the Venmo payment note!
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Transaction ID Input */}
          <div className="space-y-2">
            <Label htmlFor="transactionId">Venmo Transaction ID</Label>
            <Input
              id="transactionId"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="e.g., 1234567890123456789"
            />
            <p className="text-xs text-muted-foreground">Find this in your Venmo app after sending the payment</p>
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
            {isSubmitting ? "Submitting..." : "Submit Payment for Approval"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
