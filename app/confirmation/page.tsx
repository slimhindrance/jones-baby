"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Home, Share2, Calendar, Ruler, Baby, Users, Clock, AlertCircle } from "lucide-react"
import Link from "next/link"

export default function ConfirmationPage() {
  const [submissionData, setSubmissionData] = useState<any>(null)

  useEffect(() => {
    const storedData = localStorage.getItem("rafflePredictions")
    if (storedData) {
      setSubmissionData(JSON.parse(storedData))
    }
  }, [])

  const shareResults = () => {
    if (navigator.share) {
      navigator.share({
        title: "I joined the Baby Raffle!",
        text: "I just made my predictions for Sarah & Mike's baby arrival! Join the fun and make your guesses too!",
        url: window.location.origin,
      })
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.origin)
      alert("Link copied to clipboard!")
    }
  }

  if (!submissionData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  const { user, predictions } = submissionData

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main className="py-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Success Message */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className={`rounded-full p-6 ${submissionData.approved ? 'bg-primary/10' : 'bg-yellow-100'}`}>
                {submissionData.approved ? (
                  <CheckCircle className="h-16 w-16 text-primary" />
                ) : (
                  <Clock className="h-16 w-16 text-yellow-600" />
                )}
              </div>
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
              {submissionData.approved ? "Entry Approved!" : "Predictions Submitted!"}
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-4">
              Thank you, {user.name}! Your predictions have been recorded. 
              {submissionData.approved 
                ? " Your entry has been approved and you're officially in the raffle!"
                : " Your entry is pending approval once payment is verified."
              }
            </p>
            
            {!submissionData.approved && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 max-w-2xl mx-auto mb-4">
                <div className="flex items-center justify-center gap-2 text-yellow-800">
                  <AlertCircle className="h-5 w-5" />
                  <span className="font-medium">Payment Required</span>
                </div>
                <p className="text-yellow-700 mt-2">
                  Visit{" "}
                  <a
                    href="https://www.venmo.com/u/Christopher-lindeman-7"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline hover:text-primary/80"
                  >
                    this Venmo link
                  </a>{" "}
                  to complete your payment. Your entry will be approved once payment is verified.
                </p>
              </div>
            )}

            {submissionData.approved && (
              <p className="text-green-700 font-medium">
                🎉 You're all set! We'll contact you when the baby arrives to see how close you were!
              </p>
            )}
          </div>

          {/* Prediction Summary */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="rounded-full p-3 bg-primary/10">
                    <Calendar className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="font-serif text-xl">Date & Time</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg">
                  <strong>Date:</strong> {new Date(predictions.birthDate).toLocaleDateString()}
                </p>
                <p className="text-lg">
                  <strong>Time:</strong> {predictions.birthTime}
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="rounded-full p-3 bg-accent/10">
                    <Ruler className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <CardTitle className="font-serif text-xl">Measurements</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg">
                  <strong>Weight:</strong> {predictions.weight}
                </p>
                <p className="text-lg">
                  <strong>Length:</strong> {predictions.length}
                </p>
                <p className="text-lg">
                  <strong>Head:</strong> {predictions.headCircumference}
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="rounded-full p-3 bg-secondary/10">
                    <Baby className="h-6 w-6 text-secondary" />
                  </div>
                  <div>
                    <CardTitle className="font-serif text-xl">Appearance</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg">
                  <strong>Gender:</strong> {predictions.gender}
                </p>
                <p className="text-lg">
                  <strong>Eyes:</strong> {predictions.eyeColor}
                </p>
                <p className="text-lg">
                  <strong>Hair:</strong> {predictions.hairColor}
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="rounded-full p-3 bg-chart-4/10">
                    <Users className="h-6 w-6 text-chart-4" />
                  </div>
                  <div>
                    <CardTitle className="font-serif text-xl">Resemblance</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg">
                  <strong>Looks like:</strong> {predictions.looksLike}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button size="lg" variant="outline" className="flex items-center gap-2 bg-transparent">
                <Home className="h-5 w-5" />
                Back to Home
              </Button>
            </Link>
            <Button size="lg" onClick={shareResults} className="flex items-center gap-2">
              <Share2 className="h-5 w-5" />
              Share with Friends
            </Button>
          </div>

          {/* Next Steps */}
          <Card className="mt-12 text-center shadow-lg">
            <CardContent className="pt-6">
              <h3 className="font-serif text-2xl font-semibold mb-4 text-foreground">What's Next?</h3>
              <div className="space-y-3 text-muted-foreground">
                <p>• We'll contact you at {user.email} when the baby arrives</p>
                <p>• Winners will be announced based on closest predictions</p>
                <p>• Don't forget to bring diapers to get your raffle tickets!</p>
                <p>• Share this with friends and family so they can join too</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
