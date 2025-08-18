import { db } from "./database"

export interface AdminRole {
  id: string
  user_id: string
  couple_id: string | null
  role: "super_admin" | "couple_admin" | "bet_handler"
  permissions: any
  created_at: string
}

export async function checkAdminRole(userId: string): Promise<AdminRole | null> {
  try {
    const role = db.prepare("SELECT * FROM admin_roles WHERE user_id = ?").get(userId) as AdminRole | undefined
    return role || null
  } catch (error) {
    console.error("Error checking admin role:", error)
    return null
  }
}

export async function isUserAdmin(userId: string): Promise<boolean> {
  const role = await checkAdminRole(userId)
  return role !== null
}

export async function getAdminStats() {
  try {
    const totalBets = db.prepare("SELECT COUNT(*) as count FROM bets").get() as { count: number }
    const totalRevenue = db
      .prepare('SELECT SUM(amount) as total FROM bets WHERE payment_status = "approved"')
      .get() as { total: number }
    const pendingPayments = db.prepare('SELECT COUNT(*) as count FROM bets WHERE payment_status = "pending"').get() as {
      count: number
    }
    const completedPayments = db
      .prepare('SELECT COUNT(*) as count FROM bets WHERE payment_status = "approved"')
      .get() as { count: number }

    return {
      totalBets: totalBets.count || 0,
      totalRevenue: totalRevenue.total || 0,
      pendingPayments: pendingPayments.count || 0,
      completedPayments: completedPayments.count || 0,
    }
  } catch (error) {
    console.error("Error fetching admin stats:", error)
    return {
      totalBets: 0,
      totalRevenue: 0,
      pendingPayments: 0,
      completedPayments: 0,
    }
  }
}

export async function getAllBetsWithDetails() {
  try {
    const bets = db
      .prepare(`
      SELECT 
        b.*,
        bc.name as category_name,
        bc.difficulty as category_difficulty
      FROM bets b
      LEFT JOIN bet_categories bc ON b.category_id = bc.id
      ORDER BY b.created_at DESC
    `)
      .all()

    return bets || []
  } catch (error) {
    console.error("Error fetching bets:", error)
    return []
  }
}
