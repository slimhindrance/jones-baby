export const dynamic = "force-dynamic"
export const revalidate = 0

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import ImageSlideshow from "@/components/image-slideshow"
import CountdownTimer from "@/components/countdown-timer"
import Link from "next/link"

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

async function getAppConfig(): Promise<AppConfig> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/config`, {
      cache: "no-store",
    })
    if (!response.ok) throw new Error("Failed to fetch config")
    return await response.json()
  } catch (error) {
    console.error("Error loading app config:", error)
    return {
      app_name: "Baby Raffle",
      couple_names: "the newest arrival",
      expected_due_date: null,
      baby_born: false,
      birth_date: null,
      birth_time: null,
    }
  }
}

async function getAppStats(): Promise<AppStats> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/stats`, {
      cache: "no-store",
    })
    if (!response.ok) throw new Error("Failed to fetch stats")
    return await response.json()
  } catch (error) {
    console.error("Error loading app stats:", error)
    return {
      total_participants: 0,
      total_raised: 0,
      total_bets: 0,
    }
  }
}

async function getPhotos() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/photos`, {
      cache: "no-store",
    })
    if (!response.ok) throw new Error("Failed to fetch photos")
    return await response.json()
  } catch (error) {
    console.error("Error loading photos:", error)
    return []
  }
}

export default async function Home() {
  const [appConfig, appStats, photos] = await Promise.all([getAppConfig(), getAppStats(), getPhotos()])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-full">
              <span className="text-lg">👶</span>
            </div>
            <h1 className="text-xl font-serif font-bold text-foreground">{appConfig.app_name}</h1>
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
          <h2 className="text-3xl font-serif font-bold text-foreground mb-2">Welcome to the {appConfig.app_name}!</h2>
          <p className="text-lg text-muted-foreground">
            Place your bets and join the excitement for {appConfig.couple_names}
          </p>
        </div>

        {/* Countdown Timer */}
        <div className="mb-8">
          <CountdownTimer
            dueDate={appConfig.expected_due_date}
            coupleName={appConfig.couple_names}
            babyBorn={appConfig.baby_born}
            birthDate={appConfig.birth_date}
          />
        </div>

        {/* Image Slideshow */}
        <div className="mb-8">
          <ImageSlideshow photos={photos} coupleName={appConfig.couple_names} autoPlay={true} autoPlayInterval={5000} />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Participants</CardTitle>
              <span className="text-sm">👥</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{appStats.total_participants}</div>
              <p className="text-xs text-muted-foreground">People betting</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Raised</CardTitle>
              <span className="text-sm">💰</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${appStats.total_raised}</div>
              <p className="text-xs text-muted-foreground">From approved bets</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bets</CardTitle>
              <span className="text-sm">🏆</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{appStats.total_bets}</div>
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
