"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, DollarSign } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { BetCategory } from "@/lib/database"

interface BetCardProps {
  category: BetCategory
  onPlaceBet: (categoryId: string, betValue: any, amount: number) => Promise<void>
  userBet?: any
  isPlacingBet?: boolean
}

export default function BetCard({ category, onPlaceBet, userBet, isPlacingBet }: BetCardProps) {
  const [betValue, setBetValue] = useState<any>(null)
  const [date, setDate] = useState<Date>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!betValue && !date) return

    setIsSubmitting(true)
    try {
      const finalBetValue = category.category_type === "exact" && date ? format(date, "yyyy-MM-dd") : betValue

      await onPlaceBet(category.id, finalBetValue, category.bet_amount)
      setBetValue(null)
      setDate(undefined)
    } catch (error) {
      console.error("Error placing bet:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderBetInput = () => {
    switch (category.category_type) {
      case "multiple_choice":
        return (
          <RadioGroup value={betValue} onValueChange={setBetValue}>
            {category.options?.choices?.map((choice: string) => (
              <div key={choice} className="flex items-center space-x-2">
                <RadioGroupItem value={choice} id={choice} />
                <Label htmlFor={choice} className="cursor-pointer">
                  {choice}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )

      case "range":
        return (
          <div className="space-y-2">
            <Label htmlFor={`${category.id}-range`}>
              {category.name} ({category.options?.min} - {category.options?.max} {category.options?.unit})
            </Label>
            <Input
              id={`${category.id}-range`}
              type="number"
              min={category.options?.min}
              max={category.options?.max}
              step="0.1"
              value={betValue || ""}
              onChange={(e) => setBetValue(Number.parseFloat(e.target.value))}
              placeholder={`Enter ${category.name.toLowerCase()}`}
            />
          </div>
        )

      case "exact":
        if (category.name.toLowerCase().includes("date")) {
          return (
            <div className="space-y-2">
              <Label>Select Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                    disabled={(date) => {
                      const earliest = new Date(category.options?.earliest || "2024-01-01")
                      const latest = new Date(category.options?.latest || "2024-12-31")
                      return date < earliest || date > latest
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
          )
        }
        return (
          <Input
            type="text"
            value={betValue || ""}
            onChange={(e) => setBetValue(e.target.value)}
            placeholder={`Enter ${category.name.toLowerCase()}`}
          />
        )

      default:
        return null
    }
  }

  if (userBet) {
    return (
      <Card className="border-accent/20 bg-accent/5">
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center justify-between">
            {category.name}
            <span className="text-sm font-normal text-accent">Bet Placed</span>
          </CardTitle>
          <CardDescription>{category.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Your bet:</span>
              <span className="font-medium">
                {typeof userBet.bet_value === "string" ? userBet.bet_value : JSON.stringify(userBet.bet_value)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Amount:</span>
              <span className="font-medium">${userBet.amount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Status:</span>
              <span
                className={cn(
                  "text-sm font-medium capitalize",
                  userBet.status === "paid" ? "text-green-600" : "text-yellow-600",
                )}
              >
                {userBet.status}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-serif flex items-center justify-between">
          {category.name}
          <div className="flex items-center text-sm font-normal text-muted-foreground">
            <DollarSign className="h-4 w-4 mr-1" />
            {category.bet_amount}
          </div>
        </CardTitle>
        <CardDescription>{category.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {renderBetInput()}

        <Button
          onClick={handleSubmit}
          disabled={(!betValue && !date) || isSubmitting || isPlacingBet}
          className="w-full"
        >
          {isSubmitting ? "Placing Bet..." : `Place Bet ($${category.bet_amount})`}
        </Button>
      </CardContent>
    </Card>
  )
}
