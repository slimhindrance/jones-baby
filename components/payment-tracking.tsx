"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CheckCircle, XCircle, Clock, DollarSign, Receipt, Search, Filter, Download, CreditCard } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface PaymentTrackingProps {
  coupleId: string
}

interface PaymentWithDetails {
  id: string
  bet_id: string
  amount: number
  payment_method: string
  transaction_id?: string
  status: "pending" | "confirmed" | "failed"
  created_at: string
  bet: {
    id: string
    ticket_id: string
    bet_value: any
    category: {
      name: string
      description: string
    }
    user_profile: {
      full_name: string
      email: string
      phone: string
    }
  }
}

export function PaymentTracking({ coupleId }: PaymentTrackingProps) {
  const [payments, setPayments] = useState<PaymentWithDetails[]>([])
  const [filteredPayments, setFilteredPayments] = useState<PaymentWithDetails[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selectedPayment, setSelectedPayment] = useState<PaymentWithDetails | null>(null)
  const [showReceiptModal, setShowReceiptModal] = useState(false)

  useEffect(() => {
    loadPayments()
  }, [coupleId])

  useEffect(() => {
    filterPayments()
  }, [payments, searchTerm, statusFilter])

  const loadPayments = async () => {
    setIsLoading(true)
    try {
      // This would be replaced with actual database call
      // const paymentsData = await getPaymentsForCouple(coupleId)

      // Mock data for now
      const mockPayments: PaymentWithDetails[] = [
        {
          id: "pay_1",
          bet_id: "bet_1",
          amount: 15,
          payment_method: "venmo",
          transaction_id: "venmo_12345",
          status: "pending",
          created_at: new Date().toISOString(),
          bet: {
            id: "bet_1",
            ticket_id: "TICKET-ABC123",
            bet_value: "Girl",
            category: {
              name: "Gender",
              description: "Boy or Girl?",
            },
            user_profile: {
              full_name: "John Smith",
              email: "john@example.com",
              phone: "(555) 123-4567",
            },
          },
        },
        {
          id: "pay_2",
          bet_id: "bet_2",
          amount: 25,
          payment_method: "venmo",
          transaction_id: "venmo_67890",
          status: "confirmed",
          created_at: new Date(Date.now() - 86400000).toISOString(),
          bet: {
            id: "bet_2",
            ticket_id: "TICKET-XYZ789",
            bet_value: "7.2",
            category: {
              name: "Birth Weight",
              description: "Guess the baby's birth weight",
            },
            user_profile: {
              full_name: "Sarah Johnson",
              email: "sarah@example.com",
              phone: "(555) 987-6543",
            },
          },
        },
      ]

      setPayments(mockPayments)
    } catch (error) {
      console.error("Error loading payments:", error)
      toast({
        title: "Error Loading Payments",
        description: "Failed to load payment data. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const filterPayments = () => {
    let filtered = payments

    if (searchTerm) {
      filtered = filtered.filter(
        (payment) =>
          payment.bet.user_profile.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.bet.ticket_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.transaction_id?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((payment) => payment.status === statusFilter)
    }

    setFilteredPayments(filtered)
  }

  const confirmPayment = async (paymentId: string) => {
    try {
      // This would be replaced with actual database call
      // await updatePaymentStatus(paymentId, "confirmed")

      setPayments(
        payments.map((payment) => (payment.id === paymentId ? { ...payment, status: "confirmed" as const } : payment)),
      )

      toast({
        title: "Payment Confirmed",
        description: "Payment has been successfully confirmed.",
      })
    } catch (error) {
      console.error("Error confirming payment:", error)
      toast({
        title: "Error Confirming Payment",
        description: "Failed to confirm payment. Please try again.",
        variant: "destructive",
      })
    }
  }

  const rejectPayment = async (paymentId: string) => {
    try {
      // This would be replaced with actual database call
      // await updatePaymentStatus(paymentId, "failed")

      setPayments(
        payments.map((payment) => (payment.id === paymentId ? { ...payment, status: "failed" as const } : payment)),
      )

      toast({
        title: "Payment Rejected",
        description: "Payment has been marked as failed.",
      })
    } catch (error) {
      console.error("Error rejecting payment:", error)
      toast({
        title: "Error Rejecting Payment",
        description: "Failed to reject payment. Please try again.",
        variant: "destructive",
      })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Confirmed
          </Badge>
        )
      case "failed":
        return (
          <Badge className="bg-red-100 text-red-800">
            <XCircle className="h-3 w-3 mr-1" />
            Failed
          </Badge>
        )
      default:
        return (
          <Badge className="bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        )
    }
  }

  const generateReceipt = (payment: PaymentWithDetails) => {
    return {
      receiptNumber: `RCP-${payment.id.slice(-8).toUpperCase()}`,
      date: new Date(payment.created_at).toLocaleDateString(),
      time: new Date(payment.created_at).toLocaleTimeString(),
      customerName: payment.bet.user_profile.full_name,
      customerEmail: payment.bet.user_profile.email,
      ticketId: payment.bet.ticket_id,
      category: payment.bet.category.name,
      betValue: payment.bet.bet_value,
      amount: payment.amount,
      paymentMethod: payment.payment_method.toUpperCase(),
      transactionId: payment.transaction_id,
      status: payment.status,
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <DollarSign className="h-8 w-8 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading payments...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Payments</p>
                <p className="text-2xl font-bold">{payments.length}</p>
              </div>
              <CreditCard className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {payments.filter((p) => p.status === "pending").length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Confirmed</p>
                <p className="text-2xl font-bold text-green-600">
                  {payments.filter((p) => p.status === "confirmed").length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold text-primary">
                  ${payments.filter((p) => p.status === "confirmed").reduce((sum, p) => sum + p.amount, 0)}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Payment Management
          </CardTitle>
          <CardDescription>Review and manage all payment submissions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by name, ticket ID, or transaction ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="status">Status Filter</Label>
              <select
                id="status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payments List */}
      <div className="space-y-4">
        {filteredPayments.length > 0 ? (
          filteredPayments.map((payment) => (
            <Card key={payment.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{payment.bet.user_profile.full_name}</h3>
                      {getStatusBadge(payment.status)}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Ticket ID:</span>
                        <p className="font-mono">{payment.bet.ticket_id}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Category:</span>
                        <p>{payment.bet.category.name}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Bet Value:</span>
                        <p>{payment.bet.bet_value}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Amount:</span>
                        <p className="font-semibold">${payment.amount}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Email:</span>
                        <p>{payment.bet.user_profile.email}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Phone:</span>
                        <p>{payment.bet.user_profile.phone}</p>
                      </div>
                      {payment.transaction_id && (
                        <div>
                          <span className="text-muted-foreground">Transaction ID:</span>
                          <p className="font-mono text-xs">{payment.transaction_id}</p>
                        </div>
                      )}
                    </div>

                    <div className="text-xs text-muted-foreground">
                      Submitted: {new Date(payment.created_at).toLocaleString()}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {payment.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => confirmPayment(payment.id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Confirm
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => rejectPayment(payment.id)}>
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      </>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedPayment(payment)
                        setShowReceiptModal(true)
                      }}
                    >
                      <Receipt className="h-4 w-4 mr-2" />
                      Receipt
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="pt-6 text-center">
              <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">No Payments Found</h3>
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== "all"
                  ? "No payments match your current filters."
                  : "No payments have been submitted yet."}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Receipt Modal */}
      {showReceiptModal && selectedPayment && (
        <ReceiptModal
          payment={selectedPayment}
          receipt={generateReceipt(selectedPayment)}
          onClose={() => {
            setShowReceiptModal(false)
            setSelectedPayment(null)
          }}
        />
      )}
    </div>
  )
}

interface ReceiptModalProps {
  payment: PaymentWithDetails
  receipt: any
  onClose: () => void
}

function ReceiptModal({ payment, receipt, onClose }: ReceiptModalProps) {
  const downloadReceipt = () => {
    const receiptContent = `
BABY RAFFLE RECEIPT
==================

Receipt #: ${receipt.receiptNumber}
Date: ${receipt.date} ${receipt.time}

Customer Information:
Name: ${receipt.customerName}
Email: ${receipt.customerEmail}

Bet Details:
Ticket ID: ${receipt.ticketId}
Category: ${receipt.category}
Bet Value: ${receipt.betValue}
Amount: $${receipt.amount}

Payment Information:
Method: ${receipt.paymentMethod}
Transaction ID: ${receipt.transactionId || "N/A"}
Status: ${receipt.status.toUpperCase()}

Thank you for participating in our baby raffle!
    `.trim()

    const blob = new Blob([receiptContent], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `receipt-${receipt.receiptNumber}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Payment Receipt
          </CardTitle>
          <CardDescription>Receipt #{receipt.receiptNumber}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg space-y-3">
            <div className="text-center border-b pb-3">
              <h3 className="font-bold text-lg">BABY RAFFLE RECEIPT</h3>
              <p className="text-sm text-muted-foreground">Receipt #{receipt.receiptNumber}</p>
              <p className="text-sm text-muted-foreground">
                {receipt.date} {receipt.time}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Customer Information</h4>
              <div className="text-sm space-y-1">
                <p>
                  <span className="font-medium">Name:</span> {receipt.customerName}
                </p>
                <p>
                  <span className="font-medium">Email:</span> {receipt.customerEmail}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Bet Details</h4>
              <div className="text-sm space-y-1">
                <p>
                  <span className="font-medium">Ticket ID:</span> {receipt.ticketId}
                </p>
                <p>
                  <span className="font-medium">Category:</span> {receipt.category}
                </p>
                <p>
                  <span className="font-medium">Bet Value:</span> {receipt.betValue}
                </p>
                <p>
                  <span className="font-medium">Amount:</span> ${receipt.amount}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Payment Information</h4>
              <div className="text-sm space-y-1">
                <p>
                  <span className="font-medium">Method:</span> {receipt.paymentMethod}
                </p>
                {receipt.transactionId && (
                  <p>
                    <span className="font-medium">Transaction ID:</span> {receipt.transactionId}
                  </p>
                )}
                <p>
                  <span className="font-medium">Status:</span> {getStatusBadge(receipt.status)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={onClose} variant="outline" className="flex-1 bg-transparent">
              Close
            </Button>
            <Button onClick={downloadReceipt} className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function getStatusBadge(status: string) {
  switch (status) {
    case "confirmed":
      return <Badge className="bg-green-100 text-green-800">Confirmed</Badge>
    case "failed":
      return <Badge className="bg-red-100 text-red-800">Failed</Badge>
    default:
      return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
  }
}
