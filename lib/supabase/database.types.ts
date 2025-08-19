export interface Couple {
  id: string
  name: string
  description: string | null
  due_date: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CoupleImage {
  id: string
  couple_id: string
  image_url: string
  caption: string | null
  display_order: number
  is_active: boolean
  created_at: string
}

export interface BetCategory {
  id: string
  couple_id: string
  name: string
  description: string | null
  category_type: string
  options: any
  bet_amount: number
  payout_multiplier: number
  is_active: boolean
  popularity_score: number | null
  created_at: string
}

export interface Bet {
  id: string
  user_id: string | null
  couple_id: string
  category_id: string
  bet_value: any
  amount: number
  contact_name: string
  contact_email: string
  contact_phone: string | null
  ticket_id: string
  status: string
  created_at: string
}

export interface Ticket {
  id: string
  couple_id: string
  ticket_id: string
  contact_name: string
  contact_email: string
  contact_phone: string | null
  total_bets: number
  total_amount: number
  status: string
  created_at: string
  updated_at: string
}
