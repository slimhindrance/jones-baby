-- SQLite schema for baby raffle application
-- Creating SQLite tables to replace Supabase schema

-- App configuration table for modular deployment
CREATE TABLE IF NOT EXISTS app_config (
    id INTEGER PRIMARY KEY,
    app_name TEXT NOT NULL DEFAULT 'Baby Raffle',
    couple_names TEXT NOT NULL DEFAULT 'The Happy Couple',
    expected_due_date DATE,
    admin_venmo_username TEXT,
    admin_venmo_link TEXT,
    baby_born BOOLEAN DEFAULT FALSE,
    birth_date DATE,
    birth_time TIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Betting categories
CREATE TABLE IF NOT EXISTS bet_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    category_type TEXT NOT NULL, -- 'multiple_choice', 'range', 'exact', 'text'
    options TEXT, -- JSON array for multiple choice options
    min_value REAL,
    max_value REAL,
    difficulty TEXT NOT NULL DEFAULT 'medium', -- 'easy', 'medium', 'longshot'
    bet_amount REAL NOT NULL,
    payout_multiplier REAL NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- User tickets (no authentication required)
CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id TEXT UNIQUE NOT NULL,
    contact_name TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    contact_phone TEXT,
    total_amount REAL DEFAULT 0,
    is_paid BOOLEAN DEFAULT FALSE,
    payment_approved_by TEXT,
    payment_approved_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Individual bets
CREATE TABLE IF NOT EXISTS bets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id TEXT NOT NULL,
    category_id INTEGER NOT NULL,
    bet_value TEXT NOT NULL, -- The actual bet (e.g., "7 lbs 2 oz", "March 15", etc.)
    bet_amount REAL NOT NULL,
    potential_payout REAL NOT NULL,
    is_winner BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(ticket_id),
    FOREIGN KEY (category_id) REFERENCES bet_categories(id)
);

-- Photos for the slideshow
CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    caption TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert default configuration
INSERT OR IGNORE INTO app_config (id, app_name, couple_names, admin_venmo_username) 
VALUES (1, 'Baby Raffle', 'The Happy Couple', '@admin-venmo');

-- Insert default betting categories
INSERT OR IGNORE INTO bet_categories (name, description, category_type, options, difficulty, bet_amount, payout_multiplier) VALUES
-- Easy bets ($10, lower payouts)
('Baby Gender', 'Will the baby be a boy or girl?', 'multiple_choice', '["Boy", "Girl"]', 'easy', 10.00, 1.8),
('Birth Month', 'Which month will the baby be born?', 'multiple_choice', '["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]', 'easy', 10.00, 2.0),
('Day of Week Born', 'What day of the week will the baby be born?', 'multiple_choice', '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', 'easy', 10.00, 2.2),

-- Medium bets ($15, moderate payouts)
('Birth Weight Range', 'What weight range will the baby be?', 'multiple_choice', '["Under 6 lbs", "6-7 lbs", "7-8 lbs", "8-9 lbs", "Over 9 lbs"]', 'medium', 15.00, 4.5),
('Birth Date', 'What date will the baby be born? (exact date)', 'exact', NULL, 'medium', 15.00, 8.0),
('Birth Hour', 'What hour will the baby be born? (0-23)', 'range', NULL, 'medium', 15.00, 6.0),
('Head Circumference', 'Head circumference in inches', 'range', NULL, 'medium', 15.00, 5.5),
('Hair Color', 'What color hair will the baby have?', 'multiple_choice', '["Blonde", "Brown", "Black", "Red", "Bald"]', 'medium', 15.00, 4.8),

-- Longshot bets ($20-30, high payouts)
('Exact Birth Weight', 'Exact birth weight (lbs and oz)', 'text', NULL, 'longshot', 25.00, 15.0),
('Birth Minute', 'Exact minute of birth (0-59)', 'range', NULL, 'longshot', 20.00, 12.0),
('Eye Color', 'What color eyes will the baby have?', 'multiple_choice', '["Blue", "Brown", "Green", "Hazel", "Gray"]', 'longshot', 20.00, 8.5),
('First Word Guess', 'What will the baby''s first word be?', 'text', NULL, 'longshot', 30.00, 25.0);
