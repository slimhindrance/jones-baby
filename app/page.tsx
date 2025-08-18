export const dynamic = "force-dynamic"
export const revalidate = 0
;("use client")

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import ImageSlideshow from "@/components/image-slideshow"
import CountdownTimer from "@/components/countdown-timer"
import Link from "next/link"
import type { Photo } from "@/lib/images"

interface AppConfig {
  app_name: string
  couple_names: string
  expected_due_date: string | null
  baby_born: boolean
  birth_date: string | null
  birth_time: string | null
}

interface AppStats {
  total_participants: number
  total_raised: number
  total_bets: number
}

export default function Home() {
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null)
  const [appStats, setAppStats] = useState<AppStats | null>(null)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadAppData()
  }, [])

  const loadAppData = async () => {
    try {
      setIsLoading(true)

      // Load app configuration
      const configResponse = await fetch("/api/config")
      const configData = await configResponse.json()
      setAppConfig(configData)

      // Load app statistics
      const statsResponse = await fetch("/api/stats")
      const statsData = await statsResponse.json()
      setAppStats(statsData)

      // Load photos
      const photosResponse = await fetch("/api/photos")
      const photosData = await photosResponse.json()
      setPhotos(photosData)
    } catch (error) {
      console.error("Error loading app data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <span className="text-4xl animate-pulse">👶</span>
          <p className="text-muted-foreground mt-4">Loading baby raffle...</p>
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
            <div className="bg-primary/10 p-2 rounded-full">
              <span className="text-lg">👶</span>
            </div>
            <h1 className="text-xl font-serif font-bold text-foreground">{appConfig?.app_name || "Baby Raffle"}</h1>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/admin/login">
              <Button variant="outline" size="sm">
                Admin Login
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-2">
            Welcome to the {appConfig?.app_name || "Baby Raffle"}!
          </h2>
          <p className="text-lg text-muted-foreground">
            Place your bets and join the excitement for {appConfig?.couple_names || "the newest arrival"}
          </p>
        </div>

        {/* Countdown Timer */}
        <div className="mb-8">
          <CountdownTimer
            dueDate={appConfig?.expected_due_date || null}
            coupleName={appConfig?.couple_names}
            babyBorn={appConfig?.baby_born || false}
            birthDate={appConfig?.birth_date}
          />
        </div>

        {/* Image Slideshow */}
        <div className="mb-8">
          <ImageSlideshow
            photos={photos}
            coupleName={appConfig?.couple_names}
            autoPlay={true}
            autoPlayInterval={5000}
          />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Participants</CardTitle>
              <span className="text-sm">👥</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{appStats?.total_participants || 0}</div>
              <p className="text-xs text-muted-foreground">People betting</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Raised</CardTitle>
              <span className="text-sm">💰</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${appStats?.total_raised || 0}</div>
              <p className="text-xs text-muted-foreground">From approved bets</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bets</CardTitle>
              <span className="text-sm">🏆</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{appStats?.total_bets || 0}</div>
              <p className="text-xs text-muted-foreground">Bets placed</p>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <Card className="text-center">
          <CardHeader>
            <CardTitle className="font-serif">Ready to Place Your Bets?</CardTitle>
            <CardDescription>
              Join the excitement and place your bets on birth weight, date, time, gender, and more!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/bets">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                Place Your Bets Now
              </Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
