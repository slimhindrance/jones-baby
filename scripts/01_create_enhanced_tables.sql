-- Enhanced Baby Raffle Database Schema
-- Supports multiple betting categories, ticket tracking, and payment management

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (simplified - just contact info, no auth)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Couples/Events table
CREATE TABLE IF NOT EXISTS couples (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    due_date DATE,
    description TEXT,
    venmo_handle VARCHAR(100),
    fundraising_goal DECIMAL(10,2) DEFAULT 1000.00,
    is_active BOOLEAN DEFAULT true,
    baby_born BOOLEAN DEFAULT false,
    birth_date TIMESTAMP WITH TIME ZONE,
    actual_results JSONB, -- Store actual birth results for winner determination
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bet categories with enhanced options
CREATE TABLE IF NOT EXISTS bet_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    couple_id UUID REFERENCES couples(id) ON DELETE CASCADE,
    category_name VARCHAR(100) NOT NULL,
    category_type VARCHAR(50) NOT NULL, -- 'multiple_choice', 'range', 'exact', 'date'
    options JSONB, -- Store available options for multiple choice
    min_value DECIMAL(10,2), -- For range bets
    max_value DECIMAL(10,2), -- For range bets
    base_payout DECIMAL(4,2) DEFAULT 1.0, -- Payout multiplier
    popularity_score INTEGER DEFAULT 0, -- Track how popular this category is
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tickets table (main betting entries)
CREATE TABLE IF NOT EXISTS tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_number VARCHAR(20) UNIQUE NOT NULL, -- Human-readable ticket ID
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    couple_id UUID REFERENCES couples(id) ON DELETE CASCADE,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'paid', 'confirmed', 'refunded'
    venmo_transaction_id VARCHAR(100),
    venmo_last_four VARCHAR(4),
    payment_confirmed_at TIMESTAMP WITH TIME ZONE,
    is_winner BOOLEAN DEFAULT false,
    winnings DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Individual bets within a ticket
CREATE TABLE IF NOT EXISTS bets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
    category_id UUID REFERENCES bet_categories(id) ON DELETE CASCADE,
    bet_value VARCHAR(255) NOT NULL, -- The actual bet (could be text, number, date)
    bet_amount DECIMAL(10,2) NOT NULL,
    payout_multiplier DECIMAL(4,2) DEFAULT 1.0,
    is_winner BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payment receipts
CREATE TABLE IF NOT EXISTS receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
    receipt_number VARCHAR(20) UNIQUE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'venmo',
    transaction_details JSONB,
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Images for slideshow
CREATE TABLE IF NOT EXISTS couple_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    couple_id UUID REFERENCES couples(id) ON DELETE CASCADE,
    image_url VARCHAR(500) NOT NULL,
    caption TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin roles (simplified)
CREATE TABLE IF NOT EXISTS admin_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'admin', -- 'admin', 'super_admin'
    couple_id UUID REFERENCES couples(id), -- NULL for super_admin
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tickets_couple_id ON tickets(couple_id);
CREATE INDEX IF NOT EXISTS idx_tickets_user_id ON tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_payment_status ON tickets(payment_status);
CREATE INDEX IF NOT EXISTS idx_bets_ticket_id ON bets(ticket_id);
CREATE INDEX IF NOT EXISTS idx_bets_category_id ON bets(category_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_couples_active ON couples(is_active);
