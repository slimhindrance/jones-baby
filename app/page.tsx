import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Heart, Gift, Users, DollarSign, Calendar, Trophy } from "lucide-react"

export default function HomePage() {
  // Mock data for frontend demo
  const couple = {
    name: "Sarah & Mike's Baby Pool",
    description:
      "Join us in celebrating the upcoming arrival of our little bundle of joy! Make your predictions and help us raise funds for baby essentials.",
    due_date: "2024-06-15",
  }

  const stats = {
    totalParticipants: 47,
    totalRaised: 1420,
    totalPot: 710,
    daysLeft: 28,
  }

  const mockImages = ["/pregnant-couple-hands.png", "/baby-ultrasound.png", "/baby-nursery.png"]

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm border-b border-amber-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-2 rounded-full">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                Baby Raffle Pool
              </h1>
            </div>
            <nav className="flex items-center space-x-6">
              <Link href="/rules" className="text-amber-700 hover:text-amber-900 font-medium transition-colors">
                Rules
              </Link>
              <Link href="/admin" className="text-amber-700 hover:text-amber-900 font-medium transition-colors">
                Admin
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-12">
        {/* Hero Section */}
        <div className="text-center space-y-6">
          <h2 className="text-5xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
            {couple.name}
          </h2>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed font-serif">{couple.description}</p>
        </div>

        {/* Countdown Timer */}
        <Card className="bg-gradient-to-r from-amber-100 to-orange-100 border-amber-300 shadow-lg">
          <CardContent className="py-8">
            <div className="text-center space-y-4">
              <h3 className="text-2xl font-bold text-amber-800 flex items-center justify-center gap-2">
                <Calendar className="h-6 w-6" />
                Baby Arrives In
              </h3>
              <div className="flex justify-center items-center space-x-8">
                <div className="text-center">
                  <div className="text-4xl font-bold text-amber-700">{stats.daysLeft}</div>
                  <div className="text-amber-600 font-medium">Days</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-amber-700">12</div>
                  <div className="text-amber-600 font-medium">Hours</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-amber-700">34</div>
                  <div className="text-amber-600 font-medium">Minutes</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Image Slideshow */}
        <Card className="overflow-hidden shadow-xl">
          <div className="relative h-96 bg-gradient-to-r from-amber-200 to-orange-200">
            <img src={mockImages[0] || "/placeholder.svg"} alt="Happy couple" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
              {mockImages.map((_, index) => (
                <div key={index} className={`w-3 h-3 rounded-full ${index === 0 ? "bg-white" : "bg-white/50"}`}></div>
              ))}
            </div>
          </div>
        </Card>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <Card className="bg-white/80 border-amber-200 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6 text-center">
              <Users className="h-8 w-8 text-amber-600 mx-auto mb-2" />
              <div className="text-3xl font-bold text-amber-700">{stats.totalParticipants}</div>
              <div className="text-amber-600 font-medium">Participants</div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 border-amber-200 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6 text-center">
              <DollarSign className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-3xl font-bold text-green-700">${stats.totalRaised}</div>
              <div className="text-green-600 font-medium">Total Raised</div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 border-amber-200 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6 text-center">
              <Trophy className="h-8 w-8 text-pink-600 mx-auto mb-2" />
              <div className="text-3xl font-bold text-pink-700">${stats.totalPot}</div>
              <div className="text-pink-600 font-medium">Prize Pool</div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 border-amber-200 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6 text-center">
              <Calendar className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <div className="text-3xl font-bold text-orange-700">{stats.daysLeft}</div>
              <div className="text-orange-600 font-medium">Days Left</div>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-amber-100 via-orange-100 to-pink-100 border-amber-300 shadow-xl">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-3xl font-bold text-amber-800 flex items-center justify-center space-x-3">
              <Gift className="h-8 w-8" />
              <span>Join the Baby Pool!</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <p className="text-xl text-amber-700 font-serif">
              Make your predictions about the baby's arrival and win amazing prizes!
            </p>
            <p className="text-lg text-amber-600">
              50% of all proceeds go to the winners, 50% goes to help the new family.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-10 py-4 text-lg font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                <Link href="/bet">Place Your Bets Now</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-2 border-amber-400 text-amber-700 hover:bg-amber-50 px-10 py-4 text-lg font-semibold bg-white/80"
              >
                <Link href="/rules">Learn How to Play</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* How It Works */}
        <div className="space-y-6">
          <h3 className="text-3xl font-bold text-center text-amber-800">How It Works</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-white/90 border-amber-200 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
              <CardHeader className="text-center pb-4">
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-white">1</span>
                </div>
                <CardTitle className="text-xl text-amber-800">Make Predictions</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-amber-700 font-serif">
                  Choose your predictions for birth date, weight, time, length, and more exciting categories!
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/90 border-amber-200 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
              <CardHeader className="text-center pb-4">
                <div className="bg-gradient-to-r from-pink-500 to-rose-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-white">2</span>
                </div>
                <CardTitle className="text-xl text-amber-800">Pay via Venmo</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-amber-700 font-serif">
                  Send your entry fee through Venmo and get an instant confirmation receipt via email.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/90 border-amber-200 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
              <CardHeader className="text-center pb-4">
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-white">3</span>
                </div>
                <CardTitle className="text-xl text-amber-800">Win Prizes</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-amber-700 font-serif">
                  Closest predictions win their share of the 50/50 prize pool when baby arrives!
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/90 backdrop-blur-sm border-t border-amber-200 mt-16">
        <div className="max-w-6xl mx-auto px-4 py-8 text-center">
          <p className="text-amber-700 font-serif text-lg">
            Made with <Heart className="h-5 w-5 inline text-pink-500" /> for growing families
          </p>
        </div>
      </footer>
    </div>
  )
}
