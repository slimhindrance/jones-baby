-- Enhanced utility functions for the baby raffle application

-- Function to generate unique ticket numbers
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TEXT AS $$
DECLARE
    ticket_num TEXT;
    exists_check BOOLEAN;
BEGIN
    LOOP
        -- Generate a ticket number like T123456
        ticket_num := 'T' || LPAD(FLOOR(RANDOM() * 999999)::TEXT, 6, '0');
        
        -- Check if it already exists
        SELECT EXISTS(SELECT 1 FROM tickets WHERE ticket_number = ticket_num) INTO exists_check;
        
        -- If it doesn't exist, we can use it
        IF NOT exists_check THEN
            EXIT;
        END IF;
    END LOOP;
    
    RETURN ticket_num;
END;
$$ LANGUAGE plpgsql;

-- Function to generate unique receipt numbers
CREATE OR REPLACE FUNCTION generate_receipt_number()
RETURNS TEXT AS $$
DECLARE
    receipt_num TEXT;
    exists_check BOOLEAN;
BEGIN
    LOOP
        -- Generate a receipt number like R12345678
        receipt_num := 'R' || LPAD(FLOOR(RANDOM() * 99999999)::TEXT, 8, '0');
        
        -- Check if it already exists
        SELECT EXISTS(SELECT 1 FROM receipts WHERE receipt_number = receipt_num) INTO exists_check;
        
        -- If it doesn't exist, we can use it
        IF NOT exists_check THEN
            EXIT;
        END IF;
    END LOOP;
    
    RETURN receipt_num;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate fundraising progress for a couple
CREATE OR REPLACE FUNCTION get_fundraising_progress(couple_uuid UUID)
RETURNS TABLE(
    total_raised DECIMAL,
    participant_count BIGINT,
    total_bets BIGINT,
    goal_percentage DECIMAL
) AS $$
DECLARE
    couple_goal DECIMAL;
BEGIN
    -- Get the couple's fundraising goal
    SELECT fundraising_goal INTO couple_goal
    FROM couples 
    WHERE id = couple_uuid;
    
    RETURN QUERY
    SELECT 
        COALESCE(SUM(t.total_amount), 0) as total_raised,
        COUNT(DISTINCT t.user_id)::BIGINT as participant_count,
        COUNT(b.id)::BIGINT as total_bets,
        CASE 
            WHEN couple_goal > 0 THEN (COALESCE(SUM(t.total_amount), 0) / couple_goal * 100)
            ELSE 0
        END as goal_percentage
    FROM tickets t
    LEFT JOIN bets b ON b.ticket_id = t.id
    WHERE t.couple_id = couple_uuid
    AND t.payment_status IN ('paid', 'confirmed');
END;
$$ LANGUAGE plpgsql;

-- Function to get bet category statistics
CREATE OR REPLACE FUNCTION get_category_stats(category_uuid UUID)
RETURNS TABLE(
    total_bets BIGINT,
    total_amount DECIMAL,
    average_bet DECIMAL,
    most_popular_choice TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(b.id)::BIGINT as total_bets,
        COALESCE(SUM(b.bet_amount), 0) as total_amount,
        CASE 
            WHEN COUNT(b.id) > 0 THEN COALESCE(AVG(b.bet_amount), 0)
            ELSE 0
        END as average_bet,
        (
            SELECT b2.bet_value
            FROM bets b2
            JOIN tickets t2 ON b2.ticket_id = t2.id
            WHERE b2.category_id = category_uuid
            AND t2.payment_status IN ('paid', 'confirmed')
            GROUP BY b2.bet_value
            ORDER BY COUNT(*) DESC
            LIMIT 1
        ) as most_popular_choice
    FROM bets b
    JOIN tickets t ON b.ticket_id = t.id
    WHERE b.category_id = category_uuid
    AND t.payment_status IN ('paid', 'confirmed');
END;
$$ LANGUAGE plpgsql;

-- Function to determine winners for a category
CREATE OR REPLACE FUNCTION determine_winners(category_uuid UUID, actual_result TEXT)
RETURNS TABLE(
    bet_id UUID,
    user_id UUID,
    ticket_id UUID,
    bet_amount DECIMAL,
    payout_amount DECIMAL
) AS $$
DECLARE
    category_type TEXT;
    total_pot DECIMAL;
    winner_count INTEGER;
    payout_per_winner DECIMAL;
BEGIN
    -- Get category type
    SELECT bc.category_type INTO category_type
    FROM bet_categories bc
    WHERE bc.id = category_uuid;
    
    -- Calculate total pot for this category
    SELECT COALESCE(SUM(b.bet_amount), 0) INTO total_pot
    FROM bets b
    JOIN tickets t ON b.ticket_id = t.id
    WHERE b.category_id = category_uuid
    AND t.payment_status IN ('paid', 'confirmed');
    
    -- Count winners based on category type
    IF category_type = 'multiple_choice' THEN
        SELECT COUNT(*) INTO winner_count
        FROM bets b
        JOIN tickets t ON b.ticket_id = t.id
        WHERE b.category_id = category_uuid
        AND b.bet_value = actual_result
        AND t.payment_status IN ('paid', 'confirmed');
    ELSIF category_type = 'range' THEN
        -- For range bets, consider within 0.1 of actual result as winners
        SELECT COUNT(*) INTO winner_count
        FROM bets b
        JOIN tickets t ON b.ticket_id = t.id
        WHERE b.category_id = category_uuid
        AND ABS(b.bet_value::DECIMAL - actual_result::DECIMAL) <= 0.1
        AND t.payment_status IN ('paid', 'confirmed');
    ELSE
        -- For exact matches
        SELECT COUNT(*) INTO winner_count
        FROM bets b
        JOIN tickets t ON b.ticket_id = t.id
        WHERE b.category_id = category_uuid
        AND b.bet_value = actual_result
        AND t.payment_status IN ('paid', 'confirmed');
    END IF;
    
    -- Calculate payout per winner
    IF winner_count > 0 THEN
        payout_per_winner := total_pot / winner_count;
    ELSE
        payout_per_winner := 0;
    END IF;
    
    -- Return winners with their payouts
    IF category_type = 'multiple_choice' THEN
        RETURN QUERY
        SELECT 
            b.id as bet_id,
            t.user_id,
            b.ticket_id,
            b.bet_amount,
            payout_per_winner as payout_amount
        FROM bets b
        JOIN tickets t ON b.ticket_id = t.id
        WHERE b.category_id = category_uuid
        AND b.bet_value = actual_result
        AND t.payment_status IN ('paid', 'confirmed');
    ELSIF category_type = 'range' THEN
        RETURN QUERY
        SELECT 
            b.id as bet_id,
            t.user_id,
            b.ticket_id,
            b.bet_amount,
            payout_per_winner as payout_amount
        FROM bets b
        JOIN tickets t ON b.ticket_id = t.id
        WHERE b.category_id = category_uuid
        AND ABS(b.bet_value::DECIMAL - actual_result::DECIMAL) <= 0.1
        AND t.payment_status IN ('paid', 'confirmed');
    ELSE
        RETURN QUERY
        SELECT 
            b.id as bet_id,
            t.user_id,
            b.ticket_id,
            b.bet_amount,
            payout_per_winner as payout_amount
        FROM bets b
        JOIN tickets t ON b.ticket_id = t.id
        WHERE b.category_id = category_uuid
        AND b.bet_value = actual_result
        AND t.payment_status IN ('paid', 'confirmed');
    END IF;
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

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tickets_updated_at BEFORE UPDATE ON tickets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger to auto-generate ticket numbers
CREATE OR REPLACE FUNCTION set_ticket_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.ticket_number IS NULL OR NEW.ticket_number = '' THEN
        NEW.ticket_number := generate_ticket_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_ticket_number_trigger
    BEFORE INSERT ON tickets
    FOR EACH ROW EXECUTE FUNCTION set_ticket_number();

-- Trigger to auto-generate receipt numbers
CREATE OR REPLACE FUNCTION set_receipt_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.receipt_number IS NULL OR NEW.receipt_number = '' THEN
        NEW.receipt_number := generate_receipt_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_receipt_number_trigger
    BEFORE INSERT ON receipts
    FOR EACH ROW EXECUTE FUNCTION set_receipt_number();
