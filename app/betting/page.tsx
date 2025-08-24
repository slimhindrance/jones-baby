"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Calendar, Ruler, Baby, Users, Trophy } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface PredictionData {
  birthDate: string
  birthTime: string
  weight: string
  length: string
  headCircumference: string
  gender: string
  eyeColor: string
  hairColor: string
  looksLike: string
}

const predictionCards = [
  {
    id: "datetime",
    title: "Birth Date & Time",
    description: "When will the little one arrive?",
    icon: <Calendar className="h-6 w-6" />,
    color: "bg-primary/10 text-primary",
  },
  {
    id: "measurements",
    title: "Size Predictions",
    description: "Weight, length, and head circumference",
    icon: <Ruler className="h-6 w-6" />,
    color: "bg-accent/10 text-accent",
  },
  {
    id: "appearance",
    title: "Baby's Look",
    description: "Gender, eye color, and hair color",
    icon: <Baby className="h-6 w-6" />,
    color: "bg-secondary/10 text-secondary",
  },
  {
    id: "family",
    title: "Family Resemblance",
    description: "Who will baby look like more?",
    icon: <Users className="h-6 w-6" />,
    color: "bg-chart-4/10 text-chart-4",
  },
]

export default function BettingPage() {
  const router = useRouter()
  const [userData, setUserData] = useState<any>(null)
  const [currentCard, setCurrentCard] = useState(0)
  const [predictions, setPredictions] = useState<PredictionData>({
    birthDate: "",
    birthTime: "",
    weight: "",
    length: "",
    headCircumference: "",
    gender: "",
    eyeColor: "",
    hairColor: "",
    looksLike: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    // Get user data from localStorage
    const storedUser = localStorage.getItem("raffleUser")
    if (storedUser) {
      setUserData(JSON.parse(storedUser))
    } else {
      // Redirect to register if no user data
      router.push("/register")
    }
  }, [router])

  const handleInputChange = (field: keyof PredictionData, value: string) => {
    setPredictions((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)

    try {
      const submissionData = {
        ...userData,
        ...predictions,
      }

      const response = await fetch("/api/predictions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submissionData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to submit predictions")
      }

      // Store the prediction ID for confirmation page
      localStorage.setItem("predictionId", result.data.id)
      localStorage.setItem("rafflePredictions", JSON.stringify({
        user: userData,
        predictions,
        submittedAt: result.data.submittedAt,
        id: result.data.id,
        approved: result.data.approved
      }))

      // Navigate to confirmation page
      router.push("/confirmation")
    } catch (error) {
      console.error("Error submitting predictions:", error)
      alert("Failed to submit predictions. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const isFormComplete = () => {
    return Object.values(predictions).every((value) => value.trim() !== "")
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <Link
              href="/register"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Registration
            </Link>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Welcome back,</p>
              <p className="font-semibold text-foreground">{userData.name}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Welcome Section */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="rounded-full bg-primary/10 p-6">
                <Trophy className="h-12 w-12 text-primary" />
              </div>
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">Make Your Predictions!</h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              Time to put your intuition to the test! Make your best guesses about our little one's arrival details. The
              closest predictions win amazing prizes!
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="flex justify-center mb-8">
            <div className="flex gap-2">
              {predictionCards.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 w-8 rounded-full transition-colors ${
                    index <= currentCard ? "bg-primary" : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Prediction Cards */}
          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            {/* Date & Time Card */}
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className={`rounded-full p-3 ${predictionCards[0].color}`}>
                    <Calendar className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="font-serif text-xl">Birth Date & Time</CardTitle>
                    <CardDescription>When will the little one arrive?</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="birthDate">Birth Date</Label>
                  <Input
                    id="birthDate"
                    type="date"
                    value={predictions.birthDate}
                    onChange={(e) => handleInputChange("birthDate", e.target.value)}
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="birthTime">Birth Time</Label>
                  <Input
                    id="birthTime"
                    type="time"
                    value={predictions.birthTime}
                    onChange={(e) => handleInputChange("birthTime", e.target.value)}
                    className="h-12"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Measurements Card */}
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className={`rounded-full p-3 ${predictionCards[1].color}`}>
                    <Ruler className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="font-serif text-xl">Size Predictions</CardTitle>
                    <CardDescription>Weight, length, and head circumference</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (lbs oz)</Label>
                  <Input
                    id="weight"
                    placeholder="e.g., 7 lbs 8 oz"
                    value={predictions.weight}
                    onChange={(e) => handleInputChange("weight", e.target.value)}
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="length">Length (inches)</Label>
                  <Input
                    id="length"
                    placeholder="e.g., 20 inches"
                    value={predictions.length}
                    onChange={(e) => handleInputChange("length", e.target.value)}
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="headCircumference">Head Circumference (inches)</Label>
                  <Input
                    id="headCircumference"
                    placeholder="e.g., 14 inches"
                    value={predictions.headCircumference}
                    onChange={(e) => handleInputChange("headCircumference", e.target.value)}
                    className="h-12"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Appearance Card */}
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className={`rounded-full p-3 ${predictionCards[2].color}`}>
                    <Baby className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="font-serif text-xl">Baby's Appearance</CardTitle>
                    <CardDescription>Gender, eye color, and hair color</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select value={predictions.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="boy">Boy</SelectItem>
                      <SelectItem value="girl">Girl</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eyeColor">Eye Color</Label>
                  <Select value={predictions.eyeColor} onValueChange={(value) => handleInputChange("eyeColor", value)}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select eye color" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="brown">Brown</SelectItem>
                      <SelectItem value="blue">Blue</SelectItem>
                      <SelectItem value="green">Green</SelectItem>
                      <SelectItem value="hazel">Hazel</SelectItem>
                      <SelectItem value="gray">Gray</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hairColor">Hair Color</Label>
                  <Select
                    value={predictions.hairColor}
                    onValueChange={(value) => handleInputChange("hairColor", value)}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select hair color" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blonde">Blonde</SelectItem>
                      <SelectItem value="brown">Brown</SelectItem>
                      <SelectItem value="black">Black</SelectItem>
                      <SelectItem value="red">Red</SelectItem>
                      <SelectItem value="bald">Bald</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Family Resemblance Card */}
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className={`rounded-full p-3 ${predictionCards[3].color}`}>
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="font-serif text-xl">Family Resemblance</CardTitle>
                    <CardDescription>Who will baby look like more?</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="looksLike">Baby will look more like...</Label>
                  <Select
                    value={predictions.looksLike}
                    onValueChange={(value) => handleInputChange("looksLike", value)}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select resemblance" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mom">Mom (Sarah)</SelectItem>
                      <SelectItem value="dad">Dad (Mike)</SelectItem>
                      <SelectItem value="equal">Equal mix of both</SelectItem>
                      <SelectItem value="grandparents">The grandparents</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Submit Section */}
          <div className="text-center">
            <Card className="max-w-md mx-auto shadow-lg">
              <CardContent className="pt-6">
                <div className="flex justify-center mb-4">
                  <div className="rounded-full bg-primary/10 p-4">
                    <Trophy className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <h3 className="font-serif text-xl font-semibold mb-2">Ready to Submit?</h3>
                <p className="text-muted-foreground mb-6">
                  Double-check your predictions - you can't change them once submitted!
                </p>
                <Button
                  onClick={handleSubmit}
                  size="lg"
                  className="w-full h-12 text-lg"
                  disabled={!isFormComplete() || isSubmitting}
                >
                  {isSubmitting ? "Submitting Predictions..." : "Submit My Predictions"}
                </Button>
                {!isFormComplete() && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Please fill in all fields to submit your predictions
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
