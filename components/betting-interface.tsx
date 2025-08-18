"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Baby,
  ArrowLeft,
  Trophy,
  Receipt,
  CreditCard,
  User,
  Crown,
  DollarSign,
  Star,
  Gift,
  Download,
  Printer,
  X,
  Calendar,
  Clock,
  MapPin,
} from "lucide-react"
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

  // ... existing state ...

  // ... existing contact info state ...

  // ... existing useEffect and handlers ...

  const getWinnerInfo = (categoryId: string) => {
    // This would be populated by your FastAPI backend when results are available
    const mockResults: Record<string, any> = {
      "3": { result: "Girl", winner_count: 12, total_pot: 180 },
      "1": { result: "7.2", winner_count: 1, total_pot: 340 },
    }
    return mockResults[categoryId]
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
    const [customAmount, setCustomAmount] = useState<number>(10) // Default $10 bet
    const winnerInfo = getWinnerInfo(category.id)
    const potentialWinnings = customAmount * category.base_payout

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
      onPlaceBet(category.id, betValue, customAmount)
    }

    if (userBet) {
      const isWinner = winnerInfo && winnerInfo.result === userBet.bet_value
      return (
        <Card className={`border-2 ${isWinner ? "border-yellow-400 bg-yellow-50" : "border-green-200 bg-green-50"}`}>
          <CardHeader>
            <CardTitle className="font-serif text-lg flex items-center gap-2">
              {isWinner ? <Crown className="h-5 w-5 text-yellow-600" /> : <Trophy className="h-5 w-5 text-green-600" />}
              {category.category_name}
              {isWinner && <Badge className="bg-yellow-100 text-yellow-800">WINNER!</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Your Bet:</span>
                <span className="font-medium">{userBet.bet_value}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Amount:</span>
                <span className="font-medium">${userBet.amount}</span>
              </div>
              {isWinner && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Winnings:</span>
                  <span className="font-bold text-yellow-600">
                    ${(winnerInfo.total_pot / winnerInfo.winner_count).toFixed(2)}
                  </span>
                </div>
              )}
              {winnerInfo && !isWinner && (
                <div className="text-sm text-muted-foreground">Result: {winnerInfo.result}</div>
              )}
              <Badge className={isWinner ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"}>
                {isWinner ? "Winner!" : "Bet Placed"}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )
    }

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <CardTitle className="font-serif text-lg flex items-center justify-between">
            <span>{category.category_name}</span>
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-muted-foreground">{category.popularity_score}%</span>
            </div>
          </CardTitle>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Min: $10</span>
            <span className="text-green-600 font-medium">{category.base_payout}x payout</span>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {category.category_type === "multiple_choice" && category.options && (
              <div className="space-y-2">
                <Label>Choose your option:</Label>
                <div className="grid grid-cols-2 gap-2">
                  {(() => {
                    try {
                      return Array.isArray(category.options)
                        ? category.options
                        : typeof category.options === "string"
                          ? JSON.parse(category.options)
                          : []
                    } catch (error) {
                      console.error("Error parsing category options:", error)
                      return []
                    }
                  })().map((option: string) => (
                    <Button
                      key={option}
                      type="button"
                      variant={betValue === option ? "default" : "outline"}
                      onClick={() => setBetValue(option)}
                      className="text-sm"
                    >
                      {option}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {category.category_type === "range" && (
              <div className="space-y-2">
                <Label htmlFor={`bet-${category.id}`}>
                  Your guess ({category.min_value} - {category.max_value}):
                </Label>
                <Input
                  id={`bet-${category.id}`}
                  type="number"
                  min={category.min_value}
                  max={category.max_value}
                  step="0.1"
                  value={betValue}
                  onChange={(e) => setBetValue(e.target.value)}
                  placeholder="Enter value"
                />
              </div>
            )}

            {category.category_type === "exact" && (
              <div className="space-y-2">
                <Label htmlFor={`bet-${category.id}`}>
                  Your guess ({category.min_value} - {category.max_value}):
                </Label>
                <Input
                  id={`bet-${category.id}`}
                  type="number"
                  min={category.min_value}
                  max={category.max_value}
                  value={betValue}
                  onChange={(e) => setBetValue(e.target.value)}
                  placeholder="Enter number"
                />
              </div>
            )}

            {category.category_type === "date" && (
              <div className="space-y-2">
                <Label htmlFor={`bet-${category.id}`}>Pick a date:</Label>
                <Input
                  id={`bet-${category.id}`}
                  type="date"
                  value={betValue}
                  onChange={(e) => setBetValue(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor={`amount-${category.id}`}>Bet Amount:</Label>
              <Input
                id={`amount-${category.id}`}
                type="number"
                min={10}
                value={customAmount}
                onChange={(e) => setCustomAmount(Number(e.target.value))}
              />
              <div className="text-sm text-green-600">Potential winnings: ${potentialWinnings.toFixed(2)}</div>
            </div>

            <Button type="submit" className="w-full" disabled={isPlacingBet}>
              {isPlacingBet ? "Placing Bet..." : `Place Bet - $${customAmount}`}
            </Button>
          </form>
        </CardContent>
      </Card>
    )
  }

  const PaymentModal = ({ isOpen, onClose, betDetails, onPaymentSubmit }: any) => {
    if (!isOpen || !betDetails) return null

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Complete Your Payment
            </CardTitle>
            <CardDescription>Send payment via Venmo to secure your bet</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border">
              <p className="font-medium text-lg">Send ${betDetails.amount} via Venmo</p>
              <p className="text-2xl font-bold text-blue-600 my-2">{selectedCouple?.venmo_handle}</p>
              <p className="text-sm text-muted-foreground">
                💝 Include message: "Baby raffle - {contactInfo.ticketId}"
              </p>
            </div>

            <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
              <p className="text-sm font-medium text-yellow-800">⚡ Quick Payment Tips:</p>
              <ul className="text-xs text-yellow-700 mt-1 space-y-1">
                <li>• Copy the Venmo handle above</li>
                <li>• Include your ticket ID in the message</li>
                <li>• Payment confirms your bet automatically</li>
              </ul>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">Bet Category:</span>
                <span>{betDetails.category?.category_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Your Choice:</span>
                <span>{betDetails.bet_value}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Amount:</span>
                <span className="font-bold">${betDetails.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Ticket ID:</span>
                <span className="font-mono text-xs">{contactInfo.ticketId}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={onClose} variant="outline" className="flex-1 bg-transparent">
                I'll Pay Later
              </Button>
              <Button
                onClick={() => {
                  onPaymentSubmit(`payment_${Date.now()}`)
                  onClose()
                  toast({
                    title: "Payment Recorded!",
                    description: "Your bet is now active. Good luck! 🍀",
                  })
                }}
                className="flex-1"
              >
                Mark as Paid
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const RulesModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    if (!isOpen) return null

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5" />
              Baby Raffle Rules & Payouts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold text-lg mb-2">🎯 How It Works</h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Place bets on various baby attributes</li>
                <li>• Multiple people can win the same category</li>
                <li>• Winners split the category pot equally</li>
                <li>• All proceeds go to {selectedCouple?.name}</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">💰 Payout Structure</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="font-medium">High Odds (Easy)</div>
                <div className="text-muted-foreground">1.8x - 2.8x payout</div>
                <div className="font-medium">Medium Odds</div>
                <div className="text-muted-foreground">3.0x - 4.5x payout</div>
                <div className="font-medium">Long Shots</div>
                <div className="text-muted-foreground">5.0x - 11x payout</div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">🏆 Winning Conditions</h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>
                  • <strong>Exact matches:</strong> Date, time, weight, length must be exact
                </li>
                <li>
                  • <strong>Time bets:</strong> Within 30 minutes counts as a win
                </li>
                <li>
                  • <strong>Weight bets:</strong> Within 0.1 lbs counts as a win
                </li>
                <li>
                  • <strong>Multiple choice:</strong> Exact match required
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">📋 Important Notes</h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Results determined by official birth certificate</li>
                <li>• Payouts processed within 48 hours of birth</li>
                <li>• Minimum bet is $10, no maximum</li>
                <li>• All bets final once payment is confirmed</li>
                <li>• Questions? Contact the couple directly</li>
              </ul>
            </div>

            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h4 className="font-semibold text-green-800 mb-2">🎉 Fundraising Goal</h4>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-green-200 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min((totalPot / (selectedCouple?.fundraising_goal || 2500)) * 100, 100)}%`,
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-green-700">
                  ${totalPot} / ${selectedCouple?.fundraising_goal}
                </span>
              </div>
              <p className="text-sm text-green-700 mt-2">
                Help {selectedCouple?.name} reach their goal! Every bet counts! 💝
              </p>
            </div>

            <Button onClick={onClose} className="w-full">
              Got It - Let's Play!
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (!selectedCouple) return

      const user = await createUser({
        display_name: contactInfo.name,
        email: contactInfo.email,
        phone: contactInfo.phone,
      })

      // Generate ticket ID for this session
      const ticketId = `T${Date.now().toString().slice(-6)}`
      setContactInfo((prev) => ({ ...prev, ticketId }))

      // Load any existing tickets for this user
      await loadUserTickets(contactInfo.email)

      setHasSubmittedContact(true)
      setShowContactForm(false)

      toast({
        title: "Contact Information Submitted",
        description: `Your ticket ID is ${ticketId}. You can now place your bets!`,
      })
    } catch (error) {
      console.error("Error submitting contact info:", error)
      toast({
        title: "Error",
        description: "Failed to submit contact information. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handlePlaceBet = async (categoryId: string, betValue: any, amount: number) => {
    if (!selectedCouple || !contactInfo.email) return

    try {
      setIsPlacingBet(true)

      const user = await createUser({
        display_name: contactInfo.name,
        email: contactInfo.email,
        phone: contactInfo.phone,
      })

      // Create ticket
      const ticket = await createTicket({
        user_id: user.id,
        couple_id: selectedCouple.id,
        total_amount: amount,
        ticket_number: contactInfo.ticketId || `T${Date.now().toString().slice(-6)}`,
      })

      // Create bet
      const bet = await createBet({
        ticket_id: ticket.id,
        category_id: categoryId,
        bet_value: betValue.toString(),
        bet_amount: amount,
        payout_multiplier: betCategories.find((cat) => cat.id === categoryId)?.base_payout || 1.0,
      })

      // Update local state
      const category = betCategories.find((cat) => cat.id === categoryId)!
      const newBet: UserBet = {
        id: bet.id,
        category,
        bet_value: betValue,
        amount: amount,
        ticket_id: ticket.id,
      }

      setUserBets((prev) => [...prev, newBet])
      setPaymentModal({
        isOpen: true,
        betDetails: {
          ...newBet,
          ticketId: ticket.ticket_number,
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
        description: "Failed to place bet. Please try again.",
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

  // ... existing loading and contact form logic ...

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
    // ... existing contact form JSX ...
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
            <h1 className="text-xl font-serif font-bold text-foreground">{selectedCouple.name} - Baby Raffle</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => setShowRules(true)}>
              Rules & Payouts
            </Button>
            {contactInfo.ticketId && (
              <div className="text-sm">
                <span className="text-muted-foreground">Ticket: </span>
                <span className="font-mono font-medium">{contactInfo.ticketId}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-serif font-bold text-foreground mb-2">{selectedCouple.name}</h2>
            {selectedCouple.description && (
              <p className="text-lg text-muted-foreground mb-4">{selectedCouple.description}</p>
            )}

            <div className="flex justify-center gap-8 text-center mb-6">
              <div>
                <div className="text-2xl font-bold text-primary">${totalPot}</div>
                <div className="text-sm text-muted-foreground">Total Raised</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">{totalParticipants}</div>
                <div className="text-sm text-muted-foreground">Participants</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">{userBets.length}</div>
                <div className="text-sm text-muted-foreground">Your Bets</div>
              </div>
            </div>

            {/* Fundraising Progress Bar */}
            <div className="max-w-md mx-auto">
              <div className="flex items-center gap-2 mb-2">
                <Gift className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Fundraising Progress</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-green-400 to-green-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((totalPot / (selectedCouple.fundraising_goal || 2500)) * 100, 100)}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-green-600">
                  {Math.round((totalPot / (selectedCouple.fundraising_goal || 2500)) * 100)}%
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Goal: ${selectedCouple.fundraising_goal} • Due: {new Date(selectedCouple.due_date).toLocaleDateString()}
              </p>
            </div>
          </div>

          <Tabs defaultValue="place-bets" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="place-bets">Place Bets</TabsTrigger>
              <TabsTrigger value="my-bets">My Bets ({userBets.length})</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
            </TabsList>

            <TabsContent value="place-bets" className="space-y-6">
              <div className="text-center">
                <h3 className="text-xl font-serif font-semibold mb-2">Choose Your Bets</h3>
                <p className="text-muted-foreground mb-4">
                  From classic predictions to fun surprises - every bet helps the family! 🍼
                </p>
                <div className="flex justify-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span>Easy (1.8x-2.8x)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <span>Medium (3x-4.5x)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                    <span>Long Shot (5x-11x)</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {betCategories
                  .sort((a, b) => b.popularity_score - a.popularity_score) // Sort by popularity
                  .map((category) => (
                    <BetCard
                      key={category.id}
                      category={category}
                      onPlaceBet={handlePlaceBet}
                      userBet={getUserBetForCategory(category.id)}
                      isPlacingBet={isPlacingBet}
                    />
                  ))}
              </div>
            </TabsContent>

            <TabsContent value="my-bets" className="space-y-6">
              <div className="text-center">
                <h3 className="text-xl font-serif font-semibold mb-2">Your Bets</h3>
                <p className="text-muted-foreground">Track all your placed bets and their status</p>
              </div>

              {userBets.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {userBets.map((bet) => (
                    <BetCard
                      key={bet.id}
                      category={bet.category}
                      onPlaceBet={handlePlaceBet}
                      userBet={bet}
                      isPlacingBet={isPlacingBet}
                    />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif flex items-center gap-2">
                      <Trophy className="h-5 w-5" />
                      No Bets Yet
                    </CardTitle>
                    <CardDescription>
                      You haven't placed any bets yet. Switch to the "Place Bets" tab to get started!
                    </CardDescription>
                  </CardHeader>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="payments" className="space-y-6">
              <div className="text-center">
                <h3 className="text-xl font-serif font-semibold mb-2">Payment History</h3>
                <p className="text-muted-foreground">View your payment history and download receipts</p>
              </div>

              {userPayments.length > 0 ? (
                <div className="space-y-4">
                  {userPayments.map((payment) => (
                    <Card key={payment.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <CreditCard className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">
                                {payment.bet?.category?.category_name || "Unknown Category"}
                              </span>
                              <Badge
                                variant={payment.status === "completed" ? "default" : "secondary"}
                                className={
                                  payment.status === "completed"
                                    ? "bg-green-100 text-green-800"
                                    : payment.status === "pending"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : "bg-red-100 text-red-800"
                                }
                              >
                                {payment.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              ${payment.amount} • {new Date(payment.created_at).toLocaleDateString()}
                            </p>
                            {payment.transaction_id && (
                              <p className="text-xs text-muted-foreground font-mono">ID: {payment.transaction_id}</p>
                            )}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setReceiptModal({ isOpen: true, payment })}
                          >
                            <Receipt className="h-4 w-4 mr-2" />
                            Receipt
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      No Payments Yet
                    </CardTitle>
                    <CardDescription>Your payment history will appear here once you place bets.</CardDescription>
                  </CardHeader>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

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

const ReceiptModal = ({
  isOpen,
  onClose,
  payment,
  selectedCouple,
  contactInfo,
}: { isOpen: boolean; onClose: () => void; payment: any; selectedCouple: any; contactInfo: any }) => {
  if (!isOpen || !payment) return null

  const receiptNumber = `R${Date.now().toString().slice(-8)}`
  const currentDate = new Date().toLocaleDateString()
  const currentTime = new Date().toLocaleTimeString()

  const handleDownload = () => {
    // Create a printable version of the receipt
    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Baby Raffle Receipt - ${receiptNumber}</title>
            <style>
              body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px; }
              .logo { font-size: 24px; font-weight: bold; color: #6366f1; }
              .receipt-info { display: flex; justify-content: space-between; margin-bottom: 20px; }
              .section { margin-bottom: 20px; }
              .section h3 { border-bottom: 1px solid #ccc; padding-bottom: 5px; }
              .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
              .total { font-size: 18px; font-weight: bold; text-align: right; margin-top: 20px; }
              .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ccc; color: #666; }
              @media print { body { margin: 0; } }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="logo">🍼 Baby Raffle Receipt</div>
              <h2>${selectedCouple?.name || "Baby Raffle"}</h2>
            </div>
            
            <div class="receipt-info">
              <div>
                <strong>Receipt #:</strong> ${receiptNumber}<br>
                <strong>Date:</strong> ${currentDate}<br>
                <strong>Time:</strong> ${currentTime}
              </div>
              <div>
                <strong>Ticket ID:</strong> ${contactInfo.ticketId}<br>
                <strong>Status:</strong> ${payment.status.toUpperCase()}
              </div>
            </div>

            <div class="section">
              <h3>Customer Information</h3>
              <div class="details-grid">
                <div><strong>Name:</strong> ${contactInfo.name}</div>
                <div><strong>Email:</strong> ${contactInfo.email}</div>
                <div><strong>Phone:</strong> ${contactInfo.phone}</div>
                <div><strong>Payment Method:</strong> Venmo</div>
              </div>
            </div>

            <div class="section">
              <h3>Bet Details</h3>
              <div class="details-grid">
                <div><strong>Category:</strong> ${payment.bet?.category?.category_name || "N/A"}</div>
                <div><strong>Your Bet:</strong> ${payment.bet?.bet_value || "N/A"}</div>
                <div><strong>Payout Odds:</strong> ${payment.bet?.category?.base_payout || 1}x</div>
                <div><strong>Potential Winnings:</strong> $${((payment.amount || 0) * (payment.bet?.category?.base_payout || 1)).toFixed(2)}</div>
              </div>
            </div>

            <div class="section">
              <h3>Payment Information</h3>
              <div class="details-grid">
                <div><strong>Amount Paid:</strong> $${payment.amount}</div>
                <div><strong>Transaction ID:</strong> ${payment.transaction_id || "Pending"}</div>
                <div><strong>Venmo Handle:</strong> ${selectedCouple?.venmo_handle || "N/A"}</div>
                <div><strong>Payment Date:</strong> ${new Date(payment.created_at).toLocaleDateString()}</div>
              </div>
            </div>

            <div class="total">
              Total Amount: $${payment.amount}
            </div>

            <div class="footer">
              <p>Thank you for participating in our baby raffle!</p>
              <p>All proceeds go directly to ${selectedCouple?.name || "the expecting family"}</p>
              <p>Questions? Contact the couple directly through their provided information.</p>
              <p><small>This receipt serves as proof of your raffle entry. Keep for your records.</small></p>
            </div>
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  const handlePrint = () => {
    handleDownload() // Same functionality for now
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Baby Raffle Receipt
            </CardTitle>
            <CardDescription>Receipt #{receiptNumber}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Receipt Header */}
          <div className="text-center border-b pb-4">
            <div className="text-2xl font-bold text-primary mb-2">🍼 {selectedCouple?.name || "Baby Raffle"}</div>
            <div className="text-sm text-muted-foreground">Official Receipt</div>
          </div>

          {/* Receipt Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Date:</span>
                <span>{currentDate}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Time:</span>
                <span>{currentTime}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div>
                <span className="font-medium">Receipt #:</span>
                <span className="font-mono ml-2">{receiptNumber}</span>
              </div>
              <div>
                <span className="font-medium">Ticket ID:</span>
                <span className="font-mono ml-2">{contactInfo.ticketId}</span>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg border-b pb-2">Customer Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Name:</span>
                <div className="text-muted-foreground">{contactInfo.name}</div>
              </div>
              <div>
                <span className="font-medium">Email:</span>
                <div className="text-muted-foreground">{contactInfo.email}</div>
              </div>
              <div>
                <span className="font-medium">Phone:</span>
                <div className="text-muted-foreground">{contactInfo.phone}</div>
              </div>
              <div>
                <span className="font-medium">Payment Method:</span>
                <div className="text-muted-foreground">Venmo</div>
              </div>
            </div>
          </div>

          {/* Bet Details */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg border-b pb-2">Bet Details</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Category:</span>
                  <div className="text-muted-foreground">{payment.bet?.category?.category_name || "N/A"}</div>
                </div>
                <div>
                  <span className="font-medium">Your Bet:</span>
                  <div className="text-muted-foreground font-mono">{payment.bet?.bet_value || "N/A"}</div>
                </div>
                <div>
                  <span className="font-medium">Payout Odds:</span>
                  <div className="text-green-600 font-medium">{payment.bet?.category?.base_payout || 1}x</div>
                </div>
                <div>
                  <span className="font-medium">Potential Winnings:</span>
                  <div className="text-green-600 font-bold">
                    ${((payment.amount || 0) * (payment.bet?.category?.base_payout || 1)).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg border-b pb-2">Payment Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Amount Paid:</span>
                <div className="text-2xl font-bold text-primary">${payment.amount}</div>
              </div>
              <div>
                <span className="font-medium">Status:</span>
                <Badge
                  className={
                    payment.status === "completed"
                      ? "bg-green-100 text-green-800"
                      : payment.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                  }
                >
                  {payment.status.toUpperCase()}
                </Badge>
              </div>
              <div>
                <span className="font-medium">Transaction ID:</span>
                <div className="text-muted-foreground font-mono text-xs">
                  {payment.transaction_id || "Pending confirmation"}
                </div>
              </div>
              <div>
                <span className="font-medium">Payment Date:</span>
                <div className="text-muted-foreground">{new Date(payment.created_at).toLocaleDateString()}</div>
              </div>
            </div>
          </div>

          {/* Venmo Details */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">Venmo Payment Details</h4>
            <div className="text-sm text-blue-700">
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="h-4 w-4" />
                <span className="font-medium">Sent to:</span>
                <span className="font-mono">{selectedCouple?.venmo_handle || "N/A"}</span>
              </div>
              <div className="text-xs text-blue-600">
                Payment message should include: "Baby raffle - {contactInfo.ticketId}"
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t pt-4 text-center text-sm text-muted-foreground space-y-2">
            <p className="font-medium">Thank you for participating in our baby raffle!</p>
            <p>All proceeds go directly to {selectedCouple?.name || "the expecting family"}</p>
            <p>Questions? Contact the couple directly through their provided information.</p>
            <div className="text-xs bg-gray-100 p-2 rounded">
              This receipt serves as proof of your raffle entry. Keep for your records.
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4 border-t">
            <Button onClick={handleDownload} className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              Download Receipt
            </Button>
            <Button onClick={handlePrint} variant="outline" className="flex-1 bg-transparent">
              <Printer className="h-4 w-4 mr-2" />
              Print Receipt
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
