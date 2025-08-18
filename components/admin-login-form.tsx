"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
    >
      {pending ? "Signing in..." : "Admin Sign In"}
    </Button>
  )
}

export default function AdminLoginForm() {
  const router = useRouter()
  const [state, setState] = useState<{ error?: string; success?: boolean } | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (state?.success) {
      router.push("/admin")
    }
  }, [state, router])

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true)
    setState(null)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.get("username"),
          password: formData.get("password"),
        }),
      })

      const result = await response.json()

      if (result.success) {
        setState({ success: true })
      } else {
        setState({ error: result.error || "Login failed" })
      }
    } catch (error) {
      setState({ error: "Network error occurred" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="bg-primary/10 p-3 rounded-full">
            <span className="text-2xl">👑</span>
          </div>
        </div>
        <div>
          <CardTitle className="text-2xl font-serif">Admin Login</CardTitle>
          <CardDescription className="text-base">Sign in to manage the baby raffle</CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <form action={handleSubmit} className="space-y-4">
          {state?.error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg text-sm">
              {state.error}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="username" className="block text-sm font-medium text-foreground">
              Username
            </label>
            <Input
              id="username"
              name="username"
              type="text"
              placeholder="admin username"
              required
              disabled={isLoading}
              className="bg-background border-border"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-foreground">
              Password
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              disabled={isLoading}
              className="bg-background border-border"
            />
          </div>

          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  )
}
