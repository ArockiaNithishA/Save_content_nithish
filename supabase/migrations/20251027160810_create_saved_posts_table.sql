/*
  # Create Saved LinkedIn Posts Table

  1. New Tables
    - `saved_posts`
      - `id` (uuid, primary key) - Unique identifier for the saved post
      - `post_id` (text, unique) - LinkedIn post ID from the content script
      - `author_name` (text) - Name of the post author
      - `author_title` (text) - Title/headline of the post author
      - `author_image` (text) - URL to author's profile image
      - `author_profile_url` (text) - URL to author's LinkedIn profile
      - `content` (text) - Full text content of the post
      - `images` (jsonb) - Array of image URLs from the post
      - `post_url` (text) - URL to the original LinkedIn post
      - `timestamp` (timestamptz) - When the post was originally published
      - `saved_at` (timestamptz) - When the post was saved by the user
      - `created_at` (timestamptz) - Record creation timestamp

  2. Security
    - Enable RLS on `saved_posts` table
    - Add policy for users to read all saved posts
    - Add policy for the extension to insert new saved posts

  3. Notes
    - Posts are stored globally (not per-user) for simplicity
    - Using post_id as unique constraint to prevent duplicate saves
    - Images stored as JSONB array for flexibility
*/

CREATE TABLE IF NOT EXISTS saved_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id text UNIQUE NOT NULL,
  author_name text DEFAULT '',
  author_title text DEFAULT '',
  author_image text DEFAULT '',
  author_profile_url text DEFAULT '',
  content text DEFAULT '',
  images jsonb DEFAULT '[]'::jsonb,
  post_url text DEFAULT '',
  timestamp timestamptz DEFAULT now(),
  saved_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE saved_posts ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read saved posts (public access)
CREATE POLICY "Anyone can read saved posts"
  ON saved_posts
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Allow anyone to insert saved posts (public access)
CREATE POLICY "Anyone can insert saved posts"
  ON saved_posts
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow anyone to delete saved posts (public access)
CREATE POLICY "Anyone can delete saved posts"
  ON saved_posts
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- Create index on post_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_saved_posts_post_id ON saved_posts(post_id);

-- Create index on saved_at for sorting
CREATE INDEX IF NOT EXISTS idx_saved_posts_saved_at ON saved_posts(saved_at DESC);
