"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Baby, ArrowLeft, User } from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import {
  getActiveCouples,
  getBetCategories,
  createUser,
  createTicket,
  createBet,
  createReceipt,
  getUserTickets,
  getFundraisingProgress,
} from "@/lib/database"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import PaymentModal from "@/components/payment-modal"
import RulesModal from "@/components/rules-modal"
import ReceiptModal from "@/components/receipt-modal"

// ... existing interfaces ...

interface Couple {
  id: string
  name: string
  description?: string
  due_date: string
  is_active: boolean
  created_at: string
  venmo_handle?: string
  fundraising_goal?: number
}

interface BetCategory {
  id: string
  category_name: string
  category_type: string
  options?: any
  min_value?: number
  max_value?: number
  base_payout: number
  popularity_score: number
  bet_amount?: number
  payout_multiplier?: number
  name: string
  description?: string
}

interface UserBet {
  id: string
  category: BetCategory
  bet_value: any
  amount: number
  ticket_id: string
}

interface Payment {
  id: string
  bet?: UserBet
  amount: number
  created_at: string
  status: "completed" | "pending" | "failed"
  transaction_id?: string
}

// ... existing interfaces ...

export default function BettingInterface() {
  const [selectedCouple, setSelectedCouple] = useState<Couple | null>(null)
  const [betCategories, setBetCategories] = useState<BetCategory[]>([])
  const [userBets, setUserBets] = useState<UserBet[]>([])
  const [userPayments, setUserPayments] = useState<Payment[]>([])
  const [totalPot, setTotalPot] = useState<number>(0)
  const [totalParticipants, setTotalParticipants] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isPlacingBet, setIsPlacingBet] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const [showContactForm, setShowContactForm] = useState(true)
  const [hasSubmittedContact, setHasSubmittedContact] = useState(false)
  const [contactInfo, setContactInfo] = useState({
    name: "",
    email: "",
    phone: "",
    ticketId: "",
  })
  const [paymentModal, setPaymentModal] = useState({ isOpen: false, betDetails: null })
  const [receiptModal, setReceiptModal] = useState({ isOpen: false, payment: null })
  const [winnerInfo, setWinnerInfo] = useState<any>(null)

  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    try {
      setIsLoading(true)

      // Load active couples
      const couples = await getActiveCouples()
      if (couples.length > 0) {
        const couple = couples[0] // Use first active couple
        setSelectedCouple(couple)

        // Load bet categories for this couple
        const categories = await getBetCategories(couple.id)
        setBetCategories(categories)

        // Load fundraising progress
        const progress = await getFundraisingProgress(couple.id)
        setTotalPot(progress.total_raised)
        setTotalParticipants(progress.participant_count)
      }
    } catch (error) {
      console.error("Error loading initial data:", error)
      toast({
        title: "Error Loading Data",
        description: "Please refresh the page to try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const loadUserTickets = async (email: string) => {
    try {
      if (!selectedCouple) return

      const tickets = await getUserTickets(email, selectedCouple.id)
      const bets: UserBet[] = []
      const payments: Payment[] = []

      tickets.forEach((ticket) => {
        ticket.bets?.forEach((bet) => {
          const category = betCategories.find((cat) => cat.id === bet.category_id)
          if (category) {
            bets.push({
              id: bet.id,
              category,
              bet_value: bet.bet_value,
              amount: bet.bet_amount,
              ticket_id: ticket.id,
            })
          }
        })

        if (ticket.payment_status === "confirmed") {
          payments.push({
            id: ticket.id,
            amount: ticket.total_amount,
            created_at: ticket.created_at,
            status: "completed",
            transaction_id: ticket.venmo_transaction_id,
          })
        }
      })

      setUserBets(bets)
      setUserPayments(payments)
    } catch (error) {
      console.error("Error loading user tickets:", error)
    }
  }

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactInfo.name || !contactInfo.email) {
      toast({
        title: "Contact Information Required",
        description: "Please fill in your contact information first",
        variant: "destructive",
      })
      return
    }

    setHasSubmittedContact(true)
    loadUserTickets(contactInfo.email)
  }

  const getWinnerInfo = (categoryId: string) => {
    // This would be populated by your FastAPI backend when results are available
    const mockResults: Record<string, any> = {
      "3": { result: "Girl", winner_count: 12, total_pot: 180 },
      "1": { result: "7.2", winner_count: 1, total_pot: 340 },
    }
    return mockResults[categoryId]
  }

  const handlePlaceBet = async (categoryId: string, betValue: any, amount: number) => {
    if (!contactInfo.name || !contactInfo.email) {
      toast({
        title: "Contact Information Required",
        description: "Please fill in your contact information first",
        variant: "destructive",
      })
      return
    }

    setIsPlacingBet(true)
    try {
      const user = await createUser({
        display_name: contactInfo.name,
        email: contactInfo.email,
        phone: contactInfo.phone,
      })

      // Create ticket with correct field names
      const ticket = await createTicket({
        contact_name: contactInfo.name, // Using contact fields instead of user_id
        contact_email: contactInfo.email,
        contact_phone: contactInfo.phone,
        couple_id: selectedCouple.id,
        total_amount: amount,
        total_bets: 1,
      })

      // Create bet with correct field names
      const bet = await createBet({
        couple_id: selectedCouple.id,
        category_id: categoryId,
        bet_value: betValue,
        amount: amount,
        ticket_id: ticket.ticket_id, // Using ticket_id from response
        contact_name: contactInfo.name,
        contact_email: contactInfo.email,
        contact_phone: contactInfo.phone,
      })

      // Update local state
      const category = betCategories.find((cat) => cat.id === categoryId)!
      const newBet: UserBet = {
        id: bet.id,
        category,
        bet_value: betValue,
        amount: amount,
        ticket_id: ticket.ticket_id,
      }

      setUserBets((prev) => [...prev, newBet])
      setPaymentModal({
        isOpen: true,
        betDetails: {
          ...newBet,
          ticketId: ticket.ticket_id,
        },
      })

      // Refresh fundraising progress
      const progress = await getFundraisingProgress(selectedCouple.id)
      setTotalPot(progress.total_raised)
      setTotalParticipants(progress.participant_count)
    } catch (error) {
      console.error("Error placing bet:", error)
      toast({
        title: "Error Placing Bet",
        description: error instanceof Error ? error.message : "Failed to place bet",
        variant: "destructive",
      })
    } finally {
      setIsPlacingBet(false)
    }
  }

  const getUserBetForCategory = (categoryId: string) => {
    return userBets.find((bet) => bet.category.id === categoryId)
  }

  const handlePaymentSubmit = async (transactionId: string) => {
    // Create receipt record
    try {
      if (paymentModal.betDetails?.ticket_id) {
        await createReceipt({
          ticket_id: paymentModal.betDetails.ticket_id,
          amount: paymentModal.betDetails.amount,
          payment_method: "venmo",
          transaction_details: { venmo_transaction_id: transactionId },
        })

        const newPayment: Payment = {
          id: `payment_${Date.now()}`,
          bet: paymentModal.betDetails,
          amount: paymentModal.betDetails.amount,
          created_at: new Date().toISOString(),
          status: "completed",
          transaction_id: transactionId,
        }
        setUserPayments((prev) => [...prev, newPayment])
      }
    } catch (error) {
      console.error("Error creating receipt:", error)
    }
  }

  const BetCard = ({
    category,
    userBet,
    onPlaceBet,
    isPlacingBet,
  }: {
    category: BetCategory
    userBet?: UserBet
    onPlaceBet: (categoryId: string, betValue: any, amount: number) => void
    isPlacingBet: boolean
  }) => {
    const [betValue, setBetValue] = useState<any>("")
    const betAmount = category.bet_amount || 10
    const potentialWinnings = betAmount * (category.payout_multiplier || category.base_payout || 1)

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      if (!betValue) {
        toast({
          title: "Missing Bet Value",
          description: "Please enter your bet value",
          variant: "destructive",
        })
        return
      }
      onPlaceBet(category.id, betValue, betAmount) // Use fixed bet amount
    }

    const getDifficultyColor = (type: string) => {
      switch (type) {
        case "easy":
          return "border-green-200 bg-green-50"
        case "medium":
          return "border-yellow-200 bg-yellow-50"
        case "longshot":
          return "border-red-200 bg-red-50"
        default:
          return "border-gray-200 bg-gray-50"
      }
    }

    const getDifficultyLabel = (type: string) => {
      switch (type) {
        case "easy":
          return "EASY BET"
        case "medium":
          return "MEDIUM BET"
        case "longshot":
          return "LONGSHOT BET"
        default:
          return "BET"
      }
    }

    if (userBet) {
      const isWinner = winnerInfo && winnerInfo.result === userBet.bet_value
      return (
        <Card className={`border-2 ${isWinner ? "border-yellow-400 bg-yellow-50" : "border-green-200 bg-green-50"}`}>
          <CardHeader>
            <CardTitle className="font-serif text-lg flex items-center gap-2">
              {category.name}
              {isWinner && <span className="text-yellow-600">🏆 WINNER!</span>}
            </CardTitle>
            <div className="text-sm text-muted-foreground">
              Your bet: <span className="font-medium">{userBet.bet_value}</span> • Amount:{" "}
              <span className="font-medium">${userBet.amount}</span> •
              {isWinner ? (
                <span className="text-green-600 font-medium">
                  Won: ${(userBet.amount * (category.payout_multiplier || category.base_payout || 1)).toFixed(2)}
                </span>
              ) : (
                <span>
                  Potential: ${(userBet.amount * (category.payout_multiplier || category.base_payout || 1)).toFixed(2)}
                </span>
              )}
            </div>
          </CardHeader>
        </Card>
      )
    }

    return (
      <Card className={`border-2 ${getDifficultyColor(category.category_type)}`}>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="font-serif text-lg">{category.name}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  {getDifficultyLabel(category.category_type)}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  ${betAmount} bet • {category.payout_multiplier || category.base_payout || 1}x payout
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-green-600">${potentialWinnings.toFixed(2)}</div>
              <div className="text-xs text-muted-foreground">potential win</div>
            </div>
          </div>
          {category.description && <p className="text-sm text-muted-foreground mt-2">{category.description}</p>}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {typeof category.options === "string" && category.options === "text" ? (
              <Input
                type="text"
                placeholder="Enter your guess..."
                value={betValue}
                onChange={(e) => setBetValue(e.target.value)}
                required
              />
            ) : typeof category.options === "string" && category.options.startsWith("range:") ? (
              <div>
                <Input
                  type="number"
                  step="0.125"
                  placeholder="Enter weight in lbs (e.g., 7.5)"
                  value={betValue}
                  onChange={(e) => setBetValue(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">Must be within 2 oz of actual weight to win</p>
              </div>
            ) : (
              <Select value={betValue} onValueChange={setBetValue} required>
                <SelectTrigger>
                  <SelectValue placeholder="Choose your bet..." />
                </SelectTrigger>
                <SelectContent>
                  {Array.isArray(category.options)
                    ? category.options.map((option: string) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))
                    : null}
                </SelectContent>
              </Select>
            )}

            <Button type="submit" className="w-full" disabled={isPlacingBet}>
              {isPlacingBet ? "Placing Bet..." : `Place ${betAmount} Bet`}
            </Button>
          </form>
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Baby className="h-8 w-8 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading raffles...</p>
        </div>
      </div>
    )
  }

  if (!selectedCouple) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Baby className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No active raffles found.</p>
        </div>
      </div>
    )
  }

  if (showContactForm || !hasSubmittedContact) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div className="bg-primary/10 p-2 rounded-full">
                <Baby className="h-6 w-6 text-primary" />
              </div>
              <h1 className="text-xl font-serif font-bold text-foreground">Baby Raffle - Get Started</h1>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto">
            <Card>
              <CardHeader className="text-center">
                <div className="bg-primary/10 p-3 rounded-full w-fit mx-auto mb-4">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="font-serif text-2xl">Enter Your Information</CardTitle>
                <CardDescription>
                  We need your contact details to track your bets and send you updates. No account required!
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={contactInfo.name}
                      onChange={(e) => setContactInfo({ ...contactInfo, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={contactInfo.email}
                      onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      value={contactInfo.phone}
                      onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Continue to Betting
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <Card className="border-2 border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="font-serif text-2xl text-center">🍼 Baby Raffle Rules 🍼</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold text-lg mb-2 text-green-700">🟢 EASY BETS ($10)</h3>
              <p className="text-sm text-muted-foreground mb-2">Higher chance to win, lower payout</p>
              <div className="text-sm">
                <div className="font-medium">Payout: 1.8x - 2.2x</div>
                <div className="text-muted-foreground">Win $18-22 on $10 bet</div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2 text-yellow-700">🟡 MEDIUM BETS ($15)</h3>
              <p className="text-sm text-muted-foreground mb-2">Moderate risk, good rewards</p>
              <div className="text-sm">
                <div className="font-medium">Payout: 4.5x - 8.0x</div>
                <div className="text-muted-foreground">Win $67-120 on $15 bet</div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2 text-red-700">🔴 LONGSHOT BETS ($20-30)</h3>
              <p className="text-sm text-muted-foreground mb-2">High risk, huge rewards!</p>
              <div className="text-sm">
                <div className="font-medium">Payout: 7x - 25x</div>
                <div className="text-muted-foreground">Win $140-750!</div>
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold text-lg mb-2">📋 How It Works</h3>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Each bet category has a fixed amount and payout multiplier</li>
              <li>• Higher risk bets offer much better payouts to encourage participation</li>
              <li>• Pay via Venmo after placing your bet - you'll get payment instructions</li>
              <li>• Winners are determined when the baby is born and details are confirmed</li>
              <li>• All proceeds go to support the expecting couple</li>
              <li>• You can place multiple bets across different categories</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <PaymentModal
        isOpen={paymentModal.isOpen}
        onClose={() => setPaymentModal({ isOpen: false, betDetails: null })}
        betDetails={paymentModal.betDetails}
        onPaymentSubmit={handlePaymentSubmit}
      />

      <RulesModal isOpen={showRules} onClose={() => setShowRules(false)} />

      <ReceiptModal
        isOpen={receiptModal.isOpen}
        onClose={() => setReceiptModal({ isOpen: false, payment: null })}
        payment={receiptModal.payment}
        selectedCouple={selectedCouple}
        contactInfo={contactInfo}
      />
    </div>
  )
}
