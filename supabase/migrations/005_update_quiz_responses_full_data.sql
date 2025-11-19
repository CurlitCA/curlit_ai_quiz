-- Update quiz_responses table to store full AI response data
-- Add columns for complete AI response tracking

-- Add user_id column for anonymous authentication
ALTER TABLE quiz_responses 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Add columns for full AI response data
ALTER TABLE quiz_responses 
ADD COLUMN IF NOT EXISTS hair_type_name TEXT,
ADD COLUMN IF NOT EXISTS hair_type_description TEXT,
ADD COLUMN IF NOT EXISTS routine_steps JSONB,
ADD COLUMN IF NOT EXISTS product_instructions JSONB,
ADD COLUMN IF NOT EXISTS upsell_message TEXT,
ADD COLUMN IF NOT EXISTS hair_type TEXT;

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_quiz_responses_user_id ON quiz_responses(user_id);

-- Enable Row Level Security
ALTER TABLE quiz_responses ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to recreate them)
DROP POLICY IF EXISTS "Users can insert their own quiz responses" ON quiz_responses;
DROP POLICY IF EXISTS "Users can read their own quiz responses" ON quiz_responses;
DROP POLICY IF EXISTS "Anonymous users can insert quiz responses" ON quiz_responses;

-- Policy: Allow authenticated users (including anonymous) to insert their own records
CREATE POLICY "Users can insert their own quiz responses"
ON quiz_responses
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Policy: Allow users to read their own records
CREATE POLICY "Users can read their own quiz responses"
ON quiz_responses
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Policy: Allow anonymous users to insert (they will have user_id from anonymous auth)
CREATE POLICY "Anonymous users can insert quiz responses"
ON quiz_responses
FOR INSERT
TO anon
WITH CHECK (true);

-- Note: Anonymous users will need to use their anonymous user_id to read their data
-- This is handled via the authenticated policy since anonymous auth creates a user in auth.users

