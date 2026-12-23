# Supabase Setup for Vercardify

## 1. Run the Migration
Apply `supabase/migrations/20261223000000_init_vercardify.sql` via the Supabase SQL Editor or Supabase CLI (`supabase db push`).

This creates:
- `admin_users` — allowlist of authorized admin accounts (linked to `auth.users`)
- `gift_card_brands` — dynamic brand directory and official balance-check links (seeded with 10 major brands)
- `enquiries` — verification enquiries (strictly no redeemable PIN, claim code, or barcode columns)
- `enquiry_events` — audit log and customer-visible timeline events
- `enquiry_notifications` — email notification delivery log
- `contact_messages` — customer support inbox

All tables have Row Level Security (RLS) enabled.

## 2. Configure Auth
In **Supabase Dashboard → Authentication → Settings**:
- Enable **Email** provider.
- Recommended: **Disable public signups** (`disable_signup = true`) so only invited administrators can sign in.

## 3. Add Your First Administrator
1. Create a user under **Authentication → Users → Add User** (e.g., `admin@vercardify.com`).
2. Copy their `id` (UUID) and run:
   ```sql
   insert into public.admin_users (user_id, email, full_name, role)
   values ('<USER_UUID>', 'admin@vercardify.com', 'Vercardify Admin', 'owner');
   ```
3. Sign in at `/admin/login`.

## 4. Environment Variables
Add these to `.env.local` and Vercel Project Settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only)
- `NEXT_PUBLIC_APP_URL`
- Optional for live customer emails: `RESEND_API_KEY`, `EMAIL_FROM`
