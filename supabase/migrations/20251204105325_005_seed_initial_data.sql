/*
  # Seed Initial Data

  1. Data Seeding
    - Motivational Quotes (Taglish)
    - Badges (5 levels)
    - Onboarding Steps (7 steps)
    - Income Simulator Config (default configuration)
    - Sample Training Items

  2. Notes
    - This provides initial data for the system
    - Quotes are a mix of Taglish and English for motivation
*/

-- Motivational Quotes
INSERT INTO motivational_quotes (text, author, is_active, language) VALUES
('Motivation is the spark, pero consistency ang gasolina.', 'CHOSEN ARKHON', true, 'Taglish'),
('Huwag kang susuko, magpahinga lang.', 'CHOSEN ARKHON', true, 'Taglish'),
('Every NO brings you closer sa YES. Keep going!', 'CHOSEN ARKHON', true, 'Taglish'),
('Your network is your net worth. Build it daily!', 'CHOSEN ARKHON', true, 'English'),
('Success is not about luck, it''s about daily action.', 'CHOSEN ARKHON', true, 'English'),
('Ang difference ng winners at losers? Winners take action kahit takot.', 'CHOSEN ARKHON', true, 'Taglish'),
('Dream big, start small, but most importantly START.', 'CHOSEN ARKHON', true, 'English'),
('Hindi ka mag-isa sa journey na ''to. We rise together!', 'CHOSEN ARKHON', true, 'Taglish'),
('Your future self will thank you for not giving up today.', 'CHOSEN ARKHON', true, 'English'),
('Consistency beats intensity. Kahit konti, basta araw-araw.', 'CHOSEN ARKHON', true, 'Taglish')
ON CONFLICT DO NOTHING;

-- Badges
INSERT INTO badges (name, code, description, required_points, level, is_active) VALUES
('Bronze Starter', 'BRONZE_STARTER', 'First steps into the CHOSEN ARKHON journey!', 50, 'Bronze', true),
('Silver Builder', 'SILVER_BUILDER', 'Building momentum and taking consistent action!', 150, 'Silver', true),
('Gold Leader', 'GOLD_LEADER', 'Leading by example and inspiring others!', 300, 'Gold', true),
('Platinum Mentor', 'PLATINUM_MENTOR', 'Mentoring and duplicating success!', 600, 'Platinum', true),
('Diamond ArkhoN', 'DIAMOND_ARKHON', 'Elite performer and true CHOSEN ARKHON!', 1000, 'Diamond', true)
ON CONFLICT (code) DO NOTHING;

-- Onboarding Steps
INSERT INTO onboarding_steps (title, description, order_index, category, is_active) VALUES
('Watch JC Business Overview', 'Understand the JC business model and compensation plan', 1, 'AccountSetup', true),
('Create JC Account + Shoplink', 'Set up your official JC account and personal shoplink', 2, 'AccountSetup', true),
('Join Official CHOSEN ARKHON Groups', 'Connect with the team on Facebook and other platforms', 3, 'System', true),
('Post First Product Story', 'Share your first testimonial or product story on social media', 4, 'Skills', true),
('Attend First Coaching / Training', 'Join a live training session or coaching call', 5, 'Mindset', true),
('Write Top 20 Names List', 'List down 20 people you can share the opportunity with', 6, 'Skills', true),
('Schedule First 3 Presentations', 'Book your first 3 product or business presentations', 7, 'Skills', true)
ON CONFLICT DO NOTHING;

-- Income Simulator Config
INSERT INTO income_simulator_configs (name, base_pair_income, pairs_per_level, max_levels, notes, is_active) VALUES
('Default Binary Plan', 500, 1, 10, 'Standard binary compensation model with $500 per pair', true)
ON CONFLICT DO NOTHING;

-- Sample Training Items
INSERT INTO training_items (title, type, level, topic, duration_minutes, url, description, is_active) VALUES
('The ABC Rule: Always Be Connecting', 'Video', 'Beginner', 'Mindset', 15, '#', 'Learn the foundation of network marketing success', true),
('How to Prospect on Facebook', 'Video', 'Beginner', 'Prospecting', 20, '#', 'Master the art of prospecting on social media', true),
('Handling Objections Like a Pro', 'Script', 'Intermediate', 'Closing', 10, '#', 'Scripts and techniques for common objections', true),
('Product Training: JC Essentials', 'PDF', 'Beginner', 'ProductTraining', 30, '#', 'Complete guide to JC products and benefits', true),
('Duplication System Blueprint', 'Video', 'Advanced', 'Duplication', 45, '#', 'Create a system your team can duplicate easily', true),
('Instagram Stories for Business', 'Video', 'Intermediate', 'SocialMedia', 25, '#', 'Use Instagram stories to attract prospects', true),
('Leadership Principles', 'Video', 'Advanced', 'Leadership', 40, '#', 'Develop leadership skills to grow your team', true),
('Daily Prospecting Checklist', 'Checklist', 'Beginner', 'Prospecting', 5, '#', 'Daily action checklist for consistent results', true)
ON CONFLICT DO NOTHING;
