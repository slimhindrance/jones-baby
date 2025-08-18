"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Trophy, DollarSign, Users, Clock } from "lucide-react"

interface RulesModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function RulesModal({ isOpen, onClose }: RulesModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-center">🍼 Baby Raffle Rules 🍼</DialogTitle>
          <DialogDescription className="text-center">
            Everything you need to know about participating in the baby raffle
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Betting Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Betting Categories & Payouts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Badge className="bg-green-100 text-green-800 border-green-200">EASY BETS</Badge>
                  <div className="text-sm space-y-1">
                    <div className="font-medium">$10 bet amount</div>
                    <div className="text-muted-foreground">1.8x - 2.2x payout</div>
                    <div className="text-green-600 font-medium">Win $18-22</div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Higher chance to win with safer bets like gender, birth month, weight range
                  </p>
                </div>

                <div className="space-y-2">
                  <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">MEDIUM BETS</Badge>
                  <div className="text-sm space-y-1">
                    <div className="font-medium">$15 bet amount</div>
                    <div className="text-muted-foreground">4.5x - 8.0x payout</div>
                    <div className="text-yellow-600 font-medium">Win $67-120</div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Moderate risk with good rewards like exact weight, birth day, head circumference
                  </p>
                </div>

                <div className="space-y-2">
                  <Badge className="bg-red-100 text-red-800 border-red-200">LONGSHOT BETS</Badge>
                  <div className="text-sm space-y-1">
                    <div className="font-medium">$20-30 bet amount</div>
                    <div className="text-muted-foreground">7x - 25x payout</div>
                    <div className="text-red-600 font-medium">Win $140-750</div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    High risk, huge rewards! Exact minute, doctor's name, first word
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* How It Works */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                How It Works
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                    1
                  </div>
                  <div>
                    <div className="font-medium">Choose Your Bets</div>
                    <div className="text-muted-foreground">
                      Select from 12 different categories with varying difficulty levels
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                    2
                  </div>
                  <div>
                    <div className="font-medium">Make Your Payment</div>
                    <div className="text-muted-foreground">
                      Pay via Venmo using the provided instructions after placing your bet
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                    3
                  </div>
                  <div>
                    <div className="font-medium">Wait for Results</div>
                    <div className="text-muted-foreground">
                      Winners are determined when the baby is born and details are confirmed
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                    4
                  </div>
                  <div>
                    <div className="font-medium">Collect Winnings</div>
                    <div className="text-muted-foreground">
                      Winners receive their payout via the same payment method used
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment & Timing */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <DollarSign className="h-4 w-4" />
                  Payment Rules
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <div>• Each bet category has a fixed amount</div>
                <div>• Payment must be made within 24 hours of placing bet</div>
                <div>• All payments go to support the expecting couple</div>
                <div>• Refunds only available if raffle is cancelled</div>
                <div>• Winners paid within 7 days of birth confirmation</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Clock className="h-4 w-4" />
                  Important Timing
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <div>• Betting closes when labor begins</div>
                <div>• Results confirmed within 48 hours of birth</div>
                <div>• Some bets (like first word) may take months to resolve</div>
                <div>• Late entries not accepted once betting closes</div>
                <div>• All times based on hospital records</div>
              </CardContent>
            </Card>
          </div>

          <Separator />

          <div className="text-center text-sm text-muted-foreground">
            <p className="font-medium mb-2">Good Luck & Have Fun! 🍀</p>
            <p>
              This raffle is for entertainment purposes and to support the expecting family. Please bet responsibly.
            </p>
          </div>

          <Button onClick={onClose} className="w-full">
            Got It - Let's Bet!
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
