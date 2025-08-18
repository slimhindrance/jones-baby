-- Add missing columns to existing tables for baby raffle functionality

-- Add email column to user_profiles table
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS email character varying;

-- Add missing columns to bet_categories table
ALTER TABLE bet_categories 
ADD COLUMN IF NOT EXISTS popularity_score integer DEFAULT 50,
ADD COLUMN IF NOT EXISTS payout_multiplier numeric DEFAULT 1.0;

-- Add missing columns to bets table  
ALTER TABLE bets 
ADD COLUMN IF NOT EXISTS ticket_id character varying,
ADD COLUMN IF NOT EXISTS contact_name character varying,
ADD COLUMN IF NOT EXISTS contact_email character varying,
ADD COLUMN IF NOT EXISTS contact_phone character varying;

-- Add missing columns to payments table
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS contact_name character varying,
ADD COLUMN IF NOT EXISTS contact_email character varying,
ADD COLUMN IF NOT EXISTS contact_phone character varying,
ADD COLUMN IF NOT EXISTS venmo_username character varying,
ADD COLUMN IF NOT EXISTS receipt_number character varying;

-- Create tickets table if it doesn't exist
CREATE TABLE IF NOT EXISTS tickets (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_id character varying UNIQUE NOT NULL,
    couple_id uuid REFERENCES couples(id),
    contact_name character varying NOT NULL,
    contact_email character varying NOT NULL,
    contact_phone character varying,
    total_amount numeric DEFAULT 0,
    total_bets integer DEFAULT 0,
    status character varying DEFAULT 'active',
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- Create receipts table if it doesn't exist
CREATE TABLE IF NOT EXISTS receipts (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    receipt_number character varying UNIQUE NOT NULL,
    ticket_id character varying REFERENCES tickets(ticket_id),
    payment_id uuid REFERENCES payments(id),
    amount numeric NOT NULL,
    contact_name character varying NOT NULL,
    contact_email character varying NOT NULL,
    venmo_username character varying,
    transaction_id character varying,
    created_at timestamp with time zone DEFAULT now()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tickets_ticket_id ON tickets(ticket_id);
CREATE INDEX IF NOT EXISTS idx_tickets_couple_id ON tickets(couple_id);
CREATE INDEX IF NOT EXISTS idx_receipts_ticket_id ON receipts(ticket_id);
CREATE INDEX IF NOT EXISTS idx_bets_ticket_id ON bets(ticket_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);

-- Enable RLS on new tables
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;

-- Create policies for new tables
CREATE POLICY "Anyone can view tickets" ON tickets FOR SELECT USING (true);
CREATE POLICY "Anyone can create tickets" ON tickets FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update their own tickets" ON tickets FOR UPDATE USING (true);

CREATE POLICY "Anyone can view receipts" ON receipts FOR SELECT USING (true);
CREATE POLICY "Anyone can create receipts" ON receipts FOR INSERT WITH CHECK (true);

-- Update existing policies to be more permissive for the raffle app
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;

CREATE POLICY "Anyone can view profiles" ON user_profiles FOR SELECT USING (true);
CREATE POLICY "Anyone can create profiles" ON user_profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update profiles" ON user_profiles FOR UPDATE USING (true);
