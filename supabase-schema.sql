-- FabrIQ Supabase Schema
-- Run this in your Supabase SQL Editor

-- Wardrobe items table
create table if not exists wardrobe_items (
  id text primary key,
  user_id text,
  category text check (category in ('tops','bottoms','dresses','jackets','accessories')),
  image_url text not null,
  dominant_colors text[],
  fabric_type text,
  name text,
  created_at timestamp with time zone default now()
);

-- Color palettes table
create table if not exists color_palettes (
  id text primary key,
  user_id text,
  name text not null,
  colors text[] not null,
  source text check (source in ('ai','scan','bluetooth')),
  saved boolean default false,
  fabric_type text,
  created_at timestamp with time zone default now()
);

-- Outfit previews table
create table if not exists outfit_previews (
  id text primary key,
  user_id text,
  body_image_url text,
  clothing_image_url text,
  preview_url text,
  ai_description text,
  saved boolean default false,
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table wardrobe_items enable row level security;
alter table color_palettes enable row level security;
alter table outfit_previews enable row level security;

-- Policies (open for anonymous access - add auth later)
create policy "anon read wardrobe" on wardrobe_items for select using (true);
create policy "anon insert wardrobe" on wardrobe_items for insert with check (true);
create policy "anon delete wardrobe" on wardrobe_items for delete using (true);

create policy "anon read palettes" on color_palettes for select using (true);
create policy "anon insert palettes" on color_palettes for insert with check (true);
create policy "anon update palettes" on color_palettes for update using (true);
create policy "anon delete palettes" on color_palettes for delete using (true);

create policy "anon read outfits" on outfit_previews for select using (true);
create policy "anon insert outfits" on outfit_previews for insert with check (true);
create policy "anon delete outfits" on outfit_previews for delete using (true);

-- Storage bucket (run in Storage tab, not SQL)
-- Create a public bucket named: clothing-images
