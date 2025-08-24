"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { CheckCircle, Clock, User, Mail, Phone, Calendar, Ruler, Baby, Users } from "lucide-react"

interface RafflePrediction {
  id: string
  name: string
  email: string
  phone: string
  birthDate: string
  birthTime: string
  weight: string
  length: string
  headCircumference: string
  gender: string
  eyeColor: string
  hairColor: string
  looksLike: string
  approved: boolean
  submittedAt: string
  updatedAt?: string
}

export default function AdminPage() {
  const [predictions, setPredictions] = useState<RafflePrediction[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    fetchPredictions()
  }, [])

  const fetchPredictions = async () => {
    try {
      const response = await fetch("/api/predictions")
      const result = await response.json()
      
      if (result.success) {
        // Sort by submission date, newest first
        const sortedPredictions = result.data.sort((a: RafflePrediction, b: RafflePrediction) => 
          new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
        )
        setPredictions(sortedPredictions)
      }
    } catch (error) {
      console.error("Error fetching predictions:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateApprovalStatus = async (id: string, approved: boolean) => {
    setUpdating(id)
    
    try {
      const response = await fetch(`/api/predictions/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ approved }),
      })

      const result = await response.json()
      
      if (result.success) {
        setPredictions(prev => 
          prev.map(p => p.id === id ? { ...p, approved, updatedAt: result.data.updatedAt } : p)
        )
      } else {
        alert("Failed to update approval status")
      }
    } catch (error) {
      console.error("Error updating approval status:", error)
      alert("Error updating approval status")
    } finally {
      setUpdating(null)
    }
  }

  const approvedCount = predictions.filter(p => p.approved).length
  const pendingCount = predictions.filter(p => !p.approved).length

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading predictions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="font-serif text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage baby raffle predictions and approvals</p>
        </div>
      </header>

      <main className="py-8 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Summary Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-foreground">{predictions.length}</p>
                    <p className="text-muted-foreground">Total Entries</p>
                  </div>
                  <User className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
                    <p className="text-muted-foreground">Approved</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
                    <p className="text-muted-foreground">Pending</p>
                  </div>
                  <Clock className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Predictions List */}
          <div className="space-y-6">
            {predictions.map((prediction) => (
              <Card key={prediction.id} className="shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`rounded-full p-2 ${prediction.approved ? 'bg-green-100' : 'bg-yellow-100'}`}>
                        {prediction.approved ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <Clock className="h-5 w-5 text-yellow-600" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="font-serif text-xl">{prediction.name}</CardTitle>
                        <p className="text-muted-foreground text-sm">
                          Submitted: {new Date(prediction.submittedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <Badge variant={prediction.approved ? "default" : "secondary"}>
                        {prediction.approved ? "Approved" : "Pending"}
                      </Badge>
                      
                      <div className="flex items-center gap-2">
                        <span className="text-sm">Approve</span>
                        <Switch
                          checked={prediction.approved}
                          onCheckedChange={(checked) => updateApprovalStatus(prediction.id, checked)}
                          disabled={updating === prediction.id}
                        />
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Contact Info */}
                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center gap-2">
                        <Mail className="h-4 w-4" /> Contact Info
                      </h4>
                      <p className="text-sm"><strong>Email:</strong> {prediction.email}</p>
                      <p className="text-sm"><strong>Phone:</strong> {prediction.phone}</p>
                    </div>

                    {/* Date & Time */}
                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center gap-2">
                        <Calendar className="h-4 w-4" /> Birth Prediction
                      </h4>
                      <p className="text-sm"><strong>Date:</strong> {new Date(prediction.birthDate).toLocaleDateString()}</p>
                      <p className="text-sm"><strong>Time:</strong> {prediction.birthTime}</p>
                    </div>

                    {/* Measurements */}
                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center gap-2">
                        <Ruler className="h-4 w-4" /> Measurements
                      </h4>
                      <p className="text-sm"><strong>Weight:</strong> {prediction.weight}</p>
                      <p className="text-sm"><strong>Length:</strong> {prediction.length}</p>
                      <p className="text-sm"><strong>Head:</strong> {prediction.headCircumference}</p>
                    </div>

                    {/* Appearance */}
                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center gap-2">
                        <Baby className="h-4 w-4" /> Appearance
                      </h4>
                      <p className="text-sm"><strong>Gender:</strong> {prediction.gender}</p>
                      <p className="text-sm"><strong>Eyes:</strong> {prediction.eyeColor}</p>
                      <p className="text-sm"><strong>Hair:</strong> {prediction.hairColor}</p>
                      <p className="text-sm"><strong>Looks like:</strong> {prediction.looksLike}</p>
                    </div>
                  </div>

                  {prediction.updatedAt && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-xs text-muted-foreground">
                        Last updated: {new Date(prediction.updatedAt).toLocaleString()}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {predictions.length === 0 && (
            <Card className="text-center py-12">
              <CardContent>
                <Baby className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">No Predictions Yet</h3>
                <p className="text-muted-foreground">
                  Predictions will appear here once users start submitting their entries.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}