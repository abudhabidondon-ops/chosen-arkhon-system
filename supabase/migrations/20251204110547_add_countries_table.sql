/*
  # Add Countries Reference Table

  1. New Tables
    - `countries`
      - `id` (uuid, primary key)
      - `name` (text, unique) - Full country name
      - `code` (text, unique) - ISO 2-letter country code
      - `is_active` (boolean) - Whether country is active for selection
      - `display_order` (integer) - Sort order for dropdowns
      - `created_at` (timestamptz)

  2. Changes
    - Adds countries reference table with UAE, Qatar, and other common countries
    - This serves as a reference for country dropdowns in the UI
    - Existing country text fields in users, members, prospects, and testimonies remain unchanged

  3. Security
    - Enable RLS on countries table
    - Add policy for all authenticated users to read countries
*/

-- Create countries table
CREATE TABLE IF NOT EXISTS countries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  code text UNIQUE NOT NULL,
  is_active boolean DEFAULT true,
  display_order integer DEFAULT 999,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE countries ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read countries
CREATE POLICY "Authenticated users can read countries"
  ON countries FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Insert common countries including UAE and Qatar
INSERT INTO countries (name, code, is_active, display_order) VALUES
('United Arab Emirates', 'AE', true, 1),
('Qatar', 'QA', true, 2),
('Philippines', 'PH', true, 3),
('Saudi Arabia', 'SA', true, 4),
('Kuwait', 'KW', true, 5),
('Bahrain', 'BH', true, 6),
('Oman', 'OM', true, 7),
('Singapore', 'SG', true, 8),
('Malaysia', 'MY', true, 9),
('Hong Kong', 'HK', true, 10),
('United States', 'US', true, 11),
('Canada', 'CA', true, 12),
('United Kingdom', 'GB', true, 13),
('Australia', 'AU', true, 14)
ON CONFLICT (code) DO NOTHING;