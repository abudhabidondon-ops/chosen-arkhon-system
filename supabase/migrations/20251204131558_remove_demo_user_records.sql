/*
  # Remove Pre-Created Demo User Records

  1. Purpose
    - Remove user records that were pre-created without auth accounts
    - This allows users to sign up normally with demo account emails
    
  2. Changes
    - Delete admin@chosen.com, leader@chosen.com, member@chosen.com from users table
    - Delete any related member records
    
  3. Notes
    - Users can now sign up normally with these emails
    - The signup process will create both auth and user records properly
*/

-- Delete member records for demo accounts
DELETE FROM members WHERE user_id IN (
  SELECT id FROM users WHERE email IN ('admin@chosen.com', 'leader@chosen.com', 'member@chosen.com')
);

-- Delete demo user records
DELETE FROM users WHERE email IN ('admin@chosen.com', 'leader@chosen.com', 'member@chosen.com');
