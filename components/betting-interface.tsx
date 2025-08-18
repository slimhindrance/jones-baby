"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Baby, ArrowLeft, Trophy, Receipt, CreditCard, User } from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import type { Couple, BetCategory, UserBet } from "@/lib/database"
import { getActiveCouples, getBetCategories, getUserBets, createBet, getTotalPot } from "@/lib/database"
import { createPayment, getUserPayments, updatePaymentStatus } from "@/lib/payments"
import CoupleSelector from "@/components/couple-selector"
import BetCard from "@/components/bet-card"
import PaymentModal from "@/components/payment-modal"
import ReceiptModal from "@/components/receipt-modal"

interface ContactInfo {
  name: string
  email: string
  phone: string
  ticketId?: string
}

export default function BettingInterface() {
  const [couples, setCouples] = useState<Couple[]>([])
  const [selectedCouple, setSelectedCouple] = useState<Couple | null>(null)
  const [betCategories, setBetCategories] = useState<BetCategory[]>([])
  const [userBets, setUserBets] = useState<UserBet[]>([])
  const [userPayments, setUserPayments] = useState<any[]>([])
  const [totalPot, setTotalPot] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isPlacingBet, setIsPlacingBet] = useState(false)

  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    name: "",
    email: "",
    phone: "",
  })
  const [showContactForm, setShowContactForm] = useState(true)
  const [hasSubmittedContact, setHasSubmittedContact] = useState(false)

  const [paymentModal, setPaymentModal] = useState<{
    isOpen: boolean
    betDetails: any
  }>({ isOpen: false, betDetails: null })
  const [receiptModal, setReceiptModal] = useState<{
    isOpen: boolean
    payment: any
  }>({ isOpen: false, payment: null })

  const handlePaymentSubmit = async (paymentId: string) => {
    try {
      await updatePaymentStatus(paymentId, "completed")
      toast({
        title: "Payment Updated!",
        description: "Your payment status has been updated to completed.",
      })
    } catch (error) {
      console.error("Error updating payment status:", error)
      toast({
        title: "Error",
        description: "Failed to update payment status. Please try again.",
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    loadCouples()
    const savedContact = localStorage.getItem("babyRaffleContact")
    if (savedContact) {
      const parsed = JSON.parse(savedContact)
      setContactInfo(parsed)
      setHasSubmittedContact(true)
      setShowContactForm(false)
    }
  }, [])

  useEffect(() => {
    if (selectedCouple && hasSubmittedContact) {
      loadBettingData()
    }
  }, [selectedCouple, hasSubmittedContact])

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactInfo.name || !contactInfo.email || !contactInfo.phone) {
      toast({
        title: "Missing Information",
        description: "Please fill in all contact fields",
        variant: "destructive",
      })
      return
    }

    const ticketId = `TICKET-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`
    const contactWithTicket = { ...contactInfo, ticketId }

    setContactInfo(contactWithTicket)
    localStorage.setItem("babyRaffleContact", JSON.stringify(contactWithTicket))
    setHasSubmittedContact(true)
    setShowContactForm(false)

    toast({
      title: "Contact Info Saved!",
      description: `Your ticket ID is: ${ticketId}`,
    })
  }

  const loadCouples = async () => {
    try {
      const couplesData = await getActiveCouples()
      setCouples(couplesData)

      if (couplesData.length === 1) {
        setSelectedCouple(couplesData[0])
      }
    } catch (error) {
      console.error("Error loading couples:", error)
      toast({
        title: "Error",
        description: "Failed to load available raffles",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const loadBettingData = async () => {
    if (!selectedCouple || !contactInfo.email) return

    try {
      const [categoriesData, betsData, paymentsData, potData] = await Promise.all([
        getBetCategories(selectedCouple.id),
        getUserBets(contactInfo.email, selectedCouple.id),
        getUserPayments(contactInfo.email),
        getTotalPot(selectedCouple.id),
      ])

      setBetCategories(categoriesData)
      setUserBets(betsData)
      setUserPayments(paymentsData)
      setTotalPot(potData)
    } catch (error) {
      console.error("Error loading betting data:", error)
      toast({
        title: "Error",
        description: "Failed to load betting information",
        variant: "destructive",
      })
    }
  }

  const handlePlaceBet = async (categoryId: string, betValue: any, amount: number) => {
    if (!selectedCouple || !contactInfo.email) return

    setIsPlacingBet(true)
    try {
      const bet = await createBet(contactInfo.email, selectedCouple.id, categoryId, betValue, amount, contactInfo)

      await createPayment(bet.id, contactInfo.email, amount)

      const category = betCategories.find((c) => c.id === categoryId)

      setPaymentModal({
        isOpen: true,
        betDetails: {
          id: bet.id,
          category: category?.name || "Unknown",
          betValue,
          amount,
          coupleName: selectedCouple.name,
          ticketId: contactInfo.ticketId,
        },
      })

      await loadBettingData()
    } catch (error) {
      console.error("Error placing bet:", error)
      toast({
        title: "Error",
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

  const getPaymentForBet = (betId: string) => {
    return userPayments.find((payment) => payment.bet_id === betId)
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
            <h1 className="text-xl font-serif font-bold text-foreground">
              {selectedCouple ? `${selectedCouple.name} - Baby Raffle` : "Baby Raffle"}
            </h1>
          </div>
          {contactInfo.ticketId && (
            <div className="text-sm">
              <span className="text-muted-foreground">Ticket ID: </span>
              <span className="font-mono font-medium">{contactInfo.ticketId}</span>
            </div>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!selectedCouple ? (
          <CoupleSelector couples={couples} selectedCouple={selectedCouple} onSelectCouple={setSelectedCouple} />
        ) : (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-serif font-bold text-foreground mb-2">{selectedCouple.name}</h2>
              {selectedCouple.description && (
                <p className="text-lg text-muted-foreground mb-4">{selectedCouple.description}</p>
              )}

              <div className="flex justify-center gap-8 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">${totalPot}</div>
                  <div className="text-sm text-muted-foreground">Total Pot</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">{userBets.length}</div>
                  <div className="text-sm text-muted-foreground">Your Bets</div>
                </div>
              </div>
            </div>

            <Tabs defaultValue="place-bets" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="place-bets">Place Bets</TabsTrigger>
                <TabsTrigger value="my-bets">My Bets</TabsTrigger>
                <TabsTrigger value="payments">Payments</TabsTrigger>
              </TabsList>

              <TabsContent value="place-bets" className="space-y-6">
                <div className="text-center">
                  <h3 className="text-xl font-serif font-semibold mb-2">Choose Your Bets</h3>
                  <p className="text-muted-foreground">
                    Select from the categories below to place your bets on the newest arrival
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {betCategories.map((category) => (
                    <BetCard
                      key={category.id}
                      category={category}
                      onPlaceBet={handlePlaceBet}
                      userBet={getUserBetForCategory(category.id)}
                      isPlacingBet={isPlacingBet}
                    />
                  ))}
                </div>

                {betCategories.length === 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-serif">No Betting Categories</CardTitle>
                      <CardDescription>No betting categories are currently available for this raffle.</CardDescription>
                    </CardHeader>
                  </Card>
                )}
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
                                <span className="font-medium">{payment.bet?.category?.name || "Unknown Category"}</span>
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
        )}
      </main>

      <PaymentModal
        isOpen={paymentModal.isOpen}
        onClose={() => setPaymentModal({ isOpen: false, betDetails: null })}
        betDetails={paymentModal.betDetails}
        onPaymentSubmit={handlePaymentSubmit}
      />

      <ReceiptModal
        isOpen={receiptModal.isOpen}
        onClose={() => setReceiptModal({ isOpen: false, payment: null })}
        payment={receiptModal.payment}
      />
    </div>
  )
}
