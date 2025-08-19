import { createClient } from "@/lib/supabase/server"
import AdminDashboard from "@/components/admin-dashboard"
import type { Couple, CoupleImage, BetCategory, Ticket } from "@/lib/supabase/database.types"

export default async function AdminPage() {
  const supabase = createClient()

  // For now, we'll use a simple password check
  // In production, you'd want proper authentication

  // Get the active couple
  const { data: couple } = (await supabase.from("couples").select("*").eq("is_active", true).single()) as {
    data: Couple | null
  }

  // Get couple images
  const { data: images } = (await supabase
    .from("couple_images")
    .select("*")
    .eq("couple_id", couple?.id || "")
    .order("display_order")) as { data: CoupleImage[] | null }

  // Get betting categories
  const { data: categories } = (await supabase
    .from("bet_categories")
    .select("*")
    .eq("couple_id", couple?.id || "")
    .order("created_at")) as { data: BetCategory[] | null }

  // Get all tickets
  const { data: tickets } = (await supabase
    .from("tickets")
    .select("*")
    .eq("couple_id", couple?.id || "")
    .order("created_at", { ascending: false })) as { data: Ticket[] | null }

  // Get all bets
  const { data: bets } = (await supabase
    .from("bets")
    .select(`
      *,
      bet_categories (name, category_type)
    `)
    .eq("couple_id", couple?.id || "")
    .order("created_at", { ascending: false })) as { data: any[] | null }

  return (
    <AdminDashboard
      couple={couple}
      images={images || []}
      categories={categories || []}
      tickets={tickets || []}
      bets={bets || []}
    />
  )
}
