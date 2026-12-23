# Supabase Production Setup — Tharun Portfolio CMS

## 1. Create a Supabase Project

1. Sign in at <https://supabase.com/> and create a new PostgreSQL project.
2. Under **Authentication → Providers → Email** (or *Sign In / Providers*):
   - Keep **Email** enabled.
   - **Disable "Enable sign ups"** so **no public registration** is possible.

## 2. Run SQL Migrations (Non-Destructive & Repeatable)

Open **SQL Editor** in your Supabase Dashboard and execute in order:

1. `supabase/migrations/001_portfolio_cms_schema.sql` — creates all 12 RLS-enabled tables, `updated_at` triggers, indexes, `public.is_admin()`, RLS policies, and the `portfolio-media` storage bucket.
2. `supabase/migrations/002_seed_initial_data.sql` — idempotently seeds confirmed static portfolio content (no invented data).
3. `supabase/migrations/003_storage_buckets_and_hardening.sql` — creates dedicated buckets (`profile-images`, `project-images`, `certificates` **private**, `research-papers`, `resumes`) with explicit MIME/size limits and admin-only write policies.

## 3. Storage Bucket Access Matrix

| Bucket | Direct URL Read | Bucket Listing (`SELECT`) | Write / Delete | Max Size | Allowed MIME Types |
| --- | --- | --- | --- | --- | --- |
| `portfolio-media` *(general)* | Public | Admin only | Admin only | 10 MB | jpeg, png, webp, pdf |
| `profile-images` | Public | Admin only | Admin only | 5 MB | jpeg, png, webp |
| `project-images` | Public | Admin only | Admin only | 10 MB | jpeg, png, webp |
| `research-papers` | Public | Admin only | Admin only | 20 MB | pdf |
| `resumes` | Public *(active URL)* | Admin only | Admin only | 5 MB | pdf |
| `certificates` | **Private (Signed URL)** | Admin only | Admin only | 10 MB | jpeg, png, webp, pdf |

> **Active Routing:** `src/services/storageService.ts` routes each upload folder directly to its dedicated bucket (`profile` → `profile-images`, `projects` → `project-images`, `certificates` → private `certificates`, `research` → `research-papers`, `resumes` → `resumes`, and `general` → `portfolio-media`). Private `certificates` objects store an empty `public_url` and are opened via short-lived signed URLs (`createSignedMediaUrl`).

## 4. Create Your First Administrator Securely

1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter your real email address and a strong password, and check **Auto Confirm User**.
3. Copy the newly created user's **UUID** (`id`).
4. Execute in **SQL Editor**:

```sql
insert into public.admin_users (user_id, email, display_name)
values (
  'PASTE-YOUR-AUTH-USER-UUID-HERE',
  'your-admin-email@example.com',
  'Tharun'
);
```

No hardcoded password exists anywhere in this repository, and client roles have no `INSERT`/`UPDATE`/`DELETE` policies on `public.admin_users`.

## 5. Configure Authentication Redirect URLs

Under **Authentication → URL Configuration**:

- **Site URL**: `https://<your-vercel-app>.vercel.app` (or your custom domain once connected)
- **Redirect URLs**:
  - `http://localhost:5173/**`
  - `http://127.0.0.1:4173/**`
  - `https://<your-vercel-app>.vercel.app/**`
  - `https://<your-custom-domain>/**` *(if connected later)*

## 6. Configure Environment Variables

Copy `.env.example` to `.env` (never commit `.env`) and add:

- `VITE_SUPABASE_URL` — Project Settings → API → Project URL
- `VITE_SUPABASE_ANON_KEY` — Project Settings → API → `anon` `public` / publishable key

> **NEVER put `service_role` key in `VITE_*` variables or frontend code.**

## 7. Verify Row Level Security (RLS)

Run these checks after seeding:

1. **Logged out (anon key)**:
   - `SELECT` on `projects` returns only rows where `status = 'published'`.
   - `INSERT`/`UPDATE`/`DELETE` on any table fails with an RLS error.
   - Uploading/deleting in any storage bucket fails with an authorization error.
   - Reading objects in the private `certificates` bucket fails for anon users.
2. **Logged in as authorized admin**:
   - Can read drafts, create/update/delete rows, publish/unpublish, and upload/delete media.
3. **Logged in as non-admin auth user**:
   - Automatically signed out by `AuthContext.tsx` AND blocked by `public.is_admin() = false` at the database level.
