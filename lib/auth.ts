import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import crypto from "crypto"

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "user"
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "password"
const SESSION_SECRET = process.env.SESSION_SECRET || "default-secret-change-this"

export interface AdminSession {
  username: string
  isAdmin: true
  loginTime: number
}

export function createSessionToken(username: string): string {
  const payload = JSON.stringify({
    username,
    isAdmin: true,
    loginTime: Date.now(),
  })

  const hmac = crypto.createHmac("sha256", SESSION_SECRET)
  hmac.update(payload)
  const signature = hmac.digest("hex")

  return Buffer.from(JSON.stringify({ payload, signature })).toString("base64")
}

export function verifySessionToken(token: string): AdminSession | null {
  try {
    const decoded = JSON.parse(Buffer.from(token, "base64").toString())
    const { payload, signature } = decoded

    const hmac = crypto.createHmac("sha256", SESSION_SECRET)
    hmac.update(payload)
    const expectedSignature = hmac.digest("hex")

    if (signature !== expectedSignature) {
      return null
    }

    const session = JSON.parse(payload) as AdminSession

    // Check if session is expired (24 hours)
    if (Date.now() - session.loginTime > 24 * 60 * 60 * 1000) {
      return null
    }

    return session
  } catch {
    return null
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = cookies()
  const sessionToken = cookieStore.get("admin-session")?.value

  if (!sessionToken) {
    return null
  }

  return verifySessionToken(sessionToken)
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession()

  if (!session) {
    redirect("/admin/login")
  }

  return session
}

export function validateAdminCredentials(username: string, password: string): boolean {
  return username === ADMIN_USERNAME && password === ADMIN_PASSWORD
}

export function verifyAdminToken(token: string): AdminSession | null {
  return verifySessionToken(token)
}

export function signAdminToken(data: { username: string }): string {
  return createSessionToken(data.username)
}
