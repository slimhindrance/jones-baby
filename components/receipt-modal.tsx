"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Download, Check, Clock, X } from "lucide-react"
import { generateReceiptData } from "@/lib/payments"

interface ReceiptModalProps {
  isOpen: boolean
  onClose: () => void
  payment: any
}

export default function ReceiptModal({ isOpen, onClose, payment }: ReceiptModalProps) {
  if (!payment) return null

  const receipt = generateReceiptData(payment)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <Check className="h-4 w-4" />
      case "pending":
        return <Clock className="h-4 w-4" />
      case "failed":
        return <X className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "failed":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif">Payment Receipt</DialogTitle>
        </DialogHeader>

        <Card className="print:shadow-none">
          <CardHeader className="text-center pb-4">
            <CardTitle className="font-serif text-lg">Baby Raffle Receipt</CardTitle>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Receipt #{receipt.receiptId}</p>
              <p className="text-sm text-muted-foreground">{receipt.date}</p>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Status */}
            <div className="flex justify-center">
              <Badge variant="outline" className={`${getStatusColor(receipt.status)} flex items-center gap-1`}>
                {getStatusIcon(receipt.status)}
                {receipt.status.charAt(0).toUpperCase() + receipt.status.slice(1)}
              </Badge>
            </div>

            <Separator />

            {/* Bet Details */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Bet Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Raffle:</span>
                  <span>{receipt.betDetails.couple}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Category:</span>
                  <span>{receipt.betDetails.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Your Bet:</span>
                  <span className="font-medium">
                    {typeof receipt.betDetails.value === "string"
                      ? receipt.betDetails.value
                      : JSON.stringify(receipt.betDetails.value)}
                  </span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Payment Details */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Payment Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="font-medium">${receipt.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Method:</span>
                  <span className="capitalize">{receipt.paymentMethod}</span>
                </div>
                {receipt.transactionId && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transaction ID:</span>
                    <span className="font-mono text-xs">{receipt.transactionId}</span>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            <div className="text-center text-xs text-muted-foreground">
              <p>Thank you for participating in the Baby Raffle!</p>
              <p>Good luck with your bet!</p>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint} className="flex-1 bg-transparent">
            <Download className="h-4 w-4 mr-2" />
            Print Receipt
          </Button>
          <Button onClick={onClose} className="flex-1">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
