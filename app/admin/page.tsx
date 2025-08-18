import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import AdminGuard from "@/components/admin-guard"
import AdminDashboard from "@/components/admin-dashboard"

export default async function AdminPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <AdminGuard user={user}>
      <AdminDashboard user={user} />
    </AdminGuard>
  )
}
