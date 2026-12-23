-- =============================================================================
-- Tharun Portfolio CMS — Schema, Row Level Security (RLS), and Storage Policies
-- Migration: 001_portfolio_cms_schema.sql
--
-- Security model:
--   1. NO public registration (disable email signups in Supabase Auth settings).
--   2. Only users explicitly listed in public.admin_users can write/manage data.
--   3. Public (anon) visitors can SELECT ONLY published records.
--   4. Never expose the Supabase service_role key in the frontend.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Admin Authorization Allowlist
-- -----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper used by all RLS policies
create or replace function public.is_admin()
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

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Admin can read own allowlist row (used by frontend AuthContext to verify role).
drop policy if exists "admin_users_self_read" on public.admin_users;
create policy "admin_users_self_read"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- No insert/update/delete policies on admin_users for client roles:
-- Administrators must be added/removed via Supabase SQL Editor (postgres/service_role).

-- -----------------------------------------------------------------------------
-- 2. Shared updated_at trigger
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. Media Assets Library (Supabase Storage metadata — binaries stay in Storage)
-- -----------------------------------------------------------------------------
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  bucket text not null default 'portfolio-media',
  storage_path text not null unique,
  public_url text not null,
  folder text not null default 'general'
    check (folder in ('general', 'profile', 'projects', 'certificates', 'research', 'resumes')),
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  status text not null default 'published' check (status in ('draft', 'published')),
  is_active_resume boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_media_assets_folder on public.media_assets (folder);
create index if not exists idx_media_assets_active_resume on public.media_assets (is_active_resume) where is_active_resume = true;

-- Enforce at most ONE active resume PDF at a time
create unique index if not exists uniq_single_active_resume
  on public.media_assets (is_active_resume)
  where folder = 'resumes' and is_active_resume = true;

drop trigger if exists trg_media_assets_updated_at on public.media_assets;
create trigger trg_media_assets_updated_at
  before update on public.media_assets
  for each row execute function public.set_updated_at();

alter table public.media_assets enable row level security;

drop policy if exists "media_public_read" on public.media_assets;
create policy "media_public_read"
  on public.media_assets for select
  using (status = 'published' or public.is_admin());

drop policy if exists "media_admin_write" on public.media_assets;
create policy "media_admin_write"
  on public.media_assets for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 4. Profiles (Single primary public profile record)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique default 'primary',
  display_name text not null,
  greeting text not null default 'HELLO, I''M THARUN',
  headline text not null,
  hero_heading text not null default 'Building Intelligent Solutions Through Technology.',
  hero_intro text not null default '',
  bio text not null default '',
  about_lead text not null default '',
  about_paragraphs text[] not null default '{}',
  career_interests text[] not null default '{}',
  technical_interests text[] not null default '{}',
  location text not null default '',
  email text not null default '',
  avatar_url text not null default '',
  avatar_media_id uuid references public.media_assets (id) on delete set null,
  active_resume_url text not null default '/resume.pdf',
  active_resume_media_id uuid references public.media_assets (id) on delete set null,
  github_username text not null default '',
  github_url text not null default '',
  linkedin_url text not null default '',
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

drop policy if exists "profiles_public_read" on public.profiles;
create policy "profiles_public_read"
  on public.profiles for select
  using (status = 'published' or public.is_admin());

drop policy if exists "profiles_admin_write" on public.profiles;
create policy "profiles_admin_write"
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5. Skills
-- -----------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (
    category in (
      'AI/ML',
      'Data Science',
      'Data Analytics',
      'Programming',
      'Frontend',
      'Backend',
      'Databases',
      'Tools and Technologies'
    )
  ),
  proficiency text not null default 'unassigned' check (
    proficiency in ('comfortable', 'familiar', 'learning', 'unassigned')
  ),
  icon text not null default 'code',
  display_order integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_skills_category_order on public.skills (category, display_order);
create index if not exists idx_skills_status on public.skills (status);

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at
  before update on public.skills
  for each row execute function public.set_updated_at();

alter table public.skills enable row level security;

drop policy if exists "skills_public_read" on public.skills;
create policy "skills_public_read"
  on public.skills for select
  using (status = 'published' or public.is_admin());

drop policy if exists "skills_admin_write" on public.skills;
create policy "skills_admin_write"
  on public.skills for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 6. Projects
-- -----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  categories text[] not null default '{}',
  category_label text not null default '',
  technologies text[] not null default '{}',
  cover_image_url text not null default '',
  cover_media_id uuid references public.media_assets (id) on delete set null,
  screenshots jsonb not null default '[]'::jsonb,
  github_url text not null default '',
  live_url text not null default '',
  is_featured boolean not null default false,
  completion_status text not null default 'Verification Pending' check (
    completion_status in ('Completed', 'In Progress', 'Verification Pending', 'Concept / Planned')
  ),
  visual_theme text not null default 'default' check (
    visual_theme in ('federated', 'healthcare', 'wellness', 'civic', 'default')
  ),
  overview text not null default '',
  problem_statement text not null default '',
  proposed_solution text not null default '',
  architecture text not null default '',
  implementation_details text not null default '',
  key_features text[] not null default '{}',
  challenges_faced text not null default '',
  results_and_outcomes text not null default '',
  disclaimer text not null default '',
  assets_folder text not null default 'public/projects/',
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_status_order on public.projects (status, display_order);
create index if not exists idx_projects_featured on public.projects (is_featured) where is_featured = true;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "projects_public_read" on public.projects;
create policy "projects_public_read"
  on public.projects for select
  using (status = 'published' or public.is_admin());

drop policy if exists "projects_admin_write" on public.projects;
create policy "projects_admin_write"
  on public.projects for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 7. Experiences
-- -----------------------------------------------------------------------------
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  role text not null,
  period text not null,
  employment_type text not null default '',
  location text not null default '',
  responsibilities text[] not null default '{}',
  technologies text[] not null default '{}',
  tasks_completed text[] not null default '{}',
  skills_developed text[] not null default '{}',
  certificate_url text not null default '',
  certificate_media_id uuid references public.media_assets (id) on delete set null,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_experiences_status_order on public.experiences (status, display_order);

drop trigger if exists trg_experiences_updated_at on public.experiences;
create trigger trg_experiences_updated_at
  before update on public.experiences
  for each row execute function public.set_updated_at();

alter table public.experiences enable row level security;

drop policy if exists "experiences_public_read" on public.experiences;
create policy "experiences_public_read"
  on public.experiences for select
  using (status = 'published' or public.is_admin());

drop policy if exists "experiences_admin_write" on public.experiences;
create policy "experiences_admin_write"
  on public.experiences for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 8. Education
-- -----------------------------------------------------------------------------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  degree text not null,
  full_degree text not null default '',
  institution text not null,
  graduation_year text not null,
  cgpa text not null default '',
  coursework text[] not null default '{}',
  relevant_subjects text[] not null default '{}',
  academic_achievements text[] not null default '{}',
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_education_status_order on public.education (status, display_order);

drop trigger if exists trg_education_updated_at on public.education;
create trigger trg_education_updated_at
  before update on public.education
  for each row execute function public.set_updated_at();

alter table public.education enable row level security;

drop policy if exists "education_public_read" on public.education;
create policy "education_public_read"
  on public.education for select
  using (status = 'published' or public.is_admin());

drop policy if exists "education_admin_write" on public.education;
create policy "education_admin_write"
  on public.education for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 9. Research & Publications
-- -----------------------------------------------------------------------------
create table if not exists public.research (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  abstract text not null default '',
  problem_statement text not null default '',
  objectives text[] not null default '{}',
  methodology text not null default '',
  proposed_improvements text not null default '',
  technologies text[] not null default '{}',
  publication_status text not null default 'Research in progress' check (
    publication_status in (
      'Research in progress',
      'Manuscript completed',
      'Submitted',
      'Accepted',
      'Published'
    )
  ),
  publication_info text not null default '',
  doi_or_link text not null default '',
  paper_pdf_url text not null default '',
  paper_media_id uuid references public.media_assets (id) on delete set null,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_research_status_order on public.research (status, display_order);

drop trigger if exists trg_research_updated_at on public.research;
create trigger trg_research_updated_at
  before update on public.research
  for each row execute function public.set_updated_at();

alter table public.research enable row level security;

drop policy if exists "research_public_read" on public.research;
create policy "research_public_read"
  on public.research for select
  using (status = 'published' or public.is_admin());

drop policy if exists "research_admin_write" on public.research;
create policy "research_admin_write"
  on public.research for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 10. Achievements & Hackathons
-- -----------------------------------------------------------------------------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null default '',
  event_date text not null default '',
  category text not null default 'Hackathon' check (
    category in ('Hackathon', 'Datathon', 'Symposium', 'Event', 'Certification', 'Competition')
  ),
  description text not null default '',
  achievement_status text not null default 'Verification Pending' check (
    achievement_status in (
      'Participated',
      'Registered',
      'Shortlisted',
      'Completed',
      'Awarded',
      'Verification Pending'
    )
  ),
  certificate_url text not null default '',
  certificate_media_id uuid references public.media_assets (id) on delete set null,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_achievements_status_order on public.achievements (status, display_order);

drop trigger if exists trg_achievements_updated_at on public.achievements;
create trigger trg_achievements_updated_at
  before update on public.achievements
  for each row execute function public.set_updated_at();

alter table public.achievements enable row level security;

drop policy if exists "achievements_public_read" on public.achievements;
create policy "achievements_public_read"
  on public.achievements for select
  using (status = 'published' or public.is_admin());

drop policy if exists "achievements_admin_write" on public.achievements;
create policy "achievements_admin_write"
  on public.achievements for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 11. Certificates
-- -----------------------------------------------------------------------------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null default '',
  issued_date text not null default '',
  credential_id text not null default '',
  credential_url text not null default '',
  file_url text not null default '',
  media_id uuid references public.media_assets (id) on delete set null,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_certificates_status_order on public.certificates (status, display_order);

drop trigger if exists trg_certificates_updated_at on public.certificates;
create trigger trg_certificates_updated_at
  before update on public.certificates
  for each row execute function public.set_updated_at();

alter table public.certificates enable row level security;

drop policy if exists "certificates_public_read" on public.certificates;
create policy "certificates_public_read"
  on public.certificates for select
  using (status = 'published' or public.is_admin());

drop policy if exists "certificates_admin_write" on public.certificates;
create policy "certificates_admin_write"
  on public.certificates for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 12. Social Links
-- -----------------------------------------------------------------------------
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  label text not null,
  url text not null default '',
  icon text not null default 'link',
  display_order integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_social_links_order on public.social_links (display_order);

drop trigger if exists trg_social_links_updated_at on public.social_links;
create trigger trg_social_links_updated_at
  before update on public.social_links
  for each row execute function public.set_updated_at();

alter table public.social_links enable row level security;

drop policy if exists "social_links_public_read" on public.social_links;
create policy "social_links_public_read"
  on public.social_links for select
  using (status = 'published' or public.is_admin());

drop policy if exists "social_links_admin_write" on public.social_links;
create policy "social_links_admin_write"
  on public.social_links for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 13. Site Settings (Singleton public metadata row)
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique default 'default',
  site_title text not null default 'Tharun | AI/ML Engineer, Data Analyst & GenAI Developer',
  site_description text not null default '',
  canonical_url text not null default '',
  og_image_url text not null default '/images/og-placeholder.svg',
  footer_text text not null default '',
  contact_heading text not null default 'Let''s Build Something Intelligent Together.',
  contact_intro text not null default '',
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings for select
  using (status = 'published' or public.is_admin());

drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 14. Supabase Storage Bucket & Policies
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  10485760, -- 10 MB limit per uploaded file
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
  ]
)
on conflict (id) do nothing;

-- Restrict storage.objects SELECT/LIST to authorized admins only.
-- For public = true buckets, direct object CDN URLs still load for visitors,
-- while anonymous users cannot enumerate/list filenames in the bucket.
drop policy if exists "portfolio_media_public_read" on storage.objects;
drop policy if exists "portfolio_media_admin_read" on storage.objects;
create policy "portfolio_media_admin_read"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "portfolio_media_admin_insert" on storage.objects;
create policy "portfolio_media_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "portfolio_media_admin_update" on storage.objects;
create policy "portfolio_media_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_admin())
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "portfolio_media_admin_delete" on storage.objects;
create policy "portfolio_media_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_admin());
