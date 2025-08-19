"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, DollarSign, Users, Gift } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase/client"
import { sendWelcomeEmailAction } from "@/lib/actions"
import type { Couple, BetCategory } from "@/lib/supabase/database.types"

interface BettingFormProps {
  couple: Couple
  categories: BetCategory[]
}

interface BetSelection {
  categoryId: string
  value: any
  amount: number
}

export default function BettingForm({ couple, categories }: BettingFormProps) {
  const [contactInfo, setContactInfo] = useState({
    name: "",
    email: "",
    phone: "",
  })

  const [betSelections, setBetSelections] = useState<BetSelection[]>([])
  const [venmoUsername, setVenmoUsername] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState("")

  const addBetSelection = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId)
    if (category && !betSelections.find((b) => b.categoryId === categoryId)) {
      setBetSelections([
        ...betSelections,
        {
          categoryId,
          value: null,
          amount: category.bet_amount,
        },
      ])
    }
  }

  const removeBetSelection = (categoryId: string) => {
    setBetSelections(betSelections.filter((b) => b.categoryId !== categoryId))
  }

  const updateBetValue = (categoryId: string, value: any) => {
    setBetSelections(betSelections.map((b) => (b.categoryId === categoryId ? { ...b, value } : b)))
  }

  const totalAmount = betSelections.reduce((sum, bet) => sum + bet.amount, 0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitMessage("")

    try {
      // Generate ticket ID
      const ticketId = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

      // Create ticket
      const { data: ticket, error: ticketError } = await supabase
        .from("tickets")
        .insert({
          couple_id: couple.id,
          ticket_id: ticketId,
          contact_name: contactInfo.name,
          contact_email: contactInfo.email,
          contact_phone: contactInfo.phone,
          total_bets: betSelections.length,
          total_amount: totalAmount,
          status: "pending",
        })
        .select()
        .single()

      if (ticketError) throw ticketError

      // Create individual bets
      const bets = betSelections.map((bet) => ({
        couple_id: couple.id,
        category_id: bet.categoryId,
        bet_value: bet.value,
        amount: bet.amount,
        contact_name: contactInfo.name,
        contact_email: contactInfo.email,
        contact_phone: contactInfo.phone,
        ticket_id: ticketId,
        status: "pending",
      }))

      const { error: betsError } = await supabase.from("bets").insert(bets)

      if (betsError) throw betsError

      await sendWelcomeEmailAction(ticketId, contactInfo.name, contactInfo.email, couple.name)

      setSubmitMessage(
        `Success! Your ticket ID is ${ticketId}. Please send $${totalAmount} to @${venmoUsername} on Venmo with the note "${ticketId}". You'll receive a confirmation email once payment is verified. Check your email for a welcome message with next steps!`,
      )

      // Reset form
      setContactInfo({ name: "", email: "", phone: "" })
      setBetSelections([])
      setVenmoUsername("")
    } catch (error) {
      console.error("Error submitting bets:", error)
      setSubmitMessage("Error submitting your bets. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderBetInput = (category: BetCategory, betSelection: BetSelection) => {
    switch (category.category_type) {
      case "date":
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !betSelection.value && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {betSelection.value ? format(new Date(betSelection.value), "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={betSelection.value ? new Date(betSelection.value) : undefined}
                onSelect={(date) => updateBetValue(category.id, date?.toISOString().split("T")[0])}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        )

      case "weight":
        return (
          <div className="flex items-center space-x-2">
            <Input
              type="number"
              step="0.1"
              min="4"
              max="12"
              placeholder="7.5"
              value={betSelection.value || ""}
              onChange={(e) => updateBetValue(category.id, Number.parseFloat(e.target.value))}
            />
            <span className="text-sm text-gray-500">lbs</span>
          </div>
        )

      case "time":
        return (
          <Input
            type="time"
            value={betSelection.value || ""}
            onChange={(e) => updateBetValue(category.id, e.target.value)}
          />
        )

      case "select":
        return (
          <Select value={betSelection.value || ""} onValueChange={(value) => updateBetValue(category.id, value)}>
            <SelectTrigger>
              <SelectValue placeholder="Choose an option" />
            </SelectTrigger>
            <SelectContent>
              {category.options?.map((option: string, index: number) => (
                <SelectItem key={index} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )

      default:
        return (
          <Input
            value={betSelection.value || ""}
            onChange={(e) => updateBetValue(category.id, e.target.value)}
            placeholder="Enter your prediction"
          />
        )
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-rose-800">
            <Users className="h-5 w-5" />
            <span>Your Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                required
                value={contactInfo.name}
                onChange={(e) => setContactInfo({ ...contactInfo, name: e.target.value })}
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                required
                value={contactInfo.email}
                onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                placeholder="john@example.com"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number (optional)</Label>
            <Input
              id="phone"
              type="tel"
              value={contactInfo.phone}
              onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
              placeholder="(555) 123-4567"
            />
          </div>
        </CardContent>
      </Card>

      {/* Betting Categories */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-rose-800">
            <Gift className="h-5 w-5" />
            <span>Make Your Predictions</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {categories.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No betting categories available at this time.</p>
          ) : (
            <>
              {/* Available Categories */}
              <div>
                <h3 className="font-semibold text-rose-700 mb-3">Available Categories:</h3>
                <div className="grid md:grid-cols-2 gap-3">
                  {categories
                    .filter((cat) => !betSelections.find((b) => b.categoryId === cat.id))
                    .map((category) => (
                      <Button
                        key={category.id}
                        type="button"
                        variant="outline"
                        className="h-auto p-4 text-left border-rose-200 hover:bg-rose-50 bg-transparent"
                        onClick={() => addBetSelection(category.id)}
                      >
                        <div>
                          <div className="font-medium text-rose-800">{category.name}</div>
                          <div className="text-sm text-rose-600">${category.bet_amount}</div>
                          {category.description && (
                            <div className="text-xs text-gray-500 mt-1">{category.description}</div>
                          )}
                        </div>
                      </Button>
                    ))}
                </div>
              </div>

              {/* Selected Bets */}
              {betSelections.length > 0 && (
                <div>
                  <h3 className="font-semibold text-rose-700 mb-3">Your Predictions:</h3>
                  <div className="space-y-4">
                    {betSelections.map((bet) => {
                      const category = categories.find((c) => c.id === bet.categoryId)!
                      return (
                        <Card key={bet.categoryId} className="border-rose-200">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <h4 className="font-medium text-rose-800">{category.name}</h4>
                                <p className="text-sm text-rose-600">${bet.amount}</p>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeBetSelection(bet.categoryId)}
                                className="text-red-500 hover:text-red-700"
                              >
                                Remove
                              </Button>
                            </div>
                            {renderBetInput(category, bet)}
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Payment Information */}
      {betSelections.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-rose-800">
              <DollarSign className="h-5 w-5" />
              <span>Payment Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-rose-50 p-4 rounded-lg">
              <div className="text-lg font-semibold text-rose-800 mb-2">Total Amount: ${totalAmount}</div>
              <p className="text-rose-600 text-sm">
                You will need to send this amount via Venmo after submitting your predictions.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="venmo">Admin's Venmo Username *</Label>
              <Input
                id="venmo"
                required
                value={venmoUsername}
                onChange={(e) => setVenmoUsername(e.target.value)}
                placeholder="@admin-venmo-username"
              />
              <p className="text-sm text-gray-500">This should be provided by the raffle administrator</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submit */}
      {betSelections.length > 0 && (
        <div className="text-center space-y-4">
          <Button
            type="submit"
            disabled={isSubmitting || !contactInfo.name || !contactInfo.email || !venmoUsername}
            size="lg"
            className="bg-rose-500 hover:bg-rose-600 text-white px-8 py-3 text-lg"
          >
            {isSubmitting ? "Submitting..." : `Submit Predictions ($${totalAmount})`}
          </Button>

          {submitMessage && (
            <div
              className={`p-4 rounded-lg ${
                submitMessage.includes("Success")
                  ? "bg-green-50 text-green-800 border border-green-200"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              {submitMessage}
            </div>
          )}
        </div>
      )}
    </form>
  )
}
