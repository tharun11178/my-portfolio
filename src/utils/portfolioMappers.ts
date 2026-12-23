import {
  aboutContent as staticAbout,
  achievements as staticAchievements,
  educationItems as staticEducation,
  experiences as staticExperiences,
  profile as staticProfile,
  projects as staticProjects,
  researchItems as staticResearch,
  skillCategories as staticSkillCategories,
} from '../data'
import type {
  AchievementItem,
  EducationItem,
  ExperienceItem,
  Profile,
  ProjectCategoryId,
  ProjectItem,
  ResearchItem,
  SkillCategory,
  SkillCategoryIconKey,
} from '../data/types'
import type { PublicPortfolioBundle } from '../services/cmsService'
import type { CmsSkillCategory } from '../types/cms'

const cmsCategoryToMeta: Record<
  CmsSkillCategory,
  { id: string; description: string; icon: SkillCategoryIconKey }
> = {
  'AI/ML': {
    id: 'ai-ml',
    description: 'Foundations and frameworks for intelligent systems and generative models.',
    icon: 'brain',
  },
  'Data Science': {
    id: 'data-science',
    description: 'Analysis, experimentation, and statistical modeling.',
    icon: 'chart',
  },
  'Data Analytics': {
    id: 'data-analytics',
    description: 'Transforming datasets into clean, interpretable insights and visualizations.',
    icon: 'chart',
  },
  Programming: {
    id: 'programming',
    description: 'Core languages for software development, scripting, and AI engineering.',
    icon: 'code',
  },
  Frontend: {
    id: 'frontend',
    description: 'Modern web interfaces with responsive layouts and component architecture.',
    icon: 'layout',
  },
  Backend: {
    id: 'backend',
    description: 'APIs, services, and application logic supporting data-driven products.',
    icon: 'server',
  },
  Databases: {
    id: 'databases',
    description: 'Relational and document data storage technologies.',
    icon: 'database',
  },
  'Tools and Technologies': {
    id: 'tools-technologies',
    description: 'Version control, development environments, containerization, and cloud ML.',
    icon: 'wrench',
  },
}

export function resolveProfile(bundle: PublicPortfolioBundle | null): Profile {
  const row = bundle?.profile
  if (!row) return staticProfile
  return {
    ...staticProfile,
    name: row.display_name || staticProfile.name,
    greeting: row.greeting || staticProfile.greeting,
    heroHeading: row.hero_heading || staticProfile.heroHeading,
    heroIntro: row.hero_intro || staticProfile.heroIntro,
    headline: row.headline || staticProfile.headline,
    resumePath: bundle?.activeResume?.public_url || row.active_resume_url || staticProfile.resumePath,
    avatarPath: row.avatar_url || staticProfile.avatarPath,
    githubUsername: row.github_username || staticProfile.githubUsername,
    githubUrl: row.github_url || staticProfile.githubUrl,
    email: row.email || staticProfile.email,
    linkedinUrl: row.linkedin_url || staticProfile.linkedinUrl,
    summary: row.bio || staticProfile.summary,
  }
}

export function resolveAbout(bundle: PublicPortfolioBundle | null) {
  const row = bundle?.profile
  if (!row) return staticAbout
  return {
    lead: row.about_lead || staticAbout.lead,
    paragraphs:
      row.about_paragraphs && row.about_paragraphs.length > 0
        ? row.about_paragraphs
        : staticAbout.paragraphs,
    careerInterests:
      row.career_interests && row.career_interests.length > 0
        ? row.career_interests
        : staticAbout.careerInterests,
    technicalInterests:
      row.technical_interests && row.technical_interests.length > 0
        ? row.technical_interests
        : staticAbout.technicalInterests,
  }
}

export function resolveSkillCategories(
  bundle: PublicPortfolioBundle | null,
): readonly SkillCategory[] {
  if (!bundle) return staticSkillCategories
  const grouped = new Map<CmsSkillCategory, SkillCategory['skills'][number][]>()
  for (const s of bundle.skills) {
    const list = grouped.get(s.category) ?? []
    list.push({ name: s.name, level: s.proficiency })
    grouped.set(s.category, list)
  }
  return Array.from(grouped.entries()).map(([title, skills]) => {
    const meta = cmsCategoryToMeta[title]
    return {
      id: meta.id,
      title,
      description: meta.description,
      icon: meta.icon,
      skills,
    }
  })
}

export function resolveProjects(bundle: PublicPortfolioBundle | null): readonly ProjectItem[] {
  if (!bundle) return staticProjects
  return bundle.projects.map((p) => ({
    id: p.slug || p.id,
    title: p.title,
    description: p.description,
    categories: p.categories as ProjectCategoryId[],
    categoryLabel: p.category_label,
    technologies: p.technologies,
    image: p.cover_image_url || undefined,
    screenshots: p.screenshots ?? [],
    githubUrl: p.github_url || undefined,
    liveUrl: p.live_url || undefined,
    featured: p.is_featured,
    completionStatus: p.completion_status,
    visualTheme: p.visual_theme,
    details: {
      overview: p.overview || p.description,
      problemStatement: p.problem_statement || 'Not provided yet.',
      proposedSolution: p.proposed_solution || 'Not provided yet.',
      architecture: p.architecture || 'Not provided yet.',
      implementationDetails: p.implementation_details || 'Not provided yet.',
      keyFeatures: p.key_features ?? [],
      challengesFaced: p.challenges_faced || 'Not provided yet.',
      resultsAndOutcomes: p.results_and_outcomes || 'Not provided yet.',
      disclaimer: p.disclaimer || undefined,
      assetsFolder: p.assets_folder || 'public/projects/',
    },
  }))
}

export function resolveExperiences(
  bundle: PublicPortfolioBundle | null,
): readonly ExperienceItem[] {
  if (!bundle) return staticExperiences
  return bundle.experiences.map((e) => ({
    id: e.id,
    organization: e.organization,
    role: e.role,
    period: e.period,
    employmentType: e.employment_type || undefined,
    location: e.location || undefined,
    responsibilities: e.responsibilities,
    technologies: e.technologies,
    tasksCompleted: e.tasks_completed,
    skillsDeveloped: e.skills_developed,
    certificateUrl: e.certificate_url || undefined,
  }))
}

export function resolveEducation(
  bundle: PublicPortfolioBundle | null,
): readonly EducationItem[] {
  if (!bundle) return staticEducation
  return bundle.education.map((e) => ({
    id: e.id,
    degree: e.degree,
    fullDegree: e.full_degree || undefined,
    institution: e.institution,
    graduationYear: e.graduation_year,
    cgpa: e.cgpa || undefined,
    coursework: e.coursework,
    relevantSubjects: e.relevant_subjects,
    academicAchievements: e.academic_achievements,
  }))
}

export function resolveResearch(bundle: PublicPortfolioBundle | null): readonly ResearchItem[] {
  if (!bundle) return staticResearch
  return bundle.research.map((r) => ({
    id: r.id,
    title: r.title,
    abstract: r.abstract,
    problemStatement: r.problem_statement,
    objectives: r.objectives,
    methodology: r.methodology,
    proposedImprovements: r.proposed_improvements,
    technologies: r.technologies,
    status: r.publication_status,
    publicationInfo: r.publication_info || undefined,
    paperPdfUrl: r.paper_pdf_url || undefined,
  }))
}

export function resolveAchievements(
  bundle: PublicPortfolioBundle | null,
): readonly AchievementItem[] {
  if (!bundle) return staticAchievements
  return bundle.achievements.map((a) => ({
    id: a.id,
    title: a.title,
    organization: a.organization || undefined,
    date: a.event_date || undefined,
    category: a.category,
    description: a.description,
    status: a.achievement_status,
    certificateUrl: a.certificate_url || undefined,
  }))
}
