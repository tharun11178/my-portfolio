# Tharun — Personal Portfolio

A modern, responsive personal portfolio website for **Tharun** (`AI/ML Engineer | Data Analyst | GenAI Developer | Data Scientist`), B.Tech Computer Science and Engineering (AI & ML), Kuppam Engineering College (Class of 2027).

## Features

- **Dark Futuristic Theme + Light Mode** — `#0B0912` dark base, `#171321` card surfaces, `#A855F7` / `#C084FC` purple accents, glassmorphism, no-flash initialization, and persistent `localStorage` preference.
- **Smooth Animations** — Built with Motion for React and respects `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`.
- **Responsive Navigation** — Sticky glass header (`THARUN.`), active section indicator, desktop nav (`>= 1024px`), and accessible mobile/tablet drawer.
- **All Portfolio Sections**:
  1. Home (Animated Hero + About, Featured Project Slots, Tech, and Contact previews)
  2. About Me (Bio, Career & Technical Interests, Real-photo placeholder, 6-step Learning Journey timeline)
  3. Technical Skills (7 categories, 40 technologies, qualitative 3-level editable filter system — no arbitrary percentage bars)
  4. Experience (Vertical timeline with `Vault Sphere` and `Learn Square IT` internships)
  5. Projects Showcase (Multi-category dynamic filtering + accessible 12-part detail modal with focus restoration)
  6. GitHub Integration (Live public profile, repos with search/filters, language distribution, recent events, and separately attributed collaborative project block)
  7. Research & Publications (Research interests, status legend, expandable `AMG-DM` entry)
  8. Achievements & Hackathons (Status filter tabs clearly separating registrations/pending items from awards)
  9. Education (Academic timeline for B.Tech CSE (AI & ML) with CGPA/coursework/subjects/achievements placeholders)
  10. Contact (Validated EmailJS-backed contact form with honeypot spam check + social links)
- **Performance & Code Splitting** — Below-the-fold sections are lazy-loaded via `React.lazy` + `Suspense`, and GitHub REST responses are cached for 10 minutes in `sessionStorage`.
- **SEO & Accessibility** — Open Graph and Twitter Card tags, placeholder social image, `robots.txt`, `sitemap.xml` placeholder, semantic landmarks, skip link, keyboard-accessible modal with focus management, ARIA progress bars, and `focus-visible` rings.

## Technology Stack

- **Framework**: React 19 + TypeScript 7
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animations**: Motion (`motion/react`)
- **Icons**: Lucide React + custom inline brand SVGs
- **Email Delivery**: `@emailjs/browser`
- **Deployment Target**: Vercel (`vercel.json` included)

## Project Structure

```text
public/
  certificates/             # Store verified certificates/proofs here
  images/                   # Profile photo & og-placeholder.svg
  projects/
    careguide-ai/
    federated-learning/
    seva-x/
    style-wellness/
  favicon.svg
  resume.pdf                # Placeholder PDF — replace with your real resume
  robots.txt
  sitemap.xml               # Replace YOUR-DOMAIN-HERE once deployed
src/
  components/               # Reusable UI, cards, timelines, modals, GitHub & form components
  config/
    github.ts               # Central personal GitHub config & collaborative attribution
  data/                     # Editable portfolio content (profile, skills, projects, experience, etc.)
  hooks/                    # useTheme, useActiveSection, useScrolled, useGitHubData
  sections/                 # Page sections (below-the-fold sections lazy-loaded in App.tsx)
  services/                 # githubService.ts, contactService.ts
  types/                    # GitHub TypeScript interfaces
  utils/                    # cn.ts, legacy github helper
  App.tsx
  index.css
  main.tsx
.env.example                # Public EmailJS env template
vercel.json                 # SPA rewrite & security/cache headers
```

## Installation & Development

```bash
npm install
npm run dev
```

> **Windows PowerShell note:** If `npm.ps1` is blocked by execution policy, use `npm.cmd` (e.g., `npm.cmd install`, `npm.cmd run dev`, `npm.cmd run build`).

### Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local development server |
| `npx tsc --noEmit -p tsconfig.app.json` | Run TypeScript type checks |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Preview the production `dist/` bundle locally |

## Dynamic Portfolio CMS & Private Admin Dashboard (Supabase)

The project now includes a **two-experience architecture**:

- **Public Portfolio** (`/`) — displays **only published** content fetched from Supabase when configured (with automatic fallback to `src/data/*` until Supabase env vars are added).
- **Private Admin Dashboard** (`/admin` and `/admin/login`) — lazy-loaded, protected by Supabase Auth + `public.admin_users` allowlist + PostgreSQL Row Level Security (RLS).

### Setup Steps

1. Run SQL migrations in your Supabase **SQL Editor** in order:
   - `supabase/migrations/001_portfolio_cms_schema.sql`
   - `supabase/migrations/002_seed_initial_data.sql`
2. Disable public email sign-ups in **Supabase Auth → Providers → Email** so no public registration exists.
3. Create your admin user in **Authentication → Users → Add user** and add its UUID to `public.admin_users` (full SQL in `supabase/README.md`).
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` (and Vercel Environment Variables). **Never put the `service_role` key in any `VITE_*` variable.**

See [`supabase/README.md`](supabase/README.md) for the complete database, Storage, RLS, and admin account guide.

## Environment Variables & Contact Form Setup

Copy `.env.example` to `.env` (`.env` is gitignored — never commit real `.env` files):

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-publishable-key-here

VITE_EMAILJS_SERVICE_ID=your_service_id_here
VITE_EMAILJS_TEMPLATE_ID=your_template_id_here
VITE_EMAILJS_PUBLIC_KEY=your_public_key_here
```

### EmailJS Steps

1. Create an account at <https://www.emailjs.com/>.
2. Add an email service and copy the **Service ID**.
3. Create a template using these variables: `{{from_name}}`, `{{from_email}}`, `{{subject}}`, `{{message}}`, `{{reply_to}}`. Copy the **Template ID**.
4. Copy your **Public Key** from *Account → API Keys*.
5. Add all three values to `.env` locally and to your Vercel Project **Environment Variables** in production.
6. Restart the dev server or trigger a rebuild/redeploy.

> **Security:** All `VITE_*` variables are embedded into the public client bundle. Never place private API secrets, database passwords, or SMTP credentials in `VITE_*` variables.

## GitHub Integration

- **Personal account**: [`https://github.com/tharun11178`](https://github.com/tharun11178) (`src/config/github.ts`).
- **API endpoints used** (unauthenticated public REST, 10-minute `sessionStorage` cache):
  - `GET https://api.github.com/users/tharun11178`
  - `GET https://api.github.com/users/tharun11178/repos?sort=updated&per_page=100`
  - `GET https://api.github.com/users/tharun11178/events/public?per_page=8`
- **Collaborative projects**: Repositories owned by teammates (e.g., `Prince-1010/Privacy-Preserving-Federated-Swarm-Intelligence`) are displayed strictly in `COLLABORATIVE_PROJECTS` with explicit attribution and are never counted toward Tharun's personal GitHub profile stats.

## Deploying to Vercel

This project is **ready for deployment** (it has **not** been deployed yet):

1. Initialize Git (if not done already) and push this repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio release"
   git branch -M main
   git remote add origin https://github.com/tharun11178/<your-repo-name>.git
   git push -u origin main
   ```
2. Sign in at <https://vercel.com/> and click **Add New → Project**.
3. Import your GitHub repository.
4. Confirm settings (auto-detected via `vercel.json`):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add your three `VITE_EMAILJS_*` values under **Environment Variables**.
6. Click **Deploy**.
7. After deployment, update the canonical URL comment in `index.html`, `public/robots.txt`, and `public/sitemap.xml` with your live URL.

## Customization Checklist

- Replace `public/resume.pdf` with your actual resume.
- Add your real portrait to `public/images/profile.jpg` and set `avatarPath` in `src/data/profile.ts`.
- Add your verified `linkedinUrl` and `email` in `src/data/profile.ts`.
- Assign skill levels (`'comfortable'`, `'familiar'`, `'learning'`) in `src/data/skills.ts`.
- Populate verified project links/screenshots in `src/data/projects.ts` and `public/projects/`.
- Update internship details (`src/data/experience.ts`), research details (`src/data/research.ts`), achievement statuses (`src/data/achievements.ts`), and CGPA/coursework (`src/data/portfolio.ts`).
- Optionally replace `public/images/og-placeholder.svg` with a custom PNG/JPG social preview image (`1200×630`).
#   m y - p o r t f o l i o  
 