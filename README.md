# LearnDepth Innovation & Technology Fellowship (LITF)

Official web platform and administration portal for the **LearnDepth Innovation & Technology Fellowship (LITF)** — *Learn. Build. Innovate.*

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Backend / Database / Auth**: Supabase (PostgreSQL, Row Level Security, Supabase Auth, `@supabase/ssr`)

---

## 1. Environment Variables

Copy `.env.example` to `.env.local` for local development and configure the same variables in your production hosting provider (e.g., Vercel):

| Variable | Scope | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (Browser & Server) | Your Supabase project URL (`https://<project-ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (Browser & Server) | Your Supabase `anon` / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only (Secret)** | Supabase `service_role` key used exclusively by `POST /api/applications` |

> **Security**: Never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`, never expose it to client components, and never commit `.env.local`.

---

## 2. Supabase Project & Database Setup

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor** and run the migrations in **exact order**:
   1. `supabase/migrations/0001_initial_schema.sql` — creates `admin_profiles`, `applications`, `application_reviews`, `application_events`, indexes, `updated_at` triggers, and RLS policies.
   2. `supabase/migrations/0002_application_form_fields.sql` — adds P03 form columns, creates `litf_application_seq` and `next_application_number()` (`LITF-YYYY-XXXX`), and enforces case-insensitive email uniqueness.
   3. `supabase/migrations/0003_review_workflow_adjustments.sql` — allows multiple internal reviews per admin over time and enables authenticated admins to read `admin_profiles` for reviewer/audit attribution.

### Creating the First Admin User

1. In Supabase Dashboard, go to **Authentication → Users** and click **Add user** (Email + Password, with Auto-Confirm enabled).
2. Copy the created user's **UUID** (`id`).
3. Run the following in the **SQL Editor**:

```sql
INSERT INTO public.admin_profiles (id, full_name, role)
VALUES (
  '<USER_UUID_FROM_AUTH_USERS>',
  'Admin Full Name',
  'SUPER_ADMIN'
);
```

Valid roles are `'ADMIN'` and `'SUPER_ADMIN'`.

---

## 3. Local Development & Verification

```bash
# Install dependencies
npm install

# Run ESLint
npm run lint

# Build for production
npm run build

# Start development server
npm run dev
```

---

## 4. Vercel Deployment Checklist

1. Push the repository to GitHub/GitLab/Bitbucket (confirm `.env.local` is not tracked).
2. Import the repository into **Vercel** (Framework Preset: **Next.js**).
3. Add all three environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) under **Project Settings → Environment Variables** for Production (and Preview if desired).
4. Ensure all three Supabase SQL migrations (`0001`, `0002`, `0003`) have been executed on the target Supabase project and at least one `admin_profiles` record exists.
5. Trigger deployment (`npm run build` / `next start`).
6. Verify post-deploy:
   - Public landing page (`/`) and application form (`/apply`) render cleanly.
   - Submitting a test application creates a `LITF-YYYY-XXXX` record and shows the confirmation screen; duplicate email returns `409`.
   - `/admin/dashboard` redirects unauthenticated users to `/admin/login`.
   - Non-admin Supabase users are rejected at `/admin/login`.
   - Admin login loads KPIs, `/admin/applications` filters/exports CSV, and `/admin/applications/[id]` saves status changes, internal reviews, and timeline events.
