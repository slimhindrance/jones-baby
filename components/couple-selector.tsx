"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Heart } from "lucide-react"
import { format } from "date-fns"
import type { Couple } from "@/lib/database"

interface CoupleSelectorProps {
  couples: Couple[]
  selectedCouple: Couple | null
  onSelectCouple: (couple: Couple) => void
}

export default function CoupleSelector({ couples, selectedCouple, onSelectCouple }: CoupleSelectorProps) {
  if (couples.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-serif">No Active Raffles</CardTitle>
          <CardDescription>There are currently no active baby raffles to participate in.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (couples.length === 1 && !selectedCouple) {
    // Auto-select if there's only one couple
    onSelectCouple(couples[0])
    return null
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-serif font-bold text-center">Choose a Raffle</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {couples.map((couple) => (
          <Card
            key={couple.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedCouple?.id === couple.id ? "border-primary bg-primary/5" : ""
            }`}
            onClick={() => onSelectCouple(couple)}
          >
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                {couple.name}
              </CardTitle>
              {couple.description && <CardDescription>{couple.description}</CardDescription>}
            </CardHeader>
            <CardContent>
              {couple.due_date && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Due: {format(new Date(couple.due_date), "MMMM d, yyyy")}
                </div>
              )}
              <Button className="w-full mt-4" variant={selectedCouple?.id === couple.id ? "default" : "outline"}>
                {selectedCouple?.id === couple.id ? "Selected" : "Select This Raffle"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
