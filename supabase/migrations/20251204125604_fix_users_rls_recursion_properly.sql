/*
  # Fix Infinite Recursion in Users RLS Policies

  1. Problem
    - The "Admins can view all users" and "Admins can update user roles" policies cause infinite recursion
    - They check the users table within RLS policies, which triggers the same policies again
  
  2. Solution
    - Drop all problematic policies that query the users table within themselves
    - Keep simple policies that only check auth.uid()
    - Admin functionality will be handled through security definer functions or edge functions
  
  3. Security
    - Users can view their own profile
    - Users can update their own profile
    - Users can insert their profile during signup
    - Admin operations will require separate secure backend functions
*/

-- Drop all policies that cause recursion by checking the users table
DROP POLICY IF EXISTS "Admins can view all users" ON users;
DROP POLICY IF EXISTS "Admins can update user roles" ON users;

-- Keep only the safe policies that don't cause recursion
-- These policies are already in place, but we list them here for clarity:
-- 1. "Users can view their own profile" - uses (auth.uid() = id)
-- 2. "Users can update own profile" - uses (auth.uid() = id)
-- 3. "Users can insert profile during signup" - uses (auth.uid() = id)
