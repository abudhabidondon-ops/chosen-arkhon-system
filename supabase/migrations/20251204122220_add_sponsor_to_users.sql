/*
  # Add Sponsor Tracking to Users

  1. Changes
    - Add sponsor_user_id column to users table
    - Create foreign key relationship to track upline/downline structure
    - Add index for better query performance

  2. Security
    - Maintains existing RLS policies
    - Allows proper team hierarchy tracking
*/

-- Add sponsor_user_id column to track upline
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'sponsor_user_id'
  ) THEN
    ALTER TABLE users ADD COLUMN sponsor_user_id uuid REFERENCES users(id);
  END IF;
END $$;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_users_sponsor ON users(sponsor_user_id);

-- Add comment for documentation
COMMENT ON COLUMN users.sponsor_user_id IS 'References the user who sponsored this member (upline)';
