import { requireAdmin } from "@/lib/auth"
import AdminDashboard from "@/components/admin-dashboard"

export default async function AdminPage() {
  const adminSession = await requireAdmin()

  return <AdminDashboard adminSession={adminSession} />
}
