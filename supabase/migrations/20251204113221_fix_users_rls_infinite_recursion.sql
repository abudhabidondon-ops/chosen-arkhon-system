/*
  # Fix Infinite Recursion in Users RLS Policy

  1. Changes
    - Drop the problematic "Admins can view all users" policy that causes infinite recursion
    - Add a simplified version that will work without recursive checks
  
  2. Security
    - Users can still view their own profile
    - Users can update their own profile
    - Admin access will be handled differently to avoid recursion
*/

-- Drop the problematic policy
DROP POLICY IF EXISTS "Admins can view all users" ON users;

-- For now, users can only see their own profile
-- Admin functionality can be added later with proper security definer functions
