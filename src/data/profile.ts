import type { Profile } from './types'

/**
 * Confirmed personal identity only.
 * Leave optional contact/social/photo fields empty until verified details are provided.
 */
export const profile: Profile = {
  name: 'Tharun',
  greeting: "HELLO, I'M THARUN",
  heroHeading: 'Building Intelligent Solutions Through Technology.',
  heroIntro:
    "I'm a Computer Science and Engineering student specializing in Artificial Intelligence and Machine Learning, passionate about developing intelligent applications, exploring data-driven solutions, and building impactful software products.",
  headline: 'AI/ML Engineer | Data Analyst | GenAI Developer | Data Scientist',
  roles: [
    'AI/ML Engineer',
    'Data Analyst',
    'GenAI Developer',
    'Data Scientist',
  ],
  degree: 'B.Tech CSE (AI & ML)',
  institution: 'Kuppam Engineering College',
  graduationYear: '2027',
  focusAreas: [
    'Artificial Intelligence',
    'Machine Learning',
    'Data Science',
    'Data Analytics',
    'Generative AI',
    'Software Development',
  ],
  resumePath: '/resume.pdf',
  avatarPath: '',
  githubUsername: 'tharun11178',
  githubUrl: 'https://github.com/tharun11178',
  email: '',
  linkedinUrl: '',
  summary: '',
}
