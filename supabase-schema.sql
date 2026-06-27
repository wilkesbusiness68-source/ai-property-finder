-- AI Property Finder Schema
-- Run this in your Supabase SQL Editor (supabase.com → project → SQL Editor)
-- Uses prefixed table names (buyer_*) to avoid conflicts with ZJ CRM tables

-- BUYER CLIENTS
create table if not exists buyer_clients (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  name text not null,
  email text,
  phone text,
  budget_min integer,
  budget_max integer,
  preferred_locations text[],
  property_type text,
  bedrooms_min integer,
  bathrooms_min integer,
  car_spaces integer,
  land_size_min integer,
  investment_type text,
  must_haves text[],
  nice_to_haves text[],
  excluded_features text[],
  notes text,
  status text default 'Active'
);

-- BUYER PROPERTIES
create table if not exists buyer_properties (
  id uuid primary key default gen_random_uuid(),
  domain_listing_id text unique,
  address text,
  suburb text,
  state text,
  postcode text,
  price integer,
  bedrooms integer,
  bathrooms integer,
  car_spaces integer,
  land_size integer,
  property_type text,
  features text[],
  description text,
  images text[],
  listing_url text,
  days_on_market integer,
  fetched_at timestamptz default now()
);

-- BUYER MATCHES
create table if not exists buyer_matches (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  client_id uuid references buyer_clients(id) on delete cascade,
  property_id uuid references buyer_properties(id) on delete cascade,
  match_score integer,
  score_breakdown jsonb,
  strengths text[],
  considerations text[],
  red_flags text[],
  ai_commentary text,
  status text default 'New',
  pdf_url text,
  unique(client_id, property_id)
);

-- BUYER INSPECTIONS
create table if not exists buyer_inspections (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references buyer_matches(id) on delete cascade,
  exterior_score integer,
  interior_score integer,
  kitchen_score integer,
  bathroom_score integer,
  flooring_score integer,
  roof_score integer,
  structural_score integer,
  neighbourhood_score integer,
  noise_score integer,
  renovation_required boolean,
  estimated_reno_cost integer,
  notes text,
  photos text[],
  submitted_at timestamptz
);

-- RLS
alter table buyer_clients     enable row level security;
alter table buyer_properties  enable row level security;
alter table buyer_matches      enable row level security;
alter table buyer_inspections  enable row level security;

-- Open policies for single-agent use (tighten when adding auth)
create policy "Allow all" on buyer_clients    for all using (true) with check (true);
create policy "Allow all" on buyer_properties for all using (true) with check (true);
create policy "Allow all" on buyer_matches    for all using (true) with check (true);
create policy "Allow all" on buyer_inspections for all using (true) with check (true);
