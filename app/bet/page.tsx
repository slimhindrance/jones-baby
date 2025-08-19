import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import BettingForm from "@/components/betting-form"
import { Heart, ArrowLeft } from "lucide-react"
import Link from "next/link"
import type { Couple, BetCategory } from "@/lib/supabase/database.types"

export default async function BetPage() {
  const supabase = createClient()

  // Get the active couple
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
            <p className="text-center text-gray-600">There is no active baby raffle at this time.</p>
            <Link href="/" className="block text-center mt-4 text-rose-600 hover:text-rose-800">
              ← Back to Home
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Get betting categories
  const { data: categories } = (await supabase
    .from("bet_categories")
    .select("*")
    .eq("couple_id", couple.id)
    .eq("is_active", true)
    .order("popularity_score", { ascending: false })) as { data: BetCategory[] | null }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-rose-100">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2 text-rose-600 hover:text-rose-800 transition-colors">
              <ArrowLeft className="h-5 w-5" />
              <span>Back to Home</span>
            </Link>
            <div className="flex items-center space-x-2">
              <Heart className="h-6 w-6 text-rose-500" />
              <h1 className="text-xl font-semibold text-rose-800">Place Your Bets</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-rose-800 mb-2">{couple.name} Baby Pool</h2>
          <p className="text-rose-600 text-lg">Make your predictions and join the fun!</p>
        </div>

        <BettingForm couple={couple} categories={categories || []} />
      </main>
    </div>
  )
}
