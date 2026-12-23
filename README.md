# Tharun — Personal Portfolio & Dynamic CMS

Personal portfolio website for **Tharun** (`AI/ML Engineer | Data Analyst | GenAI Developer | Data Scientist`), B.Tech Computer Science and Engineering (AI & ML), Kuppam Engineering College (Class of 2027).

GitHub: [`https://github.com/tharun11178`](https://github.com/tharun11178)

## Architecture

- **Public Portfolio (`/`)** — React + TypeScript + Vite + Tailwind CSS v4 + Motion + Lucide React. Reads **only published** records from Supabase when configured (with automatic fallback to `src/data/*`).
- **Private Admin CMS (`/admin/login`, `/admin/*`)** — Lazy-loaded dashboard protected by Supabase Auth, `public.admin_users` allowlist, and PostgreSQL Row Level Security (RLS).
- **Backend** — Supabase (Auth, PostgreSQL, Storage).
- **Deployment Target** — Vercel (`vercel.json` configured with SPA rewrites and security headers).

## Sections & Features

### Public Website
1. **Home** — Animated hero, real-photo placeholder, rotating role focus, resume download, About/Projects/Tech/Contact previews.
2. **About Me** — Bio, career & technical interests, 6-milestone development journey timeline.
3. **Technical Skills** — 7 categories / 40 technologies with qualitative 3-level filters (no percentage bars).
4. **Experience** — Vertical timeline (`Vault Sphere`, `Learn Square IT`).
5. **Projects Showcase** — Multi-category dynamic filtering + accessible 12-part detail modal.
6. **GitHub Integration** — Live public REST API (`tharun11178`), search/category filters, language stats, recent events, 10-min `sessionStorage` cache, plus separately attributed collaborative group project (`Prince-1010`).
7. **Research & Publications** — Research interests, 5-state status legend, expandable `AMG-DM` entry.
8. **Achievements & Hackathons** — Status filters keeping registrations/pending items distinct from awards.
9. **Certificates** — Displays published certificates when added via Supabase CMS.
10. **Education** — B.Tech CSE (AI & ML) timeline with placeholders for CGPA/coursework.
11. **Contact** — Validated EmailJS form with honeypot spam check + social links.

### Private Admin CMS (`/admin`)
- Dashboard overview (6 live count cards)
- Profile, About Me & Contact Information managers
- Skills Management (8 categories, proficiency, reordering, draft/published)
- Projects Management (cover/multi-screenshot upload, rich details, featured toggle, draft preview)
- Experience, Education, Research, Achievements, Certificates CRUD + uploads
- Resume Management (PDF upload, single active resume synced to profile)
- Media Library (folders, 10 MB validation, inline rename, preview, copy URL, delete)
- Website Settings (SEO title, description, canonical URL, OG image, contact & footer text)

## Local Development

```bash
npm install
npm run dev
```

> **Windows PowerShell note:** If `npm.ps1` is blocked by execution policy, use `npm.cmd` (e.g., `npm.cmd install`, `npm.cmd run dev`, `npm.cmd run build`).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npx tsc --noEmit -p tsconfig.app.json` | TypeScript type checks |
| `npm run build` | Type-check (`tsc -b`) and build to `dist/` |
| `npm run preview` | Preview `dist/` locally |

## Environment Variables Checklist

Copy `.env.example` to `.env` locally (`.env` is gitignored — never commit secrets). Configure the same values in **Vercel → Project Settings → Environment Variables**.

| Variable | Required For | Where to Find |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | CMS & Admin Auth | Supabase → Project Settings → API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | CMS & Admin Auth | Supabase → Project Settings → API → `anon` / publishable key |
| `VITE_EMAILJS_SERVICE_ID` | Live Contact Form Email | EmailJS → Email Services |
| `VITE_EMAILJS_TEMPLATE_ID` | Live Contact Form Email | EmailJS → Email Templates |
| `VITE_EMAILJS_PUBLIC_KEY` | Live Contact Form Email | EmailJS → Account → API Keys |

> **Security Warning:** All `VITE_*` variables are bundled into public browser JavaScript. **NEVER** put your Supabase `service_role` key, database password, or private SMTP secrets in `VITE_*` variables.

## Supabase Setup

See [`supabase/README.md`](supabase/README.md) for the full guide:
1. Disable public email sign-ups in Supabase Auth.
2. Run migrations in order:
   - `supabase/migrations/001_portfolio_cms_schema.sql`
   - `supabase/migrations/002_seed_initial_data.sql`
   - `supabase/migrations/003_storage_buckets_and_hardening.sql`
3. Create your first admin user in **Authentication → Users** and insert its UUID into `public.admin_users`.
4. Add Site URL and Redirect URLs in **Authentication → URL Configuration**.

## GitHub Push Workflow

Repository remote: `https://github.com/tharun11178/my-portfolio.git`

```bash
git status
git add .
git commit -m "Complete portfolio CMS, Supabase migrations, and Vercel config"
git push origin main
```

Never force-push or commit `.env`.

## Vercel Deployment Settings

1. Sign in at <https://vercel.com/> → **Add New → Project**.
2. Import `tharun11178/my-portfolio`.
3. Confirm settings (auto-configured via `vercel.json`):
   - **Framework Preset**: Vite
   - **Install Command**: `npm install`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (and optional `VITE_EMAILJS_*`) in **Environment Variables**.
5. Click **Deploy**.
6. Copy your production URL into:
   - **Supabase → Authentication → URL Configuration** (`Site URL` and `Redirect URLs`)
   - `index.html` (uncomment `<link rel="canonical">`)
   - `public/robots.txt` and `public/sitemap.xml`

## Optional Custom Domain (Example: `tharunkumar.dev`)

*Do not assume availability — check registration availability with a registrar first.*

1. Purchase your chosen domain from a registrar (e.g., Cloudflare Registrar, Namecheap, Porkbun).
2. In **Vercel → Project Settings → Domains**, add the domain (e.g., `example.dev` and `www.example.dev`).
3. Configure the exact DNS records shown by Vercel (`A` record for apex `@` → `76.76.21.21`, `CNAME` for `www` → `cname.vercel-dns.com`, or follow Vercel's current prompt).
4. Wait for DNS propagation — Vercel automatically provisions HTTPS (TLS).
5. Update **Supabase → Authentication → URL Configuration** (`Site URL` + `Redirect URLs`) to include the new HTTPS domain.
6. Update `canonical_url` in `/admin/settings`, `index.html`, `public/robots.txt`, and `public/sitemap.xml`.

## Project Structure

```text
public/
  certificates/
  images/                   # og-placeholder.svg & real profile photo
  projects/                 # federated-learning, careguide-ai, style-wellness, seva-x
  favicon.svg
  resume.pdf                # Placeholder — replace or upload via /admin/resume
  robots.txt
  sitemap.xml
src/
  components/               # Public UI + components/admin/
  config/github.ts          # tharun11178 & collaborative attribution
  contexts/                 # AuthContext, PortfolioDataContext
  data/                     # Static fallback content
  hooks/                    # useTheme, useActiveSection, useScrolled, useGitHubData
  lib/supabase.ts           # Supabase anon client
  pages/
    PublicPortfolioPage.tsx
    admin/                  # Login, Layout, Overview & 12 CMS manager views
  sections/                 # Public portfolio sections
  services/                 # cmsService, storageService, githubService, contactService
  types/                    # cms.ts, github.ts
  utils/                    # cn.ts, portfolioMappers.ts
supabase/
  migrations/
    001_portfolio_cms_schema.sql
    002_seed_initial_data.sql
    003_storage_buckets_and_hardening.sql
  README.md
.env.example
vercel.json
```
