import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Heart, ArrowLeft, Trophy, DollarSign, Users, Calendar } from "lucide-react"
import Link from "next/link"

export default function RulesPage() {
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
              <h1 className="text-xl font-semibold text-rose-800">How to Play</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-rose-800 mb-2">Baby Pool Rules & How to Win</h2>
          <p className="text-rose-600 text-lg">Everything you need to know about playing and winning!</p>
        </div>

        {/* How It Works */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-rose-800">
              <Users className="h-5 w-5" />
              <span>How It Works</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-rose-600 font-bold text-lg">1</span>
                </div>
                <h3 className="font-semibold text-rose-800">Make Predictions</h3>
                <p className="text-rose-600 text-sm">
                  Choose your predictions for various baby-related categories like birth date, weight, and time.
                </p>
              </div>
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-rose-600 font-bold text-lg">2</span>
                </div>
                <h3 className="font-semibold text-rose-800">Pay Entry Fee</h3>
                <p className="text-rose-600 text-sm">
                  Send your entry fee via Venmo using your unique ticket ID as the payment note.
                </p>
              </div>
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-rose-600 font-bold text-lg">3</span>
                </div>
                <h3 className="font-semibold text-rose-800">Win Prizes</h3>
                <p className="text-rose-600 text-sm">
                  When the baby arrives, the closest predictions in each category win their share of the prize pool!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prize Structure */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-rose-800">
              <Trophy className="h-5 w-5" />
              <span>Prize Structure (50/50 Split)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h3 className="font-semibold text-green-800 mb-2">50% to Winners</h3>
                <p className="text-green-700 text-sm">
                  Half of all entry fees go into the prize pool, distributed among winners in each category.
                </p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-800 mb-2">50% to Family</h3>
                <p className="text-blue-700 text-sm">
                  The other half goes directly to the new family to help with baby expenses.
                </p>
              </div>
            </div>

            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
              <h4 className="font-semibold text-amber-800 mb-2">How Winners Are Determined:</h4>
              <ul className="text-amber-700 text-sm space-y-1">
                <li>
                  • <strong>Birth Date:</strong> Closest to actual birth date wins
                </li>
                <li>
                  • <strong>Birth Weight:</strong> Closest to actual weight wins
                </li>
                <li>
                  • <strong>Birth Time:</strong> Closest to actual time wins
                </li>
                <li>
                  • <strong>Other Categories:</strong> Exact matches or closest predictions win
                </li>
                <li>
                  • <strong>Ties:</strong> Prize money is split equally among tied winners
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Betting Categories */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-rose-800">
              <Calendar className="h-5 w-5" />
              <span>Common Betting Categories</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="border-l-4 border-rose-300 pl-4">
                  <h4 className="font-semibold text-rose-800">Birth Date</h4>
                  <p className="text-rose-600 text-sm">Predict the exact date the baby will be born</p>
                </div>
                <div className="border-l-4 border-rose-300 pl-4">
                  <h4 className="font-semibold text-rose-800">Birth Weight</h4>
                  <p className="text-rose-600 text-sm">Guess the baby's weight in pounds and ounces</p>
                </div>
                <div className="border-l-4 border-rose-300 pl-4">
                  <h4 className="font-semibold text-rose-800">Birth Time</h4>
                  <p className="text-rose-600 text-sm">Predict what time of day the baby will arrive</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="border-l-4 border-rose-300 pl-4">
                  <h4 className="font-semibold text-rose-800">Baby's Length</h4>
                  <p className="text-rose-600 text-sm">Guess how long the baby will be in inches</p>
                </div>
                <div className="border-l-4 border-rose-300 pl-4">
                  <h4 className="font-semibold text-rose-800">Hair Color</h4>
                  <p className="text-rose-600 text-sm">Predict the baby's hair color at birth</p>
                </div>
                <div className="border-l-4 border-rose-300 pl-4">
                  <h4 className="font-semibold text-rose-800">Eye Color</h4>
                  <p className="text-rose-600 text-sm">Guess the baby's eye color</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Important Rules */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-rose-800">
              <DollarSign className="h-5 w-5" />
              <span>Important Rules</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-rose-400 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-rose-700">
                  <strong>Payment Required:</strong> Your predictions are only valid after payment is confirmed by the
                  administrator.
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-rose-400 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-rose-700">
                  <strong>Unique Predictions:</strong> Each prediction must be unique - no two people can have the exact
                  same prediction in a category.
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-rose-400 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-rose-700">
                  <strong>Deadline:</strong> All predictions must be submitted and paid for before the baby's actual
                  arrival.
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-rose-400 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-rose-700">
                  <strong>Winner Notification:</strong> Winners will be contacted via email after the baby's arrival and
                  official measurements are recorded.
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-rose-400 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-rose-700">
                  <strong>Prize Distribution:</strong> Prizes will be distributed via Venmo within 7 days of the baby's
                  arrival.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center">
          <Button asChild size="lg" className="bg-rose-500 hover:bg-rose-600 text-white px-8 py-3 text-lg">
            <Link href="/bet">Ready to Play? Place Your Bets!</Link>
          </Button>
        </div>
      </main>
    </div>
  )
}
