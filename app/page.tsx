import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Baby, Users, Trophy, DollarSign } from "lucide-react"
import ImageSlideshow from "@/components/image-slideshow"
import Link from "next/link"

const mockCouple = {
  id: "1",
  name: "Sarah & Mike Johnson",
  due_date: "2024-03-15",
  is_active: true,
  created_at: new Date().toISOString(),
}

const mockImages = [
  {
    id: "1",
    couple_id: "1",
    image_url: "/expecting-couple-photo-1.png",
    caption: "Our first ultrasound appointment - so exciting!",
    display_order: 1,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    couple_id: "1",
    image_url: "/expecting-couple-photo-2.png",
    caption: "Baby shower preparations",
    display_order: 2,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "3",
    couple_id: "1",
    image_url: "/expecting-couple-photo-3.png",
    caption: "Getting the nursery ready!",
    display_order: 3,
    is_active: true,
    created_at: new Date().toISOString(),
  },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-full">
              <Baby className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-xl font-serif font-bold text-foreground">Baby Raffle</h1>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/admin">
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
          <h2 className="text-3xl font-serif font-bold text-foreground mb-2">Welcome to the Baby Raffle!</h2>
          <p className="text-lg text-muted-foreground">
            Place your bets and join the excitement for the newest arrival
          </p>
        </div>

        {/* Image Slideshow */}
        <div className="mb-8">
          <ImageSlideshow images={mockImages} coupleName={mockCouple.name} autoPlay={true} autoPlayInterval={5000} />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Raffles</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1</div>
              <p className="text-xs text-muted-foreground">{mockCouple.name}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pot</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$245</div>
              <p className="text-xs text-muted-foreground">Across all categories</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Participants</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-muted-foreground">People betting</p>
            </CardContent>
          </Card>
        </div>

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
