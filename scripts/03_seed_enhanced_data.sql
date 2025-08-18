-- Seed data for enhanced baby raffle system

-- Insert sample couple
INSERT INTO couples (id, name, due_date, description, venmo_handle, fundraising_goal) VALUES 
(
    '550e8400-e29b-41d4-a716-446655440000',
    'Sarah & Mike Johnson',
    '2024-03-15',
    'We are so excited to welcome our first baby! Join us in this fun betting pool to help us prepare for our little one.',
    '@SarahMike2024',
    2500.00
) ON CONFLICT (id) DO NOTHING;

-- Insert enhanced bet categories
INSERT INTO bet_categories (couple_id, category_name, category_type, options, base_payout, popularity_score) VALUES 
-- Classic categories
('550e8400-e29b-41d4-a716-446655440000', 'Baby Gender', 'multiple_choice', '["Boy", "Girl"]', 1.2, 95),
('550e8400-e29b-41d4-a716-446655440000', 'Birth Weight', 'range', '{"min": 4.0, "max": 10.0, "step": 0.1, "unit": "lbs"}', 1.5, 85),
('550e8400-e29b-41d4-a716-446655440000', 'Birth Date', 'date', '{"type": "exact_date"}', 2.0, 75),
('550e8400-e29b-41d4-a716-446655440000', 'Birth Time', 'multiple_choice', '["12:00 AM - 6:00 AM", "6:00 AM - 12:00 PM", "12:00 PM - 6:00 PM", "6:00 PM - 12:00 AM"]', 1.3, 70),

-- Physical features
('550e8400-e29b-41d4-a716-446655440000', 'Hair Color', 'multiple_choice', '["Blonde", "Brown", "Black", "Red", "Bald"]', 1.4, 60),
('550e8400-e29b-41d4-a716-446655440000', 'Eye Color', 'multiple_choice', '["Blue", "Brown", "Green", "Hazel", "Gray"]', 1.4, 55),
('550e8400-e29b-41d4-a716-446655440000', 'Birth Length', 'range', '{"min": 16, "max": 24, "step": 0.5, "unit": "inches"}', 1.6, 45),

-- Fun categories
('550e8400-e29b-41d4-a716-446655440000', 'Zodiac Sign', 'multiple_choice', '["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]', 1.8, 40),
('550e8400-e29b-41d4-a716-446655440000', 'Day of Week Born', 'multiple_choice', '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', 1.7, 50),
('550e8400-e29b-41d4-a716-446655440000', 'Birth Month', 'multiple_choice', '["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]', 1.5, 65),

-- Obscure/Fun categories
('550e8400-e29b-41d4-a716-446655440000', 'First Cry Style', 'multiple_choice', '["Loud Wail", "Soft Whimper", "Silent (No Cry)", "Hiccup Cry", "Angry Scream"]', 2.5, 25),
('550e8400-e29b-41d4-a716-446655440000', 'Sleeping Position', 'multiple_choice', '["Back", "Side", "Tummy", "Curled Up", "Starfish"]', 2.2, 30),
('550e8400-e29b-41d4-a716-446655440000', 'First Facial Expression', 'multiple_choice', '["Smile", "Frown", "Surprised", "Sleepy", "Serious"]', 2.3, 28),
('550e8400-e29b-41d4-a716-446655440000', 'Delivery Duration', 'multiple_choice', '["Under 4 hours", "4-8 hours", "8-12 hours", "12-18 hours", "Over 18 hours"]', 1.9, 35),
('550e8400-e29b-41d4-a716-446655440000', 'Birth Announcement Word Count', 'range', '{"min": 10, "max": 100, "step": 5, "unit": "words"}', 2.8, 15);

-- Insert sample images
INSERT INTO couple_images (couple_id, image_url, caption, display_order) VALUES 
('550e8400-e29b-41d4-a716-446655440000', '/expecting-couple-photo-1.png', 'Sarah & Mike at 20 weeks', 1),
('550e8400-e29b-41d4-a716-446655440000', '/expecting-couple-photo-2.png', 'Baby shower preparations', 2),
('550e8400-e29b-41d4-a716-446655440000', '/expecting-couple-photo-3.png', 'Nursery setup in progress', 3);

-- Insert sample admin
INSERT INTO admin_roles (email, role, couple_id) VALUES 
('admin@example.com', 'admin', '550e8400-e29b-41d4-a716-446655440000') ON CONFLICT (email) DO NOTHING;
