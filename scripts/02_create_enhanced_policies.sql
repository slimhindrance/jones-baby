-- Row Level Security Policies for Enhanced Baby Raffle

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE couples ENABLE ROW LEVEL SECURITY;
ALTER TABLE bet_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE couple_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_roles ENABLE ROW LEVEL SECURITY;

-- Public read access for active couples and their data
CREATE POLICY "Anyone can view active couples" ON couples
    FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can view bet categories for active couples" ON bet_categories
    FOR SELECT USING (
        is_active = true AND 
        EXISTS (SELECT 1 FROM couples WHERE couples.id = bet_categories.couple_id AND couples.is_active = true)
    );

CREATE POLICY "Anyone can view images for active couples" ON couple_images
    FOR SELECT USING (
        is_active = true AND 
        EXISTS (SELECT 1 FROM couples WHERE couples.id = couple_images.couple_id AND couples.is_active = true)
    );

-- Users can create their own records and view their own data
CREATE POLICY "Anyone can create users" ON users
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their own data" ON users
    FOR SELECT USING (true); -- Allow viewing for ticket lookup

-- Tickets and bets - users can create and view their own
CREATE POLICY "Anyone can create tickets" ON tickets
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can view tickets" ON tickets
    FOR SELECT USING (true); -- Allow viewing for ticket lookup

CREATE POLICY "Anyone can create bets" ON bets
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can view bets" ON bets
    FOR SELECT USING (true);

-- Receipts - can be created and viewed by anyone (for ticket lookup)
CREATE POLICY "Anyone can create receipts" ON receipts
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can view receipts" ON receipts
    FOR SELECT USING (true);

-- Admin policies (simplified - no recursion)
CREATE POLICY "Admins can manage everything" ON couples
    FOR ALL USING (
        EXISTS (SELECT 1 FROM admin_roles WHERE admin_roles.email = current_setting('request.jwt.claims', true)::json->>'email')
    );

CREATE POLICY "Admins can manage bet categories" ON bet_categories
    FOR ALL USING (
        EXISTS (SELECT 1 FROM admin_roles WHERE admin_roles.email = current_setting('request.jwt.claims', true)::json->>'email')
    );

-- Allow updates to tickets for payment confirmation
CREATE POLICY "Anyone can update ticket payment status" ON tickets
    FOR UPDATE USING (true);
