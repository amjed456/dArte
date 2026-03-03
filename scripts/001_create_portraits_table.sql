-- Create portraits table
CREATE TABLE IF NOT EXISTS portraits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  cost DECIMAL(10, 2) NOT NULL DEFAULT 0,
  measure TEXT NOT NULL,
  note TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE portraits ENABLE ROW LEVEL SECURITY;

-- Allow public read/write for anon key (required for app to work)
-- If you get "policy already exists" errors, the table is set up - you can ignore them
DROP POLICY IF EXISTS "Allow public read access" ON portraits;
DROP POLICY IF EXISTS "Allow public insert" ON portraits;
DROP POLICY IF EXISTS "Allow public update" ON portraits;
DROP POLICY IF EXISTS "Allow public delete" ON portraits;
CREATE POLICY "Allow public read access" ON portraits FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON portraits FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update" ON portraits FOR UPDATE USING (true);
CREATE POLICY "Allow public delete" ON portraits FOR DELETE USING (true);
