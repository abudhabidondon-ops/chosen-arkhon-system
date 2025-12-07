/*
  # Create Demo Test Accounts for Each Role

  1. Purpose
    - Create test user records for Admin, Leader, and Member roles
    - Allow easy testing of role-specific features

  2. Test Accounts Created
    - Admin: admin@chosen.com
    - Leader: leader@chosen.com
    - Member: member@chosen.com

  3. Notes
    - Users need to sign up through the signup page with these emails
    - Once signed up, they will have the correct roles assigned
    - These records ensure the roles are properly set
*/

-- Insert Admin user
DO $$
BEGIN
  -- Check if admin user doesn't exist, then insert
  IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@chosen.com') THEN
    INSERT INTO users (email, full_name, role, country, whatsapp_number, facebook_profile, created_at)
    VALUES (
      'admin@chosen.com',
      'Admin User',
      'Admin',
      'Philippines',
      '+639123456789',
      'facebook.com/admin',
      NOW()
    );
  ELSE
    -- Update existing user to Admin role
    UPDATE users 
    SET role = 'Admin', full_name = 'Admin User'
    WHERE email = 'admin@chosen.com';
  END IF;
END $$;

-- Insert Leader user
DO $$
DECLARE
  admin_id uuid;
  leader_user_id uuid;
BEGIN
  -- Get admin user id
  SELECT id INTO admin_id FROM users WHERE email = 'admin@chosen.com';
  
  -- Check if leader user doesn't exist, then insert
  IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'leader@chosen.com') THEN
    INSERT INTO users (email, full_name, role, country, whatsapp_number, facebook_profile, sponsor_user_id, created_at)
    VALUES (
      'leader@chosen.com',
      'Leader User',
      'Leader',
      'Philippines',
      '+639123456790',
      'facebook.com/leader',
      admin_id,
      NOW()
    )
    RETURNING id INTO leader_user_id;
  ELSE
    -- Update existing user to Leader role
    UPDATE users 
    SET role = 'Leader', full_name = 'Leader User', sponsor_user_id = admin_id
    WHERE email = 'leader@chosen.com'
    RETURNING id INTO leader_user_id;
  END IF;
END $$;

-- Insert Member user
DO $$
DECLARE
  leader_id uuid;
  member_user_id uuid;
  member_record_id uuid;
BEGIN
  -- Get leader user id
  SELECT id INTO leader_id FROM users WHERE email = 'leader@chosen.com';
  
  -- Check if member user doesn't exist, then insert
  IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'member@chosen.com') THEN
    INSERT INTO users (email, full_name, role, country, whatsapp_number, facebook_profile, sponsor_user_id, created_at)
    VALUES (
      'member@chosen.com',
      'Member User',
      'Member',
      'Philippines',
      '+639123456791',
      'facebook.com/member',
      leader_id,
      NOW()
    )
    RETURNING id INTO member_user_id;
  ELSE
    -- Update existing user to Member role
    UPDATE users 
    SET role = 'Member', full_name = 'Member User', sponsor_user_id = leader_id
    WHERE email = 'member@chosen.com'
    RETURNING id INTO member_user_id;
  END IF;

  -- Create member profile if it doesn't exist
  IF member_user_id IS NOT NULL THEN
    INSERT INTO members (user_id, rank, onboarding_status, sponsor_user_id, join_date, notes, created_at)
    VALUES (
      member_user_id,
      'NewWholesaler',
      'InProgress',
      leader_id,
      NOW(),
      'Test member account',
      NOW()
    )
    ON CONFLICT (user_id) DO UPDATE
    SET onboarding_status = 'InProgress'
    RETURNING id INTO member_record_id;

    -- Add onboarding progress for the member
    INSERT INTO member_onboarding_progress (member_id, onboarding_step_id, status, created_at)
    SELECT 
      member_record_id,
      id,
      'NotStarted',
      NOW()
    FROM onboarding_steps
    WHERE is_active = true
    ON CONFLICT DO NOTHING;
  END IF;
END $$;
