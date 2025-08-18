"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Baby, ArrowLeft, Trophy, Receipt, CreditCard, User, Crown, DollarSign, Star, Gift } from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import {
  getActiveCouples,
  getBetCategories,
  createBetWithContact,
  getBetByTicketId,
  createPayment,
  getBettingStats,
  type Couple,
  type BetCategory,
  type UserBet,
  type Payment,
  type ContactInfo,
} from "@/lib/database"

export default function BettingInterface() {
  const [couples, setCouples] = useState<Couple[]>([])
  const [selectedCouple, setSelectedCouple] = useState<Couple | null>(null)
  const [betCategories, setBetCategories] = useState<BetCategory[]>([])
  const [userBets, setUserBets] = useState<UserBet[]>([])
  const [userPayments, setUserPayments] = useState<Payment[]>([])
  const [bettingStats, setBettingStats] = useState({ totalPot: 0, totalBets: 0, uniqueParticipants: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [isPlacingBet, setIsPlacingBet] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const [showContactForm, setShowContactForm] = useState(true)
  const [hasSubmittedContact, setHasSubmittedContact] = useState(false)
  const [contactInfo, setContactInfo] = useState({ name: "", email: "", phone: "", ticketId: "" })
  const [paymentModal, setPaymentModal] = useState<{ isOpen: boolean; betDetails: any }>({
    isOpen: false,
    betDetails: null,
  })
  const [receiptModal, setReceiptModal] = useState<{ isOpen: boolean; payment: any }>({ isOpen: false, payment: null })

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)

        // Load active couples
        const couplesData = await getActiveCouples()
        setCouples(couplesData)

        if (couplesData.length > 0) {
          const firstCouple = couplesData[0]
          setSelectedCouple(firstCouple)

          // Load bet categories for the first couple
          const categoriesData = await getBetCategories(firstCouple.id)
          setBetCategories(categoriesData)

          // Load betting stats
          const stats = await getBettingStats(firstCouple.id)
          setBettingStats(stats)
        }
      } catch (error) {
        console.error("Error loading data:", error)
        toast({
          title: "Error Loading Data",
          description: "Failed to load raffle data. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  useEffect(() => {
    const loadUserBets = async () => {
      if (hasSubmittedContact && contactInfo.ticketId) {
        try {
          const bet = await getBetByTicketId(contactInfo.ticketId)
          if (bet) {
            setUserBets([bet])
          }
        } catch (error) {
          console.error("Error loading user bets:", error)
        }
      }
    }

    loadUserBets()
  }, [hasSubmittedContact, contactInfo.ticketId])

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
    const [customAmount, setCustomAmount] = useState<number>(category.bet_amount)
    const winnerInfo = getWinnerInfo(category.id)
    const potentialWinnings = customAmount * category.multiplier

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
              {category.name}
              {isWinner && <Badge className="bg-yellow-100 text-yellow-800">WINNER!</Badge>}
            </CardTitle>
            <CardDescription>{category.description}</CardDescription>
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
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Ticket ID:</span>
                <span className="font-mono text-xs">{userBet.ticket_id}</span>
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
            <span>{category.name}</span>
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-muted-foreground">{category.popularity_score}%</span>
            </div>
          </CardTitle>
          <CardDescription>{category.description}</CardDescription>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Entry: ${category.bet_amount}</span>
            <span className="text-green-600 font-medium">{category.multiplier}x payout</span>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {category.category_type === "multiple_choice" && (
              <div className="space-y-2">
                <Label>Choose your option:</Label>
                <div className="grid grid-cols-2 gap-2">
                  {category.options?.options?.map((option: string) => (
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
                  Your guess ({category.options?.min} - {category.options?.max} {category.options?.unit}):
                </Label>
                <Input
                  id={`bet-${category.id}`}
                  type="number"
                  min={category.options?.min}
                  max={category.options?.max}
                  step={category.options?.step || 0.1}
                  value={betValue}
                  onChange={(e) => setBetValue(e.target.value)}
                  placeholder="Enter value"
                />
              </div>
            )}

            {category.category_type === "date" && (
              <div className="space-y-2">
                <Label htmlFor={`bet-${category.id}`}>Pick a date:</Label>
                <Input
                  id={`bet-${category.id}`}
                  type="date"
                  min={category.options?.earliest}
                  max={category.options?.latest}
                  value={betValue}
                  onChange={(e) => setBetValue(e.target.value)}
                />
              </div>
            )}

            {category.category_type === "time" && (
              <div className="space-y-2">
                <Label htmlFor={`bet-${category.id}`}>Pick a time:</Label>
                <Input
                  id={`bet-${category.id}`}
                  type="time"
                  value={betValue}
                  onChange={(e) => setBetValue(e.target.value)}
                />
              </div>
            )}

            {category.category_type === "text" && (
              <div className="space-y-2">
                <Label htmlFor={`bet-${category.id}`}>Your guess:</Label>
                <Input
                  id={`bet-${category.id}`}
                  type="text"
                  value={betValue}
                  onChange={(e) => setBetValue(e.target.value)}
                  placeholder={category.options?.placeholder || "Enter your guess"}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor={`amount-${category.id}`}>Bet Amount:</Label>
              <Input
                id={`amount-${category.id}`}
                type="number"
                min={category.bet_amount}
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
              <p className="text-2xl font-bold text-blue-600 my-2">@SarahMike-BabyRaffle</p>
              <p className="text-sm text-muted-foreground">
                💝 Include message: "Baby raffle - {betDetails.ticket_id}"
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
                <span>{betDetails.category?.name}</span>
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
                <span className="font-mono text-xs">{betDetails.ticket_id}</span>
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
            {/* ... existing rules content ... */}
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
                <li>• Minimum bet is the entry fee, no maximum</li>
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
                    style={{ width: `${Math.min((bettingStats.totalPot / 2500) * 100, 100)}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-green-700">${bettingStats.totalPot} / $2500</span>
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

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const ticketId = `TICKET-${Math.random().toString(36).substr(2, 8).toUpperCase()}`
    setContactInfo({ ...contactInfo, ticketId })
    setHasSubmittedContact(true)
    setShowContactForm(false)
    toast({
      title: "Contact Information Submitted",
      description: `Your ticket ID is ${ticketId}. You can now place your bets!`,
    })
  }

  const handlePlaceBet = async (categoryId: string, betValue: any, amount: number) => {
    if (!selectedCouple || !hasSubmittedContact) return

    setIsPlacingBet(true)
    try {
      const contactData: ContactInfo = {
        full_name: contactInfo.name,
        email: contactInfo.email,
        phone: contactInfo.phone,
      }

      const newBet = await createBetWithContact(contactData, selectedCouple.id, categoryId, betValue, amount)

      setUserBets([...userBets, newBet])
      setPaymentModal({ isOpen: true, betDetails: newBet })

      // Update betting stats
      const stats = await getBettingStats(selectedCouple.id)
      setBettingStats(stats)

      toast({
        title: "Bet Placed Successfully!",
        description: `Your ticket ID is ${newBet.ticket_id}. Complete payment to activate your bet.`,
      })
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
    return userBets.find((bet) => bet.category_id === categoryId)
  }

  const handlePaymentSubmit = async (transactionId: string) => {
    if (!paymentModal.betDetails) return

    try {
      const payment = await createPayment(
        paymentModal.betDetails.id,
        paymentModal.betDetails.amount,
        "venmo",
        transactionId,
      )

      setUserPayments([...userPayments, payment])
    } catch (error) {
      console.error("Error recording payment:", error)
      toast({
        title: "Error Recording Payment",
        description: "Failed to record payment. Please contact support.",
        variant: "destructive",
      })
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
                <div className="text-2xl font-bold text-primary">${bettingStats.totalPot}</div>
                <div className="text-sm text-muted-foreground">Total Raised</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">{bettingStats.uniqueParticipants}</div>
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
                    style={{ width: `${Math.min((bettingStats.totalPot / 2500) * 100, 100)}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-green-600">
                  {Math.round((bettingStats.totalPot / 2500) * 100)}%
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Goal: $2500 • Due:{" "}
                {selectedCouple.due_date ? new Date(selectedCouple.due_date).toLocaleDateString() : "TBD"}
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
                  .sort((a, b) => b.popularity_score - a.popularity_score)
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
                  {userBets.map((bet) => {
                    const category = betCategories.find((cat) => cat.id === bet.category_id)
                    return category ? (
                      <BetCard
                        key={bet.id}
                        category={category}
                        onPlaceBet={handlePlaceBet}
                        userBet={bet}
                        isPlacingBet={isPlacingBet}
                      />
                    ) : null
                  })}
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
                              <span className="font-medium">Payment #{payment.id.slice(-8)}</span>
                              <Badge
                                variant={payment.status === "confirmed" ? "default" : "secondary"}
                                className={
                                  payment.status === "confirmed"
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
    </div>
  )
}
