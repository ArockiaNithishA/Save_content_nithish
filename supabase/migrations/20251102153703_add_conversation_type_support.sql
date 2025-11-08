/*
  # Add Support for ChatGPT and Gemini Conversations

  1. Changes to saved_posts table
    - Add `type` column (linkedin, chatgpt, gemini)
    - Add `source` column for source platform name
    - Add `turns` column (jsonb) for conversation turns
    - Rename to be more generic for different content types

  2. New Table
    - `saved_conversations`
      - Similar structure to saved_posts but for AI conversations
      - Stores prompt/answer pairs from ChatGPT and Gemini

  3. Security
    - Enable RLS on saved_conversations
    - Same public access policies as saved_posts
*/

-- Add type and source columns to existing saved_posts table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_posts' AND column_name = 'type'
  ) THEN
    ALTER TABLE saved_posts ADD COLUMN type text DEFAULT 'linkedin';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_posts' AND column_name = 'source'
  ) THEN
    ALTER TABLE saved_posts ADD COLUMN source text DEFAULT 'LinkedIn';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_posts' AND column_name = 'turns'
  ) THEN
    ALTER TABLE saved_posts ADD COLUMN turns jsonb DEFAULT '[]'::jsonb;
  END IF;
END $$;

-- Create saved_conversations table for AI conversations
CREATE TABLE IF NOT EXISTS saved_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id text UNIQUE NOT NULL,
  type text NOT NULL DEFAULT 'chatgpt',
  source text NOT NULL,
  current_message text DEFAULT '',
  turns jsonb DEFAULT '[]'::jsonb,
  url text DEFAULT '',
  title text DEFAULT '',
  timestamp timestamptz DEFAULT now(),
  saved_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE saved_conversations ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read saved conversations
CREATE POLICY "Anyone can read saved conversations"
  ON saved_conversations
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Allow anyone to insert saved conversations
CREATE POLICY "Anyone can insert saved conversations"
  ON saved_conversations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow anyone to delete saved conversations
CREATE POLICY "Anyone can delete saved conversations"
  ON saved_conversations
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_saved_conversations_conversation_id ON saved_conversations(conversation_id);
CREATE INDEX IF NOT EXISTS idx_saved_conversations_type ON saved_conversations(type);
CREATE INDEX IF NOT EXISTS idx_saved_conversations_saved_at ON saved_conversations(saved_at DESC);
CREATE INDEX IF NOT EXISTS idx_saved_posts_type ON saved_posts(type);
