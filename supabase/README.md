# Supabase Setup Instructions — Tharun Portfolio CMS

## 1. Create a Supabase Project

1. Sign in at <https://supabase.com/> and create a new PostgreSQL project.
2. Under **Authentication → Providers → Email**:
   - Keep **Email** enabled.
   - **Disable "Enable sign ups"** (or turn off "Allow new users to sign up" under *Auth → Sign In / Providers*) so **no public registration** is possible.

## 2. Run SQL Migrations

Open **SQL Editor** in your Supabase Dashboard and execute in order:

1. `supabase/migrations/001_portfolio_cms_schema.sql` — creates tables, triggers, indexes, `public.is_admin()`, RLS policies, and the `portfolio-media` storage bucket.
2. `supabase/migrations/002_seed_initial_data.sql` — transfers the existing confirmed static portfolio content safely (idempotent).

## 3. Create Your First Administrator Securely

1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter your real email address and a strong password, and check **Auto Confirm User**.
3. Copy the newly created user's **UUID** (`id`).
4. Run this SQL in **SQL Editor** (replace the placeholders with your actual values):

```sql
insert into public.admin_users (user_id, email, display_name)
values (
  'PASTE-YOUR-AUTH-USER-UUID-HERE',
  'your-admin-email@example.com',
  'Tharun'
);
```

No hardcoded password exists in the repository, and no public user can add themselves to `admin_users`.

## 4. Configure Environment Variables

Copy `.env.example` to `.env` and fill in:

- `VITE_SUPABASE_URL` — Project Settings → API → Project URL
- `VITE_SUPABASE_ANON_KEY` — Project Settings → API → `anon` `public` key (safe for browser with RLS enabled)

> **NEVER put `service_role` key in `VITE_*` variables or frontend code.**

## 5. Verify RLS Security

- As an anonymous visitor (logged out), querying `projects` returns only rows where `status = 'published'`.
- Attempting `INSERT`, `UPDATE`, or `DELETE` without being in `public.admin_users` is rejected by PostgreSQL RLS.
- Uploading/deleting objects in `portfolio-media` storage bucket requires `public.is_admin() = true`.
