-- Run this in your Supabase SQL Editor

ALTER TABLE subscriptions
ADD COLUMN frequency INTEGER DEFAULT 1,
ADD COLUMN notes TEXT,
ADD COLUMN url TEXT;
