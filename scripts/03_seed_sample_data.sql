-- Sample data for testing the baby raffle application

-- Insert a sample couple
INSERT INTO couples (id, name, description, due_date, is_active) VALUES 
(
    '550e8400-e29b-41d4-a716-446655440000',
    'Sarah & Mike Johnson',
    'Expecting their first baby! Join us in celebrating this exciting journey.',
    '2024-06-15',
    true
);

-- Insert sample bet categories
INSERT INTO bet_categories (couple_id, name, description, category_type, options, bet_amount) VALUES 
(
    '550e8400-e29b-41d4-a716-446655440000',
    'Birth Weight',
    'Guess the baby''s birth weight in pounds and ounces',
    'range',
    '{"min": 4.0, "max": 12.0, "unit": "lbs"}',
    10.00
),
(
    '550e8400-e29b-41d4-a716-446655440000',
    'Birth Date',
    'Predict the exact birth date',
    'exact',
    '{"type": "date", "earliest": "2024-05-15", "latest": "2024-07-15"}',
    15.00
),
(
    '550e8400-e29b-41d4-a716-446655440000',
    'Birth Time',
    'Guess the time of birth (hour)',
    'multiple_choice',
    '{"choices": ["12 AM - 3 AM", "3 AM - 6 AM", "6 AM - 9 AM", "9 AM - 12 PM", "12 PM - 3 PM", "3 PM - 6 PM", "6 PM - 9 PM", "9 PM - 12 AM"]}',
    10.00
),
(
    '550e8400-e29b-41d4-a716-446655440000',
    'Baby Gender',
    'Boy or Girl?',
    'multiple_choice',
    '{"choices": ["Boy", "Girl"]}',
    5.00
),
(
    '550e8400-e29b-41d4-a716-446655440000',
    'Hair Color',
    'What color will the baby''s hair be?',
    'multiple_choice',
    '{"choices": ["Blonde", "Brown", "Black", "Red", "Bald"]}',
    8.00
),
(
    '550e8400-e29b-41d4-a716-446655440000',
    'Eye Color',
    'Predict the baby''s eye color',
    'multiple_choice',
    '{"choices": ["Blue", "Brown", "Green", "Hazel", "Gray"]}',
    8.00
);

-- Note: User profiles, bets, and payments will be created when users sign up and place bets
-- Admin roles will need to be assigned manually after user registration
