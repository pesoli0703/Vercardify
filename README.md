# Vercardify

**Vercardify** is a privacy-first gift card verification **enquiry** platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (Postgres + Auth + RLS)**, and **Vercel**.

> **Zero-PIN Security Design:** Vercardify never collects, validates, or stores redeemable gift card PINs, claim codes, serial numbers, or barcodes. Client and server validators actively reject PIN-like patterns.

## Customer-Facing Website
- **`/`** — Landing page with embedded verification enquiry form, workflow guide, brand previews, security callout, and testimonials.
- **`/enquire`** — Dedicated enquiry submission form (supports `?brand=<slug>` preselection). No account registration required. Generates a unique reference code (`VCF-YYYYMMDD-XXXXXX`).
- **`/track`** — Live enquiry status tracker requiring both **reference number** and **email address**, showing progress (`Pending` → `Under Review` → `Verified` / `Rejected`), review outcome, and timeline.
- **`/brands`** — Searchable official gift card balance-check directory & safety checklist linking directly to issuer sites.
- **`/contact`** — Support form stored in Supabase.

## Private Admin Dashboard
Protected by **Supabase Auth** plus strict membership checks in `public.admin_users` and Row Level Security (RLS).
- **`/admin/login`** — Administrator sign-in.
- **`/admin`** — Overview metrics, status breakdown, brand volume, reported face value by currency, and recent enquiries.
- **`/admin/enquiries`** — Searchable, filterable enquiry queue with CSV export.
- **`/admin/enquiries/[id]`** — Review workspace to update status (`Pending`, `Under Review`, `Verified`, `Rejected`), record customer-visible outcomes, maintain private internal notes, view full audit history, and send email notifications.
- **`/admin/brands`** — Manage supported gift card brands and official balance-check links.
- **`/admin/messages`** — Support inbox for contact form submissions.
- **`/admin/notifications`** — Email delivery log and provider configuration status.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and fill in your Supabase credentials (and optional Resend credentials for live email delivery):
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=https://vercardify.vercel.app
RESEND_API_KEY=
EMAIL_FROM=Vercardify <notifications@yourdomain.com>
```

### 3. Initialize Supabase
Run `supabase/migrations/20261223000000_init_vercardify.sql` in your Supabase SQL Editor (or via `supabase db push`), disable public signups in Supabase Auth, and add your first admin user as documented in [`supabase/README.md`](./supabase/README.md).

### 4. Run locally
```bash
npm run dev
```
