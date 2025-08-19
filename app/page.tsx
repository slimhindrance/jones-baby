import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import CountdownTimer from "@/components/countdown-timer"
import ImageSlideshow from "@/components/image-slideshow"
import RaffleStats from "@/components/raffle-stats"
import Link from "next/link"
import { Heart, Gift } from "lucide-react"
import type { Couple, CoupleImage, Ticket } from "@/lib/supabase/database.types"

export default async function HomePage() {
  const supabase = createClient()

  // Get the active couple (assuming one active couple at a time)
  const { data: couple } = (await supabase.from("couples").select("*").eq("is_active", true).single()) as {
    data: Couple | null
  }

  if (!couple) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center text-rose-800">No Active Raffle</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-gray-600">
              There is no active baby raffle at this time. Please check back later!
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Get couple images for slideshow
  const { data: images } = (await supabase
    .from("couple_images")
    .select("*")
    .eq("couple_id", couple.id)
    .eq("is_active", true)
    .order("display_order")) as { data: CoupleImage[] | null }

  // Get statistics
  const { data: tickets } = (await supabase.from("tickets").select("*").eq("couple_id", couple.id)) as {
    data: Ticket[] | null
  }

  const { data: confirmedBets } = (await supabase
    .from("bets")
    .select("amount")
    .eq("couple_id", couple.id)
    .eq("status", "confirmed")) as { data: { amount: number }[] | null }

  const totalParticipants = tickets?.length || 0
  const totalRaised = confirmedBets?.reduce((sum, bet) => sum + bet.amount, 0) || 0
  const totalPot = totalRaised * 0.5 // 50% goes to winners

  // Calculate days left
  const daysLeft = couple.due_date
    ? Math.max(0, Math.ceil((new Date(couple.due_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
    : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-rose-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Heart className="h-6 w-6 text-rose-500" />
              <h1 className="text-xl font-semibold text-rose-800">Baby Raffle Pool</h1>
            </div>
            <nav className="flex items-center space-x-4">
              <Link href="/rules" className="text-rose-600 hover:text-rose-800 transition-colors">
                Rules
              </Link>
              <Link href="/admin" className="text-rose-600 hover:text-rose-800 transition-colors">
                Admin
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-bold text-rose-800">{couple.name}</h2>
          {couple.description && <p className="text-lg text-rose-600 max-w-2xl mx-auto">{couple.description}</p>}
        </div>

        {/* Countdown Timer */}
        {couple.due_date && <CountdownTimer dueDate={couple.due_date} />}

        {/* Image Slideshow */}
        <ImageSlideshow images={images || []} />

        {/* Statistics */}
        <RaffleStats
          totalParticipants={totalParticipants}
          totalRaised={totalRaised}
          totalPot={totalPot}
          daysLeft={daysLeft}
        />

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-rose-200">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-rose-800 flex items-center justify-center space-x-2">
              <Gift className="h-6 w-6" />
              <span>Join the Baby Pool!</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-rose-700 text-lg">Make your predictions about the baby's arrival and win prizes!</p>
            <p className="text-rose-600">50% of all proceeds go to the winners, 50% goes to help the new family.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-rose-500 hover:bg-rose-600 text-white px-8 py-3 text-lg">
                <Link href="/bet">Place Your Bets</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-rose-300 text-rose-700 hover:bg-rose-50 px-8 py-3 text-lg bg-transparent"
              >
                <Link href="/rules">Learn How to Play</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* How It Works */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-white/60 border-rose-100">
            <CardHeader>
              <CardTitle className="text-rose-800 text-center">1. Make Predictions</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-rose-600">Choose your predictions for birth date, weight, time, and more!</p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 border-rose-100">
            <CardHeader>
              <CardTitle className="text-rose-800 text-center">2. Pay via Venmo</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-rose-600">Send your entry fee through Venmo and get a confirmation receipt.</p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 border-rose-100">
            <CardHeader>
              <CardTitle className="text-rose-800 text-center">3. Win Prizes</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-rose-600">Closest predictions win their share of the 50/50 prize pool!</p>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-rose-100 mt-16">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center">
          <p className="text-rose-600">
            Made with <Heart className="h-4 w-4 inline text-rose-500" /> for growing families
          </p>
        </div>
      </footer>
    </div>
  )
}
