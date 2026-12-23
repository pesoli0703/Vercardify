-- Vercardify Initial Database Schema
-- Privacy-by-design: NO redeemable gift card PINs, claim codes, or barcodes are stored.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enum-like checks & helper triggers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin allowlist table (linked to Supabase Auth users)
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default 'Administrator',
  role text not null default 'reviewer' check (role in ('owner', 'admin', 'reviewer')),
  created_at timestamptz not null default now()
);

-- Security definer helper so RLS policies can check admin membership cleanly
create or replace function public.is_vercardify_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- Gift card brands directory (managed by admins; active rows publicly readable)
-- ---------------------------------------------------------------------------
create table if not exists public.gift_card_brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  category text not null default 'Retail & Digital',
  official_url text not null,
  balance_instructions text not null,
  accent_color text not null default '#17324d',
  supported_currencies text[] not null default array['USD', 'GBP', 'EUR', 'CAD', 'NGN'],
  is_active boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_gift_card_brands_updated_at on public.gift_card_brands;
create trigger trg_gift_card_brands_updated_at
  before update on public.gift_card_brands
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Verification enquiries (STRICTLY no PIN, redemption code, or barcode fields)
-- ---------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  brand_id uuid references public.gift_card_brands(id) on delete set null,
  brand_name text not null,
  currency text not null default 'USD' check (char_length(currency) between 3 and 5),
  denomination numeric(12, 2) not null check (denomination > 0 and denomination <= 1000000),
  card_region text not null default 'United States',
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  customer_notes text,
  status text not null default 'pending' check (status in ('pending', 'under_review', 'verified', 'rejected')),
  review_outcome text,
  internal_notes text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_enquiries_status on public.enquiries(status);
create index if not exists idx_enquiries_brand_id on public.enquiries(brand_id);
create index if not exists idx_enquiries_created_at on public.enquiries(created_at desc);
create index if not exists idx_enquiries_email_lower on public.enquiries(lower(customer_email));
create index if not exists idx_enquiries_reference_upper on public.enquiries(upper(reference_code));

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Audit trail / status history for enquiries
-- ---------------------------------------------------------------------------
create table if not exists public.enquiry_events (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  event_type text not null check (event_type in ('submitted', 'status_changed', 'outcome_recorded', 'internal_note', 'notification_sent')),
  old_status text check (old_status is null or old_status in ('pending', 'under_review', 'verified', 'rejected')),
  new_status text check (new_status is null or new_status in ('pending', 'under_review', 'verified', 'rejected')),
  note text,
  is_customer_visible boolean not null default false,
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text,
  created_at timestamptz not null default now()
);

create index if not exists idx_enquiry_events_enquiry_id on public.enquiry_events(enquiry_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Customer notification log
-- ---------------------------------------------------------------------------
create table if not exists public.enquiry_notifications (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  recipient_email text not null,
  subject text not null,
  message text not null,
  channel text not null default 'email' check (channel in ('email')),
  delivery_status text not null check (delivery_status in ('sent', 'queued', 'failed', 'skipped_no_provider')),
  provider text,
  provider_message_id text,
  error_message text,
  sent_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_enquiry_notifications_enquiry_id on public.enquiry_notifications(enquiry_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Contact / support messages
-- ---------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null default 'General enquiry',
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_status on public.contact_messages(status, created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security (RLS)
-- ---------------------------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.gift_card_brands enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_events enable row level security;
alter table public.enquiry_notifications enable row level security;
alter table public.contact_messages enable row level security;

-- admin_users: only authenticated admins can read their own row / list admins
drop policy if exists "admin_users_read" on public.admin_users;
create policy "admin_users_read"
  on public.admin_users for select
  to authenticated
  using (user_id = auth.uid() or public.is_vercardify_admin());

-- gift_card_brands: public reads active rows; admins manage all rows
drop policy if exists "brands_public_read_active" on public.gift_card_brands;
create policy "brands_public_read_active"
  on public.gift_card_brands for select
  to anon, authenticated
  using (is_active = true or public.is_vercardify_admin());

drop policy if exists "brands_admin_insert" on public.gift_card_brands;
create policy "brands_admin_insert"
  on public.gift_card_brands for insert
  to authenticated
  with check (public.is_vercardify_admin());

drop policy if exists "brands_admin_update" on public.gift_card_brands;
create policy "brands_admin_update"
  on public.gift_card_brands for update
  to authenticated
  using (public.is_vercardify_admin())
  with check (public.is_vercardify_admin());

drop policy if exists "brands_admin_delete" on public.gift_card_brands;
create policy "brands_admin_delete"
  on public.gift_card_brands for delete
  to authenticated
  using (public.is_vercardify_admin());

-- enquiries: NO public SELECT/INSERT/UPDATE/DELETE directly.
-- Customer inserts and reference+email tracking happen via validated server API routes.
drop policy if exists "enquiries_admin_all" on public.enquiries;
create policy "enquiries_admin_all"
  on public.enquiries for all
  to authenticated
  using (public.is_vercardify_admin())
  with check (public.is_vercardify_admin());

-- enquiry_events: admins only
drop policy if exists "enquiry_events_admin_all" on public.enquiry_events;
create policy "enquiry_events_admin_all"
  on public.enquiry_events for all
  to authenticated
  using (public.is_vercardify_admin())
  with check (public.is_vercardify_admin());

-- enquiry_notifications: admins only
drop policy if exists "enquiry_notifications_admin_all" on public.enquiry_notifications;
create policy "enquiry_notifications_admin_all"
  on public.enquiry_notifications for all
  to authenticated
  using (public.is_vercardify_admin())
  with check (public.is_vercardify_admin());

-- contact_messages: admins only (public submits via validated server API route)
drop policy if exists "contact_messages_admin_all" on public.contact_messages;
create policy "contact_messages_admin_all"
  on public.contact_messages for all
  to authenticated
  using (public.is_vercardify_admin())
  with check (public.is_vercardify_admin());

-- ---------------------------------------------------------------------------
-- Seed official gift card brands
-- ---------------------------------------------------------------------------
insert into public.gift_card_brands (name, slug, category, official_url, balance_instructions, accent_color, supported_currencies, is_active, sort_order)
values
  ('Apple Gift Card', 'apple', 'Tech & Media', 'https://secure.store.apple.com/shop/giftcard/balance', 'Check your balance directly in your Apple Account settings or on Apple''s official gift card balance page.', '#1d1d1f', array['USD','GBP','EUR','CAD'], true, 10),
  ('Amazon Gift Card', 'amazon', 'Retail', 'https://www.amazon.com/gc/balance', 'Sign in to your Amazon account and open Gift Cards to view your balance or redeem directly with Amazon.', '#17324d', array['USD','GBP','EUR','CAD'], true, 20),
  ('Xbox Gift Card', 'xbox', 'Gaming', 'https://account.microsoft.com/billing/payments', 'Sign in to your Microsoft account under Payment & Billing to inspect your Microsoft/Xbox balance safely.', '#107c10', array['USD','GBP','EUR','CAD'], true, 30),
  ('Steam Gift Card', 'steam', 'Gaming', 'https://store.steampowered.com/account/', 'Log in to Steam and check Account Details on the official Steam Store website or desktop app.', '#1b2838', array['USD','GBP','EUR','CAD','NGN'], true, 40),
  ('Razer Gold', 'razer-gold', 'Gaming', 'https://gold.razer.com/', 'Sign in to your Razer Gold wallet on gold.razer.com to review wallet balances and transaction history.', '#3f7d20', array['USD','GBP','EUR','NGN'], true, 50),
  ('eBay Gift Card', 'ebay', 'Retail', 'https://www.ebay.com/gft/balance', 'Visit eBay''s official Gift Card Balance Checker while signed in to your eBay account.', '#0064d2', array['USD','GBP','CAD'], true, 60),
  ('Google Play', 'google-play', 'Tech & Media', 'https://play.google.com/store/account', 'Open Google Play Store, tap your profile icon, then Payments & subscriptions to check your balance.', '#0b8043', array['USD','GBP','EUR','CAD'], true, 70),
  ('PlayStation Store', 'playstation', 'Gaming', 'https://www.playstation.com/en-us/support/store/check-ps-store-wallet-balance/', 'Sign in to PlayStation Store or Account Management on your console to view wallet funds.', '#003791', array['USD','GBP','EUR','CAD'], true, 80),
  ('Sephora Gift Card', 'sephora', 'Beauty & Retail', 'https://www.sephora.com/beauty/giftcards', 'Use Sephora''s official Gift Card Balance page or ask an associate at an authorized Sephora store.', '#24211d', array['USD','CAD','GBP'], true, 90),
  ('Visa / Mastercard Prepaid', 'prepaid-visa-mastercard', 'Prepaid', 'https://consumer.ftc.gov/articles/avoiding-and-reporting-gift-card-scams', 'Use only the official cardholder portal printed on the back of your card or inside the issuer email. Beware of look-alike websites.', '#a84f00', array['USD','GBP','EUR','CAD'], true, 100)
on conflict (slug) do nothing;
