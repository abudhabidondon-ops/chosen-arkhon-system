/*
  # Add User Management Policies for Admins

  1. Changes
    - Add SELECT policy for Admins to view all users
    - Add UPDATE policy for Admins to change user roles
    - Ensures Admins cannot change their own role (security measure)

  2. Security
    - Only Admins can view all users and manage roles
    - Regular users can only view/update their own profile (existing policies)
    - Admins cannot demote themselves (prevents lockout)
*/

-- Allow Admins to view all users
CREATE POLICY "Admins can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'Admin'
    )
  );

-- Allow Admins to update user roles (but not their own)
CREATE POLICY "Admins can update user roles"
  ON users FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'Admin'
    )
    AND users.id != auth.uid()
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'Admin'
    )
    AND users.id != auth.uid()
  );
