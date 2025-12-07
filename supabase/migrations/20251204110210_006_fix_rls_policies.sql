/*
  # Fix RLS Policies for User Creation

  1. Changes
    - Add INSERT policy for users table during signup
    - Add UPDATE policy for users to update own profile
    - Add INSERT policy for members table
    - Add UPDATE policy for members table
    - Add missing INSERT policies for other tables

  2. Security
    - Users can create their own record during signup
    - Users can update their own profile
    - Maintains security with auth.uid() checks
*/

-- Users table policies
CREATE POLICY "Users can insert own profile during signup"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Members table policies
CREATE POLICY "Users can insert own member record"
  ON members FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own member record"
  ON members FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Daily activity scores policies
CREATE POLICY "Users can insert own activity scores"
  ON daily_activity_scores FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own activity scores"
  ON daily_activity_scores FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Prospects DELETE policy
CREATE POLICY "Users can delete own prospects"
  ON prospects FOR DELETE
  TO authenticated
  USING (assigned_to_user_id = auth.uid());

-- Activity log DELETE policy
CREATE POLICY "Users can delete own activity"
  ON activity_log FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Allow unauthenticated users to create their account
DROP POLICY IF EXISTS "Users can insert own profile during signup" ON users;

CREATE POLICY "Users can insert profile during signup"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own member record" ON members;

CREATE POLICY "Users can insert member record"
  ON members FOR INSERT
  WITH CHECK (user_id = auth.uid());
