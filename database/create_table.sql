-- Create saved_conversations table for Conversation Saver Chrome Extension
CREATE TABLE saved_conversations (
    id BIGSERIAL PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    type TEXT NOT NULL,
    source TEXT NOT NULL,
    current_message TEXT,
    turns JSONB,
    url TEXT,
    title TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    saved_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for better query performance
CREATE INDEX idx_saved_conversations_type ON saved_conversations(type);
CREATE INDEX idx_saved_conversations_saved_at ON saved_conversations(saved_at DESC);