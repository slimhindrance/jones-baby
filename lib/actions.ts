"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { validateAdminCredentials, createSessionToken } from "./auth"

export async function adminSignIn(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const username = formData.get("username")?.toString()
  const password = formData.get("password")?.toString()

  if (!username || !password) {
    return { error: "Username and password are required" }
  }

  if (!validateAdminCredentials(username, password)) {
    return { error: "Invalid credentials" }
  }

  try {
    const sessionToken = createSessionToken(username)
    const cookieStore = cookies()

    cookieStore.set("admin-session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60, // 24 hours
    })

    return { success: true }
  } catch (error) {
    console.error("Admin login error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function adminSignOut() {
  const cookieStore = cookies()
  cookieStore.delete("admin-session")
  redirect("/admin/login")
}

export async function signIn(prevState: any, formData: FormData) {
  // Redirect to admin login for now
  return { error: "Please use admin login" }
}

export async function signUp(prevState: any, formData: FormData) {
  // Not needed for this application
  return { error: "Registration not available" }
}
