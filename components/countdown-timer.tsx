"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface CountdownTimerProps {
  dueDate: string | null
  babyBorn?: boolean
  birthDate?: string | null
  coupleName?: string
}

interface TimeRemaining {
  days: number
  hours: number
  minutes: number
  seconds: number
  isOverdue: boolean
}

export default function CountdownTimer({ dueDate, babyBorn = false, birthDate, coupleName }: CountdownTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!dueDate || babyBorn) return

    const calculateTimeRemaining = () => {
      const now = new Date().getTime()
      const due = new Date(dueDate).getTime()
      const difference = due - now

      if (difference > 0) {
        // Time remaining until due date
        const days = Math.floor(difference / (1000 * 60 * 60 * 24))
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((difference % (1000 * 60)) / 1000)

        setTimeRemaining({ days, hours, minutes, seconds, isOverdue: false })
      } else {
        // Overdue
        const overdueDifference = Math.abs(difference)
        const days = Math.floor(overdueDifference / (1000 * 60 * 60 * 24))
        const hours = Math.floor((overdueDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const minutes = Math.floor((overdueDifference % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((overdueDifference % (1000 * 60)) / 1000)

        setTimeRemaining({ days, hours, minutes, seconds, isOverdue: true })
      }
    }

    calculateTimeRemaining()
    const interval = setInterval(calculateTimeRemaining, 1000)

    return () => clearInterval(interval)
  }, [dueDate, babyBorn])

  if (!mounted) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Loading countdown...</div>
        </CardContent>
      </Card>
    )
  }

  if (babyBorn) {
    return (
      <Card className="w-full max-w-2xl mx-auto border-green-200 bg-green-50">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-green-100 p-4 rounded-full">
              <span className="text-4xl">🍼</span>
            </div>
          </div>
          <CardTitle className="font-serif text-2xl text-green-800">Baby Has Arrived!</CardTitle>
          <CardDescription className="text-green-700">
            {coupleName ? `Congratulations to ${coupleName}!` : "Congratulations!"}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          {birthDate && (
            <div className="space-y-2">
              <Badge className="bg-green-100 text-green-800 text-lg px-4 py-2">
                Born: {new Date(birthDate).toLocaleDateString()}
              </Badge>
              <p className="text-sm text-green-700">Winners will be announced soon!</p>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  if (!dueDate) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="font-serif">Baby Raffle</CardTitle>
          <CardDescription>Due date will be announced soon</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (!timeRemaining) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Calculating countdown...</div>
        </CardContent>
      </Card>
    )
  }

  const { days, hours, minutes, seconds, isOverdue } = timeRemaining

  return (
    <Card
      className={`w-full max-w-2xl mx-auto ${isOverdue ? "border-red-200 bg-red-50" : "border-blue-200 bg-blue-50"}`}
    >
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className={`p-4 rounded-full ${isOverdue ? "bg-red-100" : "bg-blue-100"}`}>
            <span className="text-4xl">{isOverdue ? "⏰" : "👶"}</span>
          </div>
        </div>
        <CardTitle className={`font-serif text-2xl ${isOverdue ? "text-red-800" : "text-blue-800"}`}>
          {isOverdue ? "Baby is Overdue!" : "Baby Arriving Soon!"}
        </CardTitle>
        <CardDescription className={isOverdue ? "text-red-700" : "text-blue-700"}>
          {isOverdue
            ? `Due date was ${new Date(dueDate).toLocaleDateString()}`
            : `Expected due date: ${new Date(dueDate).toLocaleDateString()}`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className={`p-4 rounded-lg ${isOverdue ? "bg-red-100" : "bg-blue-100"}`}>
            <div className={`text-3xl font-bold ${isOverdue ? "text-red-800" : "text-blue-800"}`}>{days}</div>
            <div className={`text-sm ${isOverdue ? "text-red-600" : "text-blue-600"}`}>Days</div>
          </div>
          <div className={`p-4 rounded-lg ${isOverdue ? "bg-red-100" : "bg-blue-100"}`}>
            <div className={`text-3xl font-bold ${isOverdue ? "text-red-800" : "text-blue-800"}`}>{hours}</div>
            <div className={`text-sm ${isOverdue ? "text-red-600" : "text-blue-600"}`}>Hours</div>
          </div>
          <div className={`p-4 rounded-lg ${isOverdue ? "bg-red-100" : "bg-blue-100"}`}>
            <div className={`text-3xl font-bold ${isOverdue ? "text-red-800" : "text-blue-800"}`}>{minutes}</div>
            <div className={`text-sm ${isOverdue ? "text-red-600" : "text-blue-600"}`}>Minutes</div>
          </div>
          <div className={`p-4 rounded-lg ${isOverdue ? "bg-red-100" : "bg-blue-100"}`}>
            <div className={`text-3xl font-bold ${isOverdue ? "text-red-800" : "text-blue-800"}`}>{seconds}</div>
            <div className={`text-sm ${isOverdue ? "text-red-600" : "text-blue-600"}`}>Seconds</div>
          </div>
        </div>
        <div className="text-center mt-6">
          <p className={`text-sm ${isOverdue ? "text-red-700" : "text-blue-700"}`}>
            {isOverdue
              ? "The baby could arrive any moment now! Place your bets while you still can."
              : "Don't miss out - place your bets before the baby arrives!"}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
