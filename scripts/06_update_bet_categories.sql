-- Update bet_categories table to support the enhanced betting system
-- Add new columns for multipliers and popularity tracking

-- Add new columns to bet_categories if they don't exist
ALTER TABLE bet_categories 
ADD COLUMN IF NOT EXISTS multiplier DECIMAL(3,2) DEFAULT 1.0,
ADD COLUMN IF NOT EXISTS popularity_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_bets INTEGER DEFAULT 0;

-- Insert the enhanced betting categories
INSERT INTO bet_categories (name, description, category_type, options, bet_amount, multiplier, is_active, couple_id) 
VALUES 
-- Classic categories
('Birth Weight', 'Guess the baby''s birth weight', 'range', '{"min": 4.0, "max": 12.0, "step": 0.1, "unit": "lbs"}', 10.00, 1.0, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Birth Date', 'Predict the exact birth date', 'date', '{"earliest": "2024-01-01", "latest": "2024-12-31"}', 10.00, 2.0, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Gender', 'Boy or Girl?', 'multiple_choice', '{"options": ["Boy", "Girl"]}', 10.00, 1.0, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Birth Time', 'Predict the time of birth', 'time', '{"format": "12h"}', 10.00, 3.0, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),

-- Fun categories  
('Hair Color', 'What color will the baby''s hair be?', 'multiple_choice', '{"options": ["Blonde", "Brown", "Black", "Red", "Bald"]}', 10.00, 1.5, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Eye Color', 'Predict the baby''s eye color', 'multiple_choice', '{"options": ["Blue", "Brown", "Green", "Hazel", "Gray"]}', 10.00, 1.5, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Length', 'How long will the baby be?', 'range', '{"min": 16, "max": 24, "step": 0.5, "unit": "inches"}', 10.00, 1.2, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),

-- Obscure/Fun categories
('First Word', 'What will be the baby''s first recognizable word?', 'text', '{"placeholder": "mama, dada, etc."}', 10.00, 4.0, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Crying Style', 'How will this baby cry?', 'multiple_choice', '{"options": ["Loud & Dramatic", "Soft Whimpers", "Silent Tears", "Angry Screams", "Musical Wails"]}', 10.00, 3.5, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Sleep Pattern', 'What will be the baby''s sleep style?', 'multiple_choice', '{"options": ["Night Owl", "Early Bird", "Cat Napper", "Deep Sleeper", "Unpredictable"]}', 10.00, 2.5, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Personality Trait', 'What will be the baby''s dominant trait?', 'multiple_choice', '{"options": ["Calm & Peaceful", "Energetic & Active", "Curious Explorer", "Social Butterfly", "Independent Spirit"]}', 10.00, 2.0, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Zodiac Sign', 'What zodiac sign will the baby be?', 'multiple_choice', '{"options": ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]}', 10.00, 1.8, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Birth Day of Week', 'What day of the week will baby arrive?', 'multiple_choice', '{"options": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]}', 10.00, 1.4, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Hospital Stay', 'How many days in the hospital?', 'range', '{"min": 1, "max": 7, "step": 1, "unit": "days"}', 10.00, 1.6, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1)),
('Birth Season Vibe', 'What will be the baby''s seasonal energy?', 'multiple_choice', '{"options": ["Spring Fresh", "Summer Bright", "Autumn Cozy", "Winter Calm"]}', 10.00, 2.8, true, (SELECT id FROM couples WHERE is_active = true LIMIT 1))

ON CONFLICT (name, couple_id) DO UPDATE SET
  description = EXCLUDED.description,
  options = EXCLUDED.options,
  multiplier = EXCLUDED.multiplier,
  is_active = EXCLUDED.is_active;

-- Update user_profiles to include contact info for non-authenticated users
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS email VARCHAR(255),
ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);

-- Create a function to generate ticket IDs
CREATE OR REPLACE FUNCTION generate_ticket_id() RETURNS TEXT AS $$
BEGIN
  RETURN 'TICKET-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 8));
END;
$$ LANGUAGE plpgsql;

-- Add ticket_id to bets table
ALTER TABLE bets 
ADD COLUMN IF NOT EXISTS ticket_id VARCHAR(50) DEFAULT generate_ticket_id();

-- Create index for faster ticket lookups
CREATE INDEX IF NOT EXISTS idx_bets_ticket_id ON bets(ticket_id);
