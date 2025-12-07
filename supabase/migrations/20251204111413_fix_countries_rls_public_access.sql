/*
  # Fix Countries RLS for Public Access

  1. Changes
    - Update RLS policy on countries table to allow public read access
    - This is needed because the signup page (unauthenticated) needs to display countries

  2. Security
    - Allow anonymous users to read active countries
    - This is safe as countries are reference data, not sensitive user data
*/

-- Drop existing policy
DROP POLICY IF EXISTS "Authenticated users can read countries" ON countries;

-- Create new policy allowing public read access to active countries
CREATE POLICY "Anyone can read active countries"
  ON countries FOR SELECT
  USING (is_active = true);