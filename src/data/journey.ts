import type { JourneyMilestone } from './types'

export const aboutContent = {
  lead:
    "I'm Tharun, a B.Tech Computer Science and Engineering student specializing in Artificial Intelligence and Machine Learning at Kuppam Engineering College (graduating in 2027).",
  paragraphs: [
    'My work and studies focus on building intelligent applications, analyzing structured and unstructured data, solving practical technical problems, and turning ideas into reliable software products.',
    'I enjoy working at the intersection of Artificial Intelligence, Data Science, Analytics, Generative AI, and Python-driven software engineering—bridging clean engineering practices with data-informed thinking.',
  ],
  careerInterests: [
    'Artificial Intelligence and Machine Learning',
    'Data Science',
    'Data Analytics',
    'Generative AI',
    'Python Development',
    'Software Engineering',
  ],
  technicalInterests: [
    'Intelligent Application Design',
    'Exploratory Data Analysis & Insights',
    'LLM Workflows & Generative Systems',
    'Clean, Maintainable Full-Stack Engineering',
  ],
} as const

/**
 * Personal development journey milestones.
 * Dates are intentionally omitted until verified dates are provided.
 */
export const journeyMilestones: readonly JourneyMilestone[] = [
  {
    id: 'academic-foundation',
    step: '01',
    title: 'Academic Foundation',
    description:
      'Pursuing B.Tech in Computer Science and Engineering (Artificial Intelligence and Machine Learning) at Kuppam Engineering College.',
    status: 'Graduating 2027',
  },
  {
    id: 'programming-software',
    step: '02',
    title: 'Programming & Software Development',
    description:
      'Building strong fundamentals in problem solving, programming languages, web technologies, and structured software engineering.',
  },
  {
    id: 'aiml-learning',
    step: '03',
    title: 'AI & Machine Learning Learning',
    description:
      'Exploring core machine learning workflows, model development, natural language processing, deep learning, and generative AI concepts.',
  },
  {
    id: 'data-analytics-learning',
    step: '04',
    title: 'Data Analytics Learning',
    description:
      'Developing skills in data cleaning, exploratory data analysis, SQL querying, statistical reasoning, and clear data visualization.',
  },
  {
    id: 'practical-projects',
    step: '05',
    title: 'Practical Project Development',
    description:
      'Dedicated stage for documenting hands-on AI/ML, analytics, and software projects once verified entries and links are added.',
  },
  {
    id: 'internship-experience',
    step: '06',
    title: 'Internship Experience',
    description:
      'Placeholder milestone reserved for verified internship roles, responsibilities, and dates.',
  },
]
