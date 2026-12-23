import type { SkillCategory, SkillLevelMeta } from './types'

/**
 * Editable skill-level definitions.
 * No percentage-based scores are used.
 */
export const skillLevels: readonly SkillLevelMeta[] = [
  {
    id: 'comfortable',
    label: 'Comfortable using',
    shortLabel: 'Comfortable',
    description: 'Technologies you regularly apply in projects and problem solving.',
  },
  {
    id: 'familiar',
    label: 'Familiar with',
    shortLabel: 'Familiar',
    description: 'Technologies you have worked with and understand conceptually.',
  },
  {
    id: 'learning',
    label: 'Currently learning',
    shortLabel: 'Learning',
    description: 'Technologies you are actively exploring and practicing.',
  },
]

/**
 * Central editable technical skills registry.
 *
 * IMPORTANT: Every entry starts as `level: 'unassigned'` so the portfolio never
 * claims proficiency without confirmation. Update each item's `level` to one of:
 *   - 'comfortable'  (Comfortable using)
 *   - 'familiar'     (Familiar with)
 *   - 'learning'     (Currently learning)
 */
export const skillCategories: readonly SkillCategory[] = [
  {
    id: 'programming-languages',
    title: 'Programming Languages',
    description: 'Core languages for software development, scripting, and AI engineering.',
    icon: 'code',
    skills: [
      { name: 'Python', level: 'unassigned' },
      { name: 'JavaScript', level: 'unassigned' },
      { name: 'TypeScript', level: 'unassigned' },
      { name: 'Java', level: 'unassigned' },
    ],
  },
  {
    id: 'ai-machine-learning',
    title: 'AI and Machine Learning',
    description: 'Foundations and frameworks for intelligent systems and generative models.',
    icon: 'brain',
    skills: [
      { name: 'Machine Learning', level: 'unassigned' },
      { name: 'Scikit-learn', level: 'unassigned' },
      { name: 'NumPy', level: 'unassigned' },
      { name: 'Pandas', level: 'unassigned' },
      { name: 'Natural Language Processing', level: 'unassigned' },
      { name: 'Generative AI', level: 'unassigned' },
      { name: 'Large Language Models', level: 'unassigned' },
      { name: 'Deep Learning', level: 'unassigned' },
    ],
  },
  {
    id: 'data-science-analytics',
    title: 'Data Science and Analytics',
    description: 'Turning raw datasets into clean, interpretable insights and visualizations.',
    icon: 'chart',
    skills: [
      { name: 'Python for Data Analysis', level: 'unassigned' },
      { name: 'SQL', level: 'unassigned' },
      { name: 'Excel', level: 'unassigned' },
      { name: 'Power BI', level: 'unassigned' },
      { name: 'Data Cleaning', level: 'unassigned' },
      { name: 'Exploratory Data Analysis', level: 'unassigned' },
      { name: 'Data Visualization', level: 'unassigned' },
      { name: 'Statistics', level: 'unassigned' },
    ],
  },
  {
    id: 'frontend-development',
    title: 'Frontend Development',
    description: 'Modern web interfaces with responsive layouts and component architecture.',
    icon: 'layout',
    skills: [
      { name: 'HTML', level: 'unassigned' },
      { name: 'CSS', level: 'unassigned' },
      { name: 'React', level: 'unassigned' },
      { name: 'Vite', level: 'unassigned' },
      { name: 'Tailwind CSS', level: 'unassigned' },
    ],
  },
  {
    id: 'backend-development',
    title: 'Backend Development',
    description: 'APIs, services, and application logic supporting data-driven products.',
    icon: 'server',
    skills: [
      { name: 'Node.js', level: 'unassigned' },
      { name: 'Express.js', level: 'unassigned' },
      { name: 'FastAPI', level: 'unassigned' },
      { name: 'REST APIs', level: 'unassigned' },
    ],
  },
  {
    id: 'databases',
    title: 'Databases',
    description: 'Relational and document data storage technologies.',
    icon: 'database',
    skills: [
      { name: 'MySQL', level: 'unassigned' },
      { name: 'PostgreSQL', level: 'unassigned' },
      { name: 'MongoDB', level: 'unassigned' },
      { name: 'SQLite', level: 'unassigned' },
    ],
  },
  {
    id: 'tools-platforms',
    title: 'Tools and Platforms',
    description: 'Version control, development environments, containerization, and cloud ML.',
    icon: 'wrench',
    skills: [
      { name: 'Git', level: 'unassigned' },
      { name: 'GitHub', level: 'unassigned' },
      { name: 'Docker', level: 'unassigned' },
      { name: 'VS Code', level: 'unassigned' },
      { name: 'AWS', level: 'unassigned' },
      { name: 'Azure ML', level: 'unassigned' },
      { name: 'Google Cloud', level: 'unassigned' },
    ],
  },
]
