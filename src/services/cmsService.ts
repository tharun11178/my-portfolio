import { requireSupabase, supabase } from '../lib/supabase'
import type {
  CmsAchievement,
  CmsCertificate,
  CmsEducation,
  CmsExperience,
  CmsMediaAsset,
  CmsProfile,
  CmsProject,
  CmsResearch,
  CmsSiteSettings,
  CmsSkill,
  CmsSocialLink,
  DashboardCounts,
  PublishStatus,
} from '../types/cms'

export type CmsTableName =
  | 'profiles'
  | 'projects'
  | 'skills'
  | 'experiences'
  | 'education'
  | 'research'
  | 'achievements'
  | 'certificates'
  | 'social_links'
  | 'site_settings'
  | 'media_assets'

export async function listRows<T>(
  table: CmsTableName,
  options: { orderBy?: string; ascending?: boolean; publishedOnly?: boolean } = {},
): Promise<T[]> {
  const client = requireSupabase()
  let query = client.from(table).select('*')

  if (options.publishedOnly) {
    query = query.eq('status', 'published')
  }

  query = query.order(options.orderBy ?? 'display_order', {
    ascending: options.ascending ?? true,
  })

  const { data, error } = await query
  if (error) {
    throw new Error(`Failed to fetch ${table}: ${error.message}`)
  }
  return (data ?? []) as T[]
}

export const PUBLIC_CMS_CACHE_KEY = 'tharun-portfolio-public-cms-v1'

function invalidatePublicCache(): void {
  try {
    window.sessionStorage.removeItem(PUBLIC_CMS_CACHE_KEY)
  } catch {
    // Ignore storage errors
  }
}

export async function createRow<T>(
  table: CmsTableName,
  payload: Record<string, unknown>,
): Promise<T> {
  const client = requireSupabase()
  const { data, error } = await client
    .from(table)
    .insert(payload)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create ${table} entry: ${error.message}`)
  }
  invalidatePublicCache()
  return data as T
}

export async function updateRow<T>(
  table: CmsTableName,
  id: string,
  payload: Record<string, unknown>,
): Promise<T> {
  const client = requireSupabase()
  const { data, error } = await client
    .from(table)
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update ${table} entry: ${error.message}`)
  }
  invalidatePublicCache()
  return data as T
}

export async function deleteRow(table: CmsTableName, id: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from(table).delete().eq('id', id)
  if (error) {
    throw new Error(`Failed to delete ${table} entry: ${error.message}`)
  }
  invalidatePublicCache()
}

export async function setRowStatus<T>(
  table: CmsTableName,
  id: string,
  status: PublishStatus,
): Promise<T> {
  return updateRow<T>(table, id, { status })
}

export async function fetchDashboardCounts(): Promise<DashboardCounts> {
  const client = requireSupabase()

  const [
    projectsTotal,
    projectsPublished,
    skillsTotal,
    experiencesTotal,
    certificatesTotal,
    researchTotal,
  ] = await Promise.all([
    client.from('projects').select('id', { count: 'exact', head: true }),
    client
      .from('projects')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'published'),
    client.from('skills').select('id', { count: 'exact', head: true }),
    client.from('experiences').select('id', { count: 'exact', head: true }),
    client.from('certificates').select('id', { count: 'exact', head: true }),
    client.from('research').select('id', { count: 'exact', head: true }),
  ])

  const firstError =
    projectsTotal.error ||
    projectsPublished.error ||
    skillsTotal.error ||
    experiencesTotal.error ||
    certificatesTotal.error ||
    researchTotal.error

  if (firstError) {
    throw new Error(`Failed to load dashboard counts: ${firstError.message}`)
  }

  return {
    totalProjects: projectsTotal.count ?? 0,
    publishedProjects: projectsPublished.count ?? 0,
    totalSkills: skillsTotal.count ?? 0,
    experienceEntries: experiencesTotal.count ?? 0,
    certificates: certificatesTotal.count ?? 0,
    researchEntries: researchTotal.count ?? 0,
  }
}

export interface PublicPortfolioBundle {
  profile: CmsProfile | null
  settings: CmsSiteSettings | null
  skills: CmsSkill[]
  projects: CmsProject[]
  experiences: CmsExperience[]
  education: CmsEducation[]
  research: CmsResearch[]
  achievements: CmsAchievement[]
  certificates: CmsCertificate[]
  socialLinks: CmsSocialLink[]
  activeResume: CmsMediaAsset | null
}

/**
 * Fetches ONLY published content for the public portfolio website.
 * Enforced both by query filters and PostgreSQL Row Level Security.
 */
export async function fetchPublicPortfolioData(): Promise<PublicPortfolioBundle | null> {
  if (!supabase) return null

  const [
    profileRes,
    settingsRes,
    skillsRes,
    projectsRes,
    experiencesRes,
    educationRes,
    researchRes,
    achievementsRes,
    certificatesRes,
    socialRes,
    resumeRes,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('slug', 'primary').eq('status', 'published').maybeSingle(),
    supabase.from('site_settings').select('*').eq('key', 'default').eq('status', 'published').maybeSingle(),
    supabase.from('skills').select('*').eq('status', 'published').order('display_order', { ascending: true }),
    supabase.from('projects').select('*').eq('status', 'published').order('display_order', { ascending: true }),
    supabase.from('experiences').select('*').eq('status', 'published').order('display_order', { ascending: true }),
    supabase.from('education').select('*').eq('status', 'published').order('display_order', { ascending: true }),
    supabase.from('research').select('*').eq('status', 'published').order('display_order', { ascending: true }),
    supabase.from('achievements').select('*').eq('status', 'published').order('display_order', { ascending: true }),
    supabase.from('certificates').select('*').eq('status', 'published').order('display_order', { ascending: true }),
    supabase.from('social_links').select('*').eq('status', 'published').order('display_order', { ascending: true }),
    supabase
      .from('media_assets')
      .select('*')
      .eq('folder', 'resumes')
      .eq('is_active_resume', true)
      .eq('status', 'published')
      .maybeSingle(),
  ])

  const firstError =
    profileRes.error ||
    projectsRes.error ||
    skillsRes.error ||
    experiencesRes.error ||
    educationRes.error ||
    researchRes.error ||
    achievementsRes.error ||
    certificatesRes.error ||
    socialRes.error ||
    settingsRes.error ||
    resumeRes.error

  if (firstError) {
    throw new Error(firstError.message)
  }

  return {
    profile: (profileRes.data as CmsProfile | null) ?? null,
    settings: (settingsRes.data as CmsSiteSettings | null) ?? null,
    skills: (skillsRes.data as CmsSkill[] | null) ?? [],
    projects: (projectsRes.data as CmsProject[] | null) ?? [],
    experiences: (experiencesRes.data as CmsExperience[] | null) ?? [],
    education: (educationRes.data as CmsEducation[] | null) ?? [],
    research: (researchRes.data as CmsResearch[] | null) ?? [],
    achievements: (achievementsRes.data as CmsAchievement[] | null) ?? [],
    certificates: (certificatesRes.data as CmsCertificate[] | null) ?? [],
    socialLinks: (socialRes.data as CmsSocialLink[] | null) ?? [],
    activeResume: (resumeRes.data as CmsMediaAsset | null) ?? null,
  }
}
