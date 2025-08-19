"use client"

import { useState, useEffect } from "react"

interface CountdownTimerProps {
  dueDate: string
}

export default function CountdownTimer({ dueDate }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  })

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(dueDate) - +new Date()

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        })
      }
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(timer)
  }, [dueDate])

  return (
    <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl p-6 shadow-lg border border-rose-100">
      <h2 className="text-2xl font-semibold text-rose-800 mb-4 text-center">Baby Arrival Countdown</h2>
      <div className="grid grid-cols-4 gap-4 text-center">
        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="text-2xl font-bold text-rose-600">{timeLeft.days}</div>
          <div className="text-sm text-rose-500">Days</div>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="text-2xl font-bold text-rose-600">{timeLeft.hours}</div>
          <div className="text-sm text-rose-500">Hours</div>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="text-2xl font-bold text-rose-600">{timeLeft.minutes}</div>
          <div className="text-sm text-rose-500">Minutes</div>
        </div>
        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="text-2xl font-bold text-rose-600">{timeLeft.seconds}</div>
          <div className="text-sm text-rose-500">Seconds</div>
        </div>
      </div>
    </div>
  )
}
