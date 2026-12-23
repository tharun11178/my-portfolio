export type SectionId =
  | 'home'
  | 'about'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'research'
  | 'achievements'
  | 'education'
  | 'contact'

export interface NavItem {
  id: SectionId
  label: string
}

export interface Profile {
  name: string
  greeting: string
  heroHeading: string
  heroIntro: string
  headline: string
  roles: readonly string[]
  degree: string
  institution: string
  graduationYear: string
  focusAreas: readonly string[]
  resumePath: string
  /** Optional path to real portrait in public/images/, e.g. '/images/profile.jpg' */
  avatarPath: string
  /** Set when ready to enable GitHub integration & social link */
  githubUsername: string
  /** Optional explicit GitHub profile URL (overrides derived githubUsername URL) */
  githubUrl: string
  /** Set when ready to display public email */
  email: string
  /** Set when ready to display LinkedIn link */
  linkedinUrl: string
  /** Optional short bio written by Tharun */
  summary: string
}

export interface FeaturedPlaceholderProject {
  id: string
  slotLabel: string
  title: string
  category: string
  summary: string
  tags: readonly string[]
}

export interface TechPreviewItem {
  name: string
  group: string
}

export type SkillLevel = 'comfortable' | 'familiar' | 'learning' | 'unassigned'

export interface SkillLevelMeta {
  id: Exclude<SkillLevel, 'unassigned'>
  label: string
  shortLabel: string
  description: string
}

export interface SkillEntry {
  name: string
  /**
   * Set to 'comfortable' | 'familiar' | 'learning' in src/data/skills.ts.
   * Defaults to 'unassigned' so no proficiency is claimed without confirmation.
   */
  level: SkillLevel
}

export type SkillCategoryIconKey =
  | 'code'
  | 'brain'
  | 'chart'
  | 'layout'
  | 'server'
  | 'database'
  | 'wrench'

export interface SkillCategory {
  id: string
  title: string
  description: string
  icon: SkillCategoryIconKey
  skills: readonly SkillEntry[]
}

export interface JourneyMilestone {
  id: string
  step: string
  title: string
  /** Optional verified date/period — leave empty when unknown */
  period?: string
  description: string
  status?: string
}

export interface ExperienceItem {
  id: string
  role: string
  organization: string
  period: string
  /** Leave empty until verified (e.g., Remote / On-site / Hybrid / Full-time) */
  employmentType?: string
  location?: string
  responsibilities: readonly string[]
  technologies: readonly string[]
  tasksCompleted: readonly string[]
  skillsDeveloped: readonly string[]
  /** Optional path or URL to verified certificate, e.g. '/certificates/vault-sphere.pdf' */
  certificateUrl?: string
}

export type ProjectCategoryId =
  | 'ai-ml'
  | 'data-science'
  | 'data-analytics'
  | 'generative-ai'
  | 'full-stack'

export interface ProjectFilterOption {
  id: 'all' | ProjectCategoryId
  label: string
}

export type ProjectCompletionStatus =
  | 'Completed'
  | 'In Progress'
  | 'Verification Pending'
  | 'Concept / Planned'

export type ProjectVisualTheme =
  | 'federated'
  | 'healthcare'
  | 'wellness'
  | 'civic'
  | 'default'

export interface ProjectScreenshot {
  src: string
  caption: string
}

export interface ProjectWorkflowStep {
  label: string
  detail: string
}

export interface ProjectDetails {
  overview: string
  problemStatement: string
  proposedSolution: string
  architecture: string
  workflowSteps?: readonly ProjectWorkflowStep[]
  technologiesNote?: string
  implementationDetails: string
  keyFeatures: readonly string[]
  challengesFaced: string
  resultsAndOutcomes: string
  disclaimer?: string
  assetsFolder: string
}

export interface ProjectItem {
  id: string
  title: string
  description: string
  categories: readonly ProjectCategoryId[]
  categoryLabel: string
  technologies: readonly string[]
  /** Cover image path in public/projects/<folder>/ — leave empty until real screenshot added */
  image?: string
  screenshots?: readonly ProjectScreenshot[]
  /** Leave empty until verified GitHub repository URL is provided */
  githubUrl?: string
  /** Leave empty until verified live deployment URL is provided */
  liveUrl?: string
  featured: boolean
  completionStatus: ProjectCompletionStatus
  visualTheme: ProjectVisualTheme
  details: ProjectDetails
}

export type ResearchStatus =
  | 'Research in progress'
  | 'Manuscript completed'
  | 'Submitted'
  | 'Accepted'
  | 'Published'

export interface ResearchItem {
  id: string
  title: string
  abstract: string
  problemStatement: string
  objectives: readonly string[]
  methodology: string
  proposedImprovements: string
  technologies: readonly string[]
  status: ResearchStatus
  publicationInfo?: string
  /** Optional path or URL to verified paper PDF */
  paperPdfUrl?: string
}

export type AchievementStatus =
  | 'Participated'
  | 'Registered'
  | 'Shortlisted'
  | 'Completed'
  | 'Awarded'
  | 'Verification Pending'

export type AchievementCategory =
  | 'Hackathon'
  | 'Datathon'
  | 'Symposium'
  | 'Event'
  | 'Certification'
  | 'Competition'

export interface AchievementItem {
  id: string
  title: string
  organization?: string
  date?: string
  category: AchievementCategory
  description: string
  status: AchievementStatus
  /** Optional path or URL to verified certificate or proof in public/certificates/ */
  certificateUrl?: string
}

export interface EducationItem {
  id: string
  degree: string
  fullDegree?: string
  institution: string
  graduationYear: string
  /** Leave empty until verified CGPA is provided */
  cgpa?: string
  /** Leave empty until verified coursework list is provided */
  coursework?: readonly string[]
  /** Leave empty until verified relevant subjects are provided */
  relevantSubjects?: readonly string[]
  /** Leave empty until verified academic achievements are provided */
  academicAchievements?: readonly string[]
  details?: readonly string[]
}

export interface GitHubRepo {
  id: number
  name: string
  description: string | null
  html_url: string
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  topics: string[]
  updated_at: string
  fork: boolean
}
