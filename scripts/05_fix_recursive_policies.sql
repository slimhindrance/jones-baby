-- Fix infinite recursion in admin_roles policies
-- Drop the problematic policies first
DROP POLICY IF EXISTS "Super admins can manage all roles" ON admin_roles;
DROP POLICY IF EXISTS "Users can view own admin roles" ON admin_roles;

-- Create simpler admin_roles policies without recursion
-- Allow users to view their own admin roles
CREATE POLICY "Users can view own admin roles" ON admin_roles
    FOR SELECT USING (auth.uid() = user_id);

-- Allow authenticated users to insert admin roles (for initial setup)
CREATE POLICY "Authenticated users can create admin roles" ON admin_roles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own admin roles (but not delete)
CREATE POLICY "Users can update own admin roles" ON admin_roles
    FOR UPDATE USING (auth.uid() = user_id);

-- Since we removed authentication requirements for regular users,
-- make couples table fully accessible for reading
DROP POLICY IF EXISTS "Anyone can view active couples" ON couples;
CREATE POLICY "Anyone can view couples" ON couples
    FOR SELECT USING (true);

-- Simplify bet categories to be fully readable
DROP POLICY IF EXISTS "Anyone can view active bet categories" ON bet_categories;
CREATE POLICY "Anyone can view bet categories" ON bet_categories
    FOR SELECT USING (true);

-- Make couple images fully readable
DROP POLICY IF EXISTS "Anyone can view active couple images" ON couple_images;
CREATE POLICY "Anyone can view couple images" ON couple_images
    FOR SELECT USING (true);
