-- Row Level Security Policies for Baby Raffle Application

-- Couples policies
CREATE POLICY "Anyone can view active couples" ON couples
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage couples" ON couples
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_roles 
            WHERE user_id = auth.uid() 
            AND (role = 'super_admin' OR couple_id = couples.id)
        )
    );

-- Bet categories policies
CREATE POLICY "Anyone can view active bet categories" ON bet_categories
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage bet categories" ON bet_categories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_roles 
            WHERE user_id = auth.uid() 
            AND (role = 'super_admin' OR couple_id = bet_categories.couple_id)
        )
    );

-- User profiles policies
CREATE POLICY "Users can view and update own profile" ON user_profiles
    FOR ALL USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON user_profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_roles 
            WHERE user_id = auth.uid() 
            AND role IN ('super_admin', 'bet_handler')
        )
    );

-- Bets policies
CREATE POLICY "Users can view own bets" ON bets
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create bets" ON bets
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all bets" ON bets
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_roles 
            WHERE user_id = auth.uid() 
            AND (role = 'super_admin' OR couple_id = bets.couple_id)
        )
    );

CREATE POLICY "Admins can update bet status" ON bets
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM admin_roles 
            WHERE user_id = auth.uid() 
            AND (role = 'super_admin' OR couple_id = bets.couple_id)
        )
    );

-- Payments policies
CREATE POLICY "Users can view own payments" ON payments
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create payments" ON payments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all payments" ON payments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_roles 
            WHERE user_id = auth.uid() 
            AND role IN ('super_admin', 'bet_handler')
        )
    );

-- Couple images policies
CREATE POLICY "Anyone can view active couple images" ON couple_images
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage couple images" ON couple_images
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_roles 
            WHERE user_id = auth.uid() 
            AND (role = 'super_admin' OR couple_id = couple_images.couple_id)
        )
    );

-- Admin roles policies
CREATE POLICY "Users can view own admin roles" ON admin_roles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Super admins can manage all roles" ON admin_roles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_roles 
            WHERE user_id = auth.uid() 
            AND role = 'super_admin'
        )
    );
