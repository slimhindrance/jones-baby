export const dynamic = "force-dynamic"
export const revalidate = 0

import AdminLoginForm from "@/components/admin-login-form"

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <AdminLoginForm />
    </div>
  )
}
