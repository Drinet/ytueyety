/*
  # Create email submissions tracking table

  1. New Tables
    - `email_submissions`
      - `id` (uuid, primary key)
      - `ip_address` (text) - Client IP address
      - `email` (text) - Submitted email
      - `phone` (text) - Submitted phone number
      - `message` (text) - Additional message
      - `created_at` (timestamptz) - Submission timestamp
  
  2. Security
    - Enable RLS on `email_submissions` table
    - No public access policies (backend-only table)
  
  3. Indexes
    - Index on `ip_address` for fast lookups
    - Index on `created_at` for time-based queries
*/

CREATE TABLE IF NOT EXISTS email_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address text NOT NULL,
  email text NOT NULL,
  phone text,
  message text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE email_submissions ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_email_submissions_ip ON email_submissions(ip_address);
CREATE INDEX IF NOT EXISTS idx_email_submissions_created_at ON email_submissions(created_at);