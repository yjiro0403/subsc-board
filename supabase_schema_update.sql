
-- Run this in your Supabase SQL Editor
alter table subscriptions 
add column start_date date,
add column cancellation_date date,
add column status text default 'Active';
