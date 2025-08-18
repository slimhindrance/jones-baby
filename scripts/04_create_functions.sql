-- Utility functions for the baby raffle application

-- Function to automatically create user profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, display_name)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function when a new user is created
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to calculate total pot for a couple
CREATE OR REPLACE FUNCTION get_total_pot(couple_uuid UUID)
RETURNS DECIMAL AS $$
DECLARE
    total_amount DECIMAL;
BEGIN
    SELECT COALESCE(SUM(amount), 0)
    INTO total_amount
    FROM bets b
    JOIN payments p ON b.id = p.bet_id
    WHERE b.couple_id = couple_uuid
    AND p.status = 'completed';
    
    RETURN total_amount;
END;
$$ LANGUAGE plpgsql;

-- Function to get bet statistics for a category
CREATE OR REPLACE FUNCTION get_category_stats(category_uuid UUID)
RETURNS TABLE(
    total_bets BIGINT,
    total_amount DECIMAL,
    popular_choice JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*)::BIGINT as total_bets,
        COALESCE(SUM(b.amount), 0) as total_amount,
        mode() WITHIN GROUP (ORDER BY b.bet_value) as popular_choice
    FROM bets b
    JOIN payments p ON b.id = p.bet_id
    WHERE b.category_id = category_uuid
    AND p.status = 'completed';
END;
$$ LANGUAGE plpgsql;

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers to relevant tables
CREATE TRIGGER update_couples_updated_at BEFORE UPDATE ON couples
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
