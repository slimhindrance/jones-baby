"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Settings, Images, Trophy, Users, DollarSign, Calendar, Check, X, Plus, Trash2, Eye, Mail } from "lucide-react"
import { supabase } from "@/lib/supabase/client"
import { confirmPaymentAndSendReceipt, rejectPayment } from "@/lib/actions"
import type { Couple, CoupleImage, BetCategory, Ticket } from "@/lib/supabase/database.types"

interface AdminDashboardProps {
  couple: Couple | null
  images: CoupleImage[]
  categories: BetCategory[]
  tickets: Ticket[]
  bets: any[]
}

export default function AdminDashboard({
  couple: initialCouple,
  images: initialImages,
  categories: initialCategories,
  tickets: initialTickets,
  bets: initialBets,
}: AdminDashboardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState("")
  const [couple, setCouple] = useState(initialCouple)
  const [images, setImages] = useState(initialImages)
  const [categories, setCategories] = useState(initialCategories)
  const [tickets, setTickets] = useState(initialTickets)
  const [bets, setBets] = useState(initialBets)
  const [processingPayments, setProcessingPayments] = useState<Set<string>>(new Set())

  // Simple password authentication
  const handleLogin = () => {
    if (password === "admin123") {
      // In production, use proper authentication
      setIsAuthenticated(true)
    } else {
      alert("Invalid password")
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-rose-800">Admin Login</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleLogin()}
              />
            </div>
            <Button onClick={handleLogin} className="w-full bg-rose-500 hover:bg-rose-600">
              Login
            </Button>
            <p className="text-sm text-gray-500 text-center">Demo password: admin123</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const updateCoupleInfo = async (data: Partial<Couple>) => {
    if (!couple) return

    const { error } = await supabase.from("couples").update(data).eq("id", couple.id)

    if (!error) {
      setCouple({ ...couple, ...data })
    }
  }

  const handleConfirmPayment = async (betId: string) => {
    setProcessingPayments((prev) => new Set(prev).add(betId))

    try {
      const result = await confirmPaymentAndSendReceipt(betId)

      if (result.success) {
        setBets(bets.map((bet) => (bet.id === betId ? { ...bet, status: "confirmed" } : bet)))

        if (result.emailSent) {
          alert("Payment confirmed and receipt email sent!")
        } else {
          alert("Payment confirmed, but email failed to send.")
        }
      } else {
        alert(`Failed to confirm payment: ${result.error}`)
      }
    } catch (error) {
      console.error("[v0] Error confirming payment:", error)
      alert("Error confirming payment. Please try again.")
    } finally {
      setProcessingPayments((prev) => {
        const newSet = new Set(prev)
        newSet.delete(betId)
        return newSet
      })
    }
  }

  const handleRejectPayment = async (betId: string) => {
    setProcessingPayments((prev) => new Set(prev).add(betId))

    try {
      const result = await rejectPayment(betId)

      if (result.success) {
        setBets(bets.map((bet) => (bet.id === betId ? { ...bet, status: "rejected" } : bet)))
      } else {
        alert(`Failed to reject payment: ${result.error}`)
      }
    } catch (error) {
      console.error("[v0] Error rejecting payment:", error)
      alert("Error rejecting payment. Please try again.")
    } finally {
      setProcessingPayments((prev) => {
        const newSet = new Set(prev)
        newSet.delete(betId)
        return newSet
      })
    }
  }

  const addBetCategory = async (categoryData: Partial<BetCategory>) => {
    if (!couple) return

    const { data, error } = await supabase
      .from("bet_categories")
      .insert({
        ...categoryData,
        couple_id: couple.id,
        is_active: true,
        popularity_score: 0,
      })
      .select()
      .single()

    if (!error && data) {
      setCategories([...categories, data])
    }
  }

  const deleteBetCategory = async (categoryId: string) => {
    const { error } = await supabase.from("bet_categories").delete().eq("id", categoryId)

    if (!error) {
      setCategories(categories.filter((cat) => cat.id !== categoryId))
    }
  }

  const stats = {
    totalParticipants: tickets.length,
    pendingBets: bets.filter((bet) => bet.status === "pending").length,
    confirmedBets: bets.filter((bet) => bet.status === "confirmed").length,
    totalRaised: bets.filter((bet) => bet.status === "confirmed").reduce((sum, bet) => sum + bet.amount, 0),
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-rose-100">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-rose-800">Admin Dashboard</h1>
            <Button
              onClick={() => setIsAuthenticated(false)}
              variant="outline"
              className="border-rose-300 text-rose-700"
            >
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Participants</p>
                  <p className="text-2xl font-bold text-blue-800">{stats.totalParticipants}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-amber-600" />
                <div>
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-amber-800">{stats.pendingBets}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Check className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Confirmed</p>
                  <p className="text-2xl font-bold text-green-800">{stats.confirmedBets}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Total Raised</p>
                  <p className="text-2xl font-bold text-green-800">${stats.totalRaised}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="settings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="settings" className="flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex items-center space-x-2">
              <Trophy className="h-4 w-4" />
              <span>Categories</span>
            </TabsTrigger>
            <TabsTrigger value="bets" className="flex items-center space-x-2">
              <Eye className="h-4 w-4" />
              <span>Bets</span>
            </TabsTrigger>
            <TabsTrigger value="images" className="flex items-center space-x-2">
              <Images className="h-4 w-4" />
              <span>Images</span>
            </TabsTrigger>
          </TabsList>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Couple Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="couple-name">Couple Name</Label>
                    <Input
                      id="couple-name"
                      value={couple?.name || ""}
                      onChange={(e) => setCouple(couple ? { ...couple, name: e.target.value } : null)}
                      onBlur={(e) => updateCoupleInfo({ name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="due-date">Due Date</Label>
                    <Input
                      id="due-date"
                      type="date"
                      value={couple?.due_date || ""}
                      onChange={(e) => setCouple(couple ? { ...couple, due_date: e.target.value } : null)}
                      onBlur={(e) => updateCoupleInfo({ due_date: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={couple?.description || ""}
                    onChange={(e) => setCouple(couple ? { ...couple, description: e.target.value } : null)}
                    onBlur={(e) => updateCoupleInfo({ description: e.target.value })}
                    placeholder="Tell visitors about your family..."
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Add New Betting Category</CardTitle>
                </CardHeader>
                <CardContent>
                  <NewCategoryForm onAdd={addBetCategory} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Existing Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {categories.map((category) => (
                      <div key={category.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h3 className="font-semibold text-rose-800">{category.name}</h3>
                          <p className="text-sm text-gray-600">{category.description}</p>
                          <div className="flex items-center space-x-4 mt-2">
                            <Badge variant="outline">{category.category_type}</Badge>
                            <span className="text-sm text-green-600">${category.bet_amount}</span>
                          </div>
                        </div>
                        <Button
                          onClick={() => deleteBetCategory(category.id)}
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Bets Tab */}
          <TabsContent value="bets">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Mail className="h-5 w-5" />
                  <span>Manage Bets & Payments</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {bets.map((bet) => (
                    <div key={bet.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-rose-800">{bet.contact_name}</h3>
                          <p className="text-sm text-gray-600">{bet.contact_email}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge
                            variant={
                              bet.status === "confirmed"
                                ? "default"
                                : bet.status === "rejected"
                                  ? "destructive"
                                  : "secondary"
                            }
                          >
                            {bet.status}
                          </Badge>
                          <span className="font-semibold text-green-600">${bet.amount}</span>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Category: {bet.bet_categories?.name}</p>
                          <p className="text-sm text-gray-600">Ticket: {bet.ticket_id}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Prediction: {JSON.stringify(bet.bet_value)}</p>
                          <p className="text-sm text-gray-600">Date: {new Date(bet.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {bet.status === "pending" && (
                        <div className="flex space-x-2">
                          <Button
                            onClick={() => handleConfirmPayment(bet.id)}
                            disabled={processingPayments.has(bet.id)}
                            size="sm"
                            className="bg-green-500 hover:bg-green-600"
                          >
                            {processingPayments.has(bet.id) ? (
                              <>Processing...</>
                            ) : (
                              <>
                                <Check className="h-4 w-4 mr-1" />
                                Confirm & Send Receipt
                              </>
                            )}
                          </Button>
                          <Button
                            onClick={() => handleRejectPayment(bet.id)}
                            disabled={processingPayments.has(bet.id)}
                            size="sm"
                            variant="destructive"
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      )}

                      {bet.status === "confirmed" && (
                        <div className="flex items-center space-x-2 text-green-600 text-sm">
                          <Mail className="h-4 w-4" />
                          <span>Receipt email sent</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Images Tab */}
          <TabsContent value="images">
            <Card>
              <CardHeader>
                <CardTitle>Manage Slideshow Images</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <Images className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">Upload images for the slideshow</p>
                    <Button variant="outline">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Images
                    </Button>
                  </div>

                  {images.length > 0 && (
                    <div className="grid md:grid-cols-3 gap-4">
                      {images.map((image) => (
                        <div key={image.id} className="relative">
                          <img
                            src={image.image_url || "/placeholder.svg"}
                            alt={image.caption || "Slideshow image"}
                            className="w-full h-48 object-cover rounded-lg"
                          />
                          <div className="absolute top-2 right-2">
                            <Button size="sm" variant="destructive" className="h-8 w-8 p-0">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          {image.caption && <p className="text-sm text-gray-600 mt-2">{image.caption}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

// Component for adding new betting categories
function NewCategoryForm({ onAdd }: { onAdd: (data: Partial<BetCategory>) => void }) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category_type: "text",
    bet_amount: 5,
    options: [] as string[],
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onAdd(formData)
    setFormData({
      name: "",
      description: "",
      category_type: "text",
      bet_amount: 5,
      options: [],
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="cat-name">Category Name</Label>
          <Input
            id="cat-name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Birth Weight"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cat-type">Type</Label>
          <select
            id="cat-type"
            value={formData.category_type}
            onChange={(e) => setFormData({ ...formData, category_type: e.target.value })}
            className="w-full p-2 border rounded-md"
          >
            <option value="text">Text</option>
            <option value="date">Date</option>
            <option value="weight">Weight</option>
            <option value="time">Time</option>
            <option value="select">Select Options</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="cat-desc">Description</Label>
        <Input
          id="cat-desc"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Guess the baby's weight in pounds"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="cat-amount">Bet Amount ($)</Label>
        <Input
          id="cat-amount"
          type="number"
          min="1"
          value={formData.bet_amount}
          onChange={(e) => setFormData({ ...formData, bet_amount: Number.parseInt(e.target.value) })}
        />
      </div>

      <Button type="submit" className="bg-rose-500 hover:bg-rose-600">
        <Plus className="h-4 w-4 mr-2" />
        Add Category
      </Button>
    </form>
  )
}
