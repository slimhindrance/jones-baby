"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import { adminSignOut } from "@/lib/actions"
import AdminPaymentApproval from "@/components/admin-payment-approval"
import AdminPhotoManagement from "@/components/admin-photo-management"
import type { AdminSession } from "@/lib/auth"

interface AdminDashboardProps {
  adminSession: AdminSession
}

interface AppConfig {
  app_name: string
  couple_names: string
  expected_due_date: string | null
  admin_venmo_username: string | null
  admin_venmo_link: string | null
  baby_born: boolean
  birth_date: string | null
  birth_time: string | null
}

interface DashboardStats {
  total_tickets: number
  pending_payments: number
  approved_payments: number
  total_raised: number
  total_bets: number
  participants: number
}

export default function AdminDashboard({ adminSession }: AdminDashboardProps) {
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setIsLoading(true)

      // Load app configuration
      const configResponse = await fetch("/api/admin/config")
      const configData = await configResponse.json()
      setAppConfig(configData)

      // Load dashboard statistics
      const statsResponse = await fetch("/api/admin/stats")
      const statsData = await statsResponse.json()
      setStats(statsData)
    } catch (error) {
      console.error("Error loading dashboard data:", error)
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfigSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!appConfig) return

    setIsSaving(true)
    try {
      const response = await fetch("/api/admin/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(appConfig),
      })

      if (response.ok) {
        toast({
          title: "Configuration Saved",
          description: "App configuration has been updated successfully",
        })
      } else {
        throw new Error("Failed to save configuration")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save configuration",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleBabyBorn = async () => {
    if (!appConfig) return

    const birthDate = prompt("Enter birth date (YYYY-MM-DD):")
    const birthTime = prompt("Enter birth time (HH:MM):")

    if (birthDate && birthTime) {
      try {
        const response = await fetch("/api/admin/baby-born", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ birthDate, birthTime }),
        })

        if (response.ok) {
          toast({
            title: "Baby Born!",
            description: "Congratulations! Birth details have been recorded.",
          })
          loadDashboardData()
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to record birth details",
          variant: "destructive",
        })
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <span className="text-4xl animate-pulse">👑</span>
          <p className="text-muted-foreground mt-4">Loading admin dashboard...</p>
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
                ← Back to App
              </Button>
            </Link>
            <div className="bg-primary/10 p-2 rounded-full">
              <span className="text-xl">👑</span>
            </div>
            <h1 className="text-xl font-serif font-bold text-foreground">Admin Dashboard</h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Welcome, {adminSession.username}</span>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
              Administrator
            </Badge>
            <form action={adminSignOut}>
              <Button variant="outline" size="sm" type="submit">
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Participants</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.participants}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.pending_payments}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Raised</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">${stats.total_raised}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Bets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total_bets}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Tabs */}
        <Tabs defaultValue="payments" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="payments">Payment Approvals</TabsTrigger>
            <TabsTrigger value="config">App Configuration</TabsTrigger>
            <TabsTrigger value="photos">Photo Management</TabsTrigger>
            <TabsTrigger value="results">Results & Winners</TabsTrigger>
          </TabsList>

          <TabsContent value="payments" className="space-y-6">
            <AdminPaymentApproval />
          </TabsContent>

          <TabsContent value="config" className="space-y-6">
            {appConfig && (
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif">App Configuration</CardTitle>
                  <CardDescription>
                    Configure the baby raffle settings. Changes will be reflected immediately on the public site.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleConfigSave} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="app_name">App Name</Label>
                        <Input
                          id="app_name"
                          value={appConfig.app_name}
                          onChange={(e) => setAppConfig({ ...appConfig, app_name: e.target.value })}
                          placeholder="Baby Raffle"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="couple_names">Couple Names</Label>
                        <Input
                          id="couple_names"
                          value={appConfig.couple_names}
                          onChange={(e) => setAppConfig({ ...appConfig, couple_names: e.target.value })}
                          placeholder="John & Jane Smith"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="expected_due_date">Expected Due Date</Label>
                        <Input
                          id="expected_due_date"
                          type="date"
                          value={appConfig.expected_due_date || ""}
                          onChange={(e) => setAppConfig({ ...appConfig, expected_due_date: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="admin_venmo_username">Admin Venmo Username</Label>
                        <Input
                          id="admin_venmo_username"
                          value={appConfig.admin_venmo_username || ""}
                          onChange={(e) => setAppConfig({ ...appConfig, admin_venmo_username: e.target.value })}
                          placeholder="@your-venmo-username"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="admin_venmo_link">Admin Venmo Link (Optional)</Label>
                      <Input
                        id="admin_venmo_link"
                        value={appConfig.admin_venmo_link || ""}
                        onChange={(e) => setAppConfig({ ...appConfig, admin_venmo_link: e.target.value })}
                        placeholder="https://venmo.com/your-username"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div>
                        {appConfig.baby_born ? (
                          <div className="space-y-1">
                            <Badge className="bg-green-100 text-green-800">Baby Born!</Badge>
                            <p className="text-sm text-muted-foreground">
                              Born: {appConfig.birth_date} at {appConfig.birth_time}
                            </p>
                          </div>
                        ) : (
                          <Button type="button" onClick={handleBabyBorn} variant="outline">
                            🍼 Record Baby Birth
                          </Button>
                        )}
                      </div>
                      <Button type="submit" disabled={isSaving}>
                        {isSaving ? "Saving..." : "Save Configuration"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="photos" className="space-y-6">
            <AdminPhotoManagement />
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Results & Winners</CardTitle>
                <CardDescription>Determine winners and manage payouts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <span className="text-4xl mb-4 block">🏆</span>
                  <p className="text-muted-foreground mb-4">Winner determination coming soon</p>
                  <p className="text-sm text-muted-foreground">
                    This will allow you to enter actual birth details and automatically determine winners.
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
