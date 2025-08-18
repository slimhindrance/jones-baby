"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Shield, ArrowLeft, Settings, Users, BarChart3, Baby, ImageIcon } from "lucide-react"
import Link from "next/link"
import type { User } from "@supabase/supabase-js"
import AdminStats from "@/components/admin-stats"
import PaymentConfirmation from "@/components/payment-confirmation"
import ImageManagement from "@/components/image-management"
import { getActiveCouples } from "@/lib/database"
import { getAllBetsWithDetails } from "@/lib/admin"
import type { Couple } from "@/lib/database"

interface AdminDashboardProps {
  user: User
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [couples, setCouples] = useState<Couple[]>([])
  const [selectedCouple, setSelectedCouple] = useState<Couple | null>(null)
  const [allBets, setAllBets] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (selectedCouple) {
      loadBets()
    }
  }, [selectedCouple])

  const loadData = async () => {
    try {
      const couplesData = await getActiveCouples()
      setCouples(couplesData)

      if (couplesData.length === 1) {
        setSelectedCouple(couplesData[0])
      }
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadBets = async () => {
    try {
      const betsData = await getAllBetsWithDetails(selectedCouple?.id)
      setAllBets(betsData)
    } catch (error) {
      console.error("Error loading bets:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-8 w-8 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to App
              </Button>
            </Link>
            <div className="bg-primary/10 p-2 rounded-full">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-xl font-serif font-bold text-foreground">Admin Dashboard</h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user.user_metadata?.display_name || user.email}</span>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
              Administrator
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Couple Selection */}
        {couples.length > 1 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="font-serif">Select Raffle</CardTitle>
              <CardDescription>Choose which raffle to manage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Button variant={!selectedCouple ? "default" : "outline"} onClick={() => setSelectedCouple(null)}>
                  All Raffles
                </Button>
                {couples.map((couple) => (
                  <Button
                    key={couple.id}
                    variant={selectedCouple?.id === couple.id ? "default" : "outline"}
                    onClick={() => setSelectedCouple(couple)}
                  >
                    {couple.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Overview */}
        <div className="mb-8">
          <h2 className="text-2xl font-serif font-bold mb-4">
            {selectedCouple ? `${selectedCouple.name} - Overview` : "All Raffles - Overview"}
          </h2>
          <AdminStats coupleId={selectedCouple?.id} />
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="payments" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="bets">All Bets</TabsTrigger>
            <TabsTrigger value="images">Images</TabsTrigger>
            <TabsTrigger value="couples">Manage Raffles</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="payments" className="space-y-6">
            <PaymentConfirmation />
          </TabsContent>

          <TabsContent value="bets" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  All Bets
                  <Badge variant="secondary">{allBets.length}</Badge>
                </CardTitle>
                <CardDescription>
                  View all bets {selectedCouple ? `for ${selectedCouple.name}` : "across all raffles"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {allBets.length === 0 ? (
                  <div className="text-center py-8">
                    <Baby className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No bets placed yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {allBets.map((bet) => (
                      <Card key={bet.id} className="border-l-4 border-l-primary/50">
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{bet.user_profile?.display_name || "Unknown User"}</span>
                                <Badge variant="outline">{bet.category?.name}</Badge>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                <p>
                                  <strong>Bet:</strong> {JSON.stringify(bet.bet_value)}
                                </p>
                                <p>
                                  <strong>Amount:</strong> ${bet.amount}
                                </p>
                                <p>
                                  <strong>Date:</strong> {new Date(bet.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge
                                variant={bet.status === "paid" ? "default" : "secondary"}
                                className={
                                  bet.status === "paid"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-yellow-100 text-yellow-800"
                                }
                              >
                                {bet.status}
                              </Badge>
                              {bet.payment && bet.payment.length > 0 && (
                                <p className="text-xs text-muted-foreground mt-1">Payment: {bet.payment[0].status}</p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="images" className="space-y-6">
            {selectedCouple ? (
              <ImageManagement coupleId={selectedCouple.id} coupleName={selectedCouple.name} />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif flex items-center gap-2">
                    <ImageIcon className="h-5 w-5" />
                    Image Management
                  </CardTitle>
                  <CardDescription>Select a specific raffle to manage its images</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Please select a specific raffle above to manage its slideshow images
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="couples" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Manage Raffles
                </CardTitle>
                <CardDescription>Create and manage baby raffles</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">Raffle management coming soon</p>
                  <p className="text-sm text-muted-foreground">
                    This will allow you to create new raffles, manage bet categories, and configure settings.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Admin Settings
                </CardTitle>
                <CardDescription>Configure admin settings and permissions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">Admin settings coming soon</p>
                  <p className="text-sm text-muted-foreground">
                    This will allow you to manage admin roles, configure payment settings, and customize the
                    application.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
