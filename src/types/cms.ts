export type PublishStatus = 'draft' | 'published'

export type CmsSkillCategory =
  | 'AI/ML'
  | 'Data Science'
  | 'Data Analytics'
  | 'Programming'
  | 'Frontend'
  | 'Backend'
  | 'Databases'
  | 'Tools and Technologies'

export const CMS_SKILL_CATEGORIES: readonly CmsSkillCategory[] = [
  'AI/ML',
  'Data Science',
  'Data Analytics',
  'Programming',
  'Frontend',
  'Backend',
  'Databases',
  'Tools and Technologies',
]

export type MediaFolder =
  | 'general'
  | 'profile'
  | 'projects'
  | 'certificates'
  | 'research'
  | 'resumes'

export const MEDIA_FOLDERS: readonly MediaFolder[] = [
  'general',
  'profile',
  'projects',
  'certificates',
  'research',
  'resumes',
]

export interface CmsProfile {
  id: string
  slug: string
  display_name: string
  greeting: string
  headline: string
  hero_heading: string
  hero_intro: string
  bio: string
  about_lead: string
  about_paragraphs: string[]
  career_interests: string[]
  technical_interests: string[]
  location: string
  email: string
  avatar_url: string
  avatar_media_id: string | null
  active_resume_url: string
  active_resume_media_id: string | null
  github_username: string
  github_url: string
  linkedin_url: string
  status: PublishStatus
  created_at: string
  updated_at: string
}

export interface CmsMediaAsset {
  id: string
  label: string
  bucket: string
  storage_path: string
  public_url: string
  folder: MediaFolder
  mime_type: string
  size_bytes: number
  status: PublishStatus
  is_active_resume: boolean
  created_at: string
  updated_at: string
}

export interface CmsSkill {
  id: string
  name: string
  category: CmsSkillCategory
  proficiency: 'comfortable' | 'familiar' | 'learning' | 'unassigned'
  icon: string
  display_order: number
  status: PublishStatus
  created_at: string
  updated_at: string
}

export interface CmsProjectScreenshot {
  src: string
  caption: string
}

export interface CmsProject {
  id: string
  slug: string
  title: string
  description: string
  categories: string[]
  category_label: string
  technologies: string[]
  cover_image_url: string
  cover_media_id: string | null
  screenshots: CmsProjectScreenshot[]
  github_url: string
  live_url: string
  is_featured: boolean
  completion_status: 'Completed' | 'In Progress' | 'Verification Pending' | 'Concept / Planned'
  visual_theme: 'federated' | 'healthcare' | 'wellness' | 'civic' | 'default'
  overview: string
  problem_statement: string
  proposed_solution: string
  architecture: string
  implementation_details: string
  key_features: string[]
  challenges_faced: string
  results_and_outcomes: string
  disclaimer: string
  assets_folder: string
  display_order: number
  status: PublishStatus
  created_at: string
  updated_at: string
}

export interface CmsExperience {
  id: string
  organization: string
  role: string
  period: string
  employment_type: string
  location: string
  responsibilities: string[]
  technologies: string[]
  tasks_completed: string[]
  skills_developed: string[]
  certificate_url: string
  certificate_media_id: string | null
  display_order: number
  status: PublishStatus
  created_at: string
  updated_at: string
}

export interface CmsEducation {
  id: string
  degree: string
  full_degree: string
  institution: string
  graduation_year: string
  cgpa: string
  coursework: string[]
  relevant_subjects: string[]
  academic_achievements: string[]
  display_order: number
  status: PublishStatus
  created_at: string
  updated_at: string
}

export interface CmsResearch {
  id: string
  title: string
  abstract: string
  problem_statement: string
  objectives: string[]
  methodology: string
  proposed_improvements: string
  technologies: string[]
  publication_status:
    | 'Research in progress'
    | 'Manuscript completed'
    | 'Submitted'
    | 'Accepted'
    | 'Published'
  publication_info: string
  doi_or_link: string
  paper_pdf_url: string
  paper_media_id: string | null
  display_order: number
  status: PublishStatus
  created_at: string
  updated_at: string
}

export interface CmsAchievement {
  id: string
  title: string
  organization: string
  event_date: string
  category: 'Hackathon' | 'Datathon' | 'Symposium' | 'Event' | 'Certification' | 'Competition'
  description: string
  achievement_status:
    | 'Participated'
    | 'Registered'
    | 'Shortlisted'
    | 'Completed'
    | 'Awarded'
    | 'Verification Pending'
  certificate_url: string
  certificate_media_id: string | null
  display_order: number
  status: PublishStatus
  created_at: string
  updated_at: string
}

export interface CmsCertificate {
  id: string
  title: string
  issuer: string
  issued_date: string
  credential_id: string
  credential_url: string
  file_url: string
  media_id: string | null
  display_order: number
  status: PublishStatus
  created_at: string
  updated_at: string
}

export interface CmsSocialLink {
  id: string
  platform: string
  label: string
  url: string
  icon: string
  display_order: number
  status: PublishStatus
  created_at: string
  updated_at: string
}

export interface CmsSiteSettings {
  id: string
  key: string
  site_title: string
  site_description: string
  canonical_url: string
  og_image_url: string
  footer_text: string
  contact_heading: string
  contact_intro: string
  status: PublishStatus
  created_at: string
  updated_at: string
}

export interface DashboardCounts {
  totalProjects: number
  publishedProjects: number
  totalSkills: number
  experienceEntries: number
  certificates: number
  researchEntries: number
}
