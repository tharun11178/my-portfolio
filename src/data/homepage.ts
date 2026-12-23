import type { FeaturedPlaceholderProject, TechPreviewItem } from './types'

/**
 * Clearly marked sample placeholders for the homepage preview strip.
 * Replace with verified projects inside `src/data/portfolio.ts` as they are added.
 */
export const featuredProjectPlaceholders: readonly FeaturedPlaceholderProject[] = [
  {
    id: 'sample-project-1',
    slotLabel: 'SAMPLE 01',
    title: 'Sample AI / ML Project',
    category: 'Placeholder · AI & ML',
    summary:
      'Sample slot reserved for a real machine learning project, including problem statement, dataset approach, and measurable outcome.',
    tags: ['Placeholder', 'AI / ML', 'Model Slot'],
  },
  {
    id: 'sample-project-2',
    slotLabel: 'SAMPLE 02',
    title: 'Sample GenAI Application',
    category: 'Placeholder · Generative AI',
    summary:
      'Sample slot reserved for a verified generative AI application with architecture details, evaluation notes, and repository link.',
    tags: ['Placeholder', 'GenAI', 'App Slot'],
  },
  {
    id: 'sample-project-3',
    slotLabel: 'SAMPLE 03',
    title: 'Sample Data Analytics Study',
    category: 'Placeholder · Data Analytics',
    summary:
      'Sample slot reserved for a real data analysis or visualization project with key insights and live demo or notebook link.',
    tags: ['Placeholder', 'Analytics', 'Insights Slot'],
  },
]

/**
 * Selected domain technologies & tools previewed on the homepage.
 * Represents the focus ecosystem rather than claimed proficiency levels.
 */
export const techPreviewItems: readonly TechPreviewItem[] = [
  { name: 'Python', group: 'Core' },
  { name: 'PyTorch', group: 'AI / ML' },
  { name: 'TensorFlow', group: 'AI / ML' },
  { name: 'Scikit-learn', group: 'ML' },
  { name: 'Pandas', group: 'Data' },
  { name: 'NumPy', group: 'Data' },
  { name: 'SQL', group: 'Analytics' },
  { name: 'Power BI', group: 'Analytics' },
  { name: 'LLMs & RAG', group: 'GenAI' },
  { name: 'React', group: 'Web' },
  { name: 'TypeScript', group: 'Web' },
  { name: 'Git & GitHub', group: 'Workflow' },
]
