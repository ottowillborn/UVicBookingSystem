-- Make sure the rooms table exists (remove if migrations already made it)
-- CREATE TABLE IF NOT EXISTS rooms (
--   id SERIAL PRIMARY KEY,
--   name TEXT UNIQUE NOT NULL,
--   type TEXT NOT NULL,
--   capacity INTEGER NOT NULL,
--   building TEXT NOT NULL,
--   url TEXT
-- );

-- Insert sample data
INSERT INTO rooms (name, type, capacity, building, url) VALUES
  ('MAC A144', 'lecture hall', 350, 'maclaurin', 'https://uvic.ca/mac-a144'),
  ('MAC D110', 'seminar room', 40, 'maclaurin', 'https://uvic.ca/mac-d110'),
  ('ECS 104', 'lab', 45, 'engineering/computer science', 'https://uvic.ca/ecs-104'),
  ('ECS 660', 'lecture hall', 120, 'engineering/computer science', 'https://uvic.ca/ecs-660'),
  ('CLE A118', 'seminar room', 30, 'clearihue', 'https://uvic.ca/cle-a118'),
  ('CLE B215', 'lecture hall', 200, 'clearihue', 'https://uvic.ca/cle-b215'),
  ('DTB A102', 'seminar room', 25, 'david turpin', 'https://uvic.ca/dtb-a102'),
  ('DSB C108', 'lecture hall', 150, 'david strong', 'https://uvic.ca/dsb-c108'),
  ('BWC 150', 'lab', 60, 'bob wright centre', 'https://uvic.ca/bwc-150'),
  ('FNH 020', 'seminar room', 20, 'fine arts & humanities', 'https://uvic.ca/fnh-020')
ON CONFLICT (name) DO NOTHING;
