-- Supabase SQL Migration for Clients Table
-- Run this in your Supabase SQL Editor to set up the database schema

-- Create clients table with RLS (Row Level Security)
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  project TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('prospect', 'active', 'paused', 'completed')),
  last_contact DATE NOT NULL,
  follow_up DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on user_id for faster queries
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);

-- Enable Row Level Security
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only read their own clients
CREATE POLICY "Users can read their own clients" ON clients
  FOR SELECT
  USING (auth.uid() = user_id);

-- Create policy: Users can insert their own clients
CREATE POLICY "Users can create their own clients" ON clients
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can update their own clients
CREATE POLICY "Users can update their own clients" ON clients
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can delete their own clients
CREATE POLICY "Users can delete their own clients" ON clients
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
