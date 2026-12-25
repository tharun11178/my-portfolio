import type { TechPreviewItem } from './types'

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
