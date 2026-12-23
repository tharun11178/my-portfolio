import type { AchievementItem, AchievementStatus } from './types'

export const achievementStatuses: readonly AchievementStatus[] = [
  'Participated',
  'Registered',
  'Shortlisted',
  'Completed',
  'Awarded',
  'Verification Pending',
]

/**
 * Achievements, hackathons, events, and certifications.
 * Registrations are never presented as awards or completed achievements.
 * Update each entry's `status`, `date`, `organization`, and `certificateUrl`
 * once verified proof is available.
 */
export const achievements: readonly AchievementItem[] = [
  {
    id: 'smart-india-hackathon',
    title: 'Smart India Hackathon (SIH)',
    organization: '',
    date: '',
    category: 'Hackathon',
    description:
      'Placeholder entry — confirm participation status, edition/year, team role, and problem statement before finalizing.',
    status: 'Verification Pending',
    certificateUrl: '',
  },
  {
    id: 'datathon-2026',
    title: 'Datathon 2026',
    organization: '',
    date: '2026',
    category: 'Datathon',
    description:
      'Placeholder entry for Datathon 2026 registration/participation tracking. Do not display as an award unless verified.',
    status: 'Registered',
    certificateUrl: '',
  },
  {
    id: 'osdhack-2026',
    title: 'OSDHack 2026',
    organization: '',
    date: '2026',
    category: 'Hackathon',
    description:
      'Placeholder entry — add verified organization, participation status, date, and project details once confirmed.',
    status: 'Verification Pending',
    certificateUrl: '',
  },
  {
    id: 'technical-symposium',
    title: 'Technical Symposium Participation',
    organization: '',
    date: '',
    category: 'Symposium',
    description:
      'Placeholder entry — add verified symposium name, institution, date, event category, and participation proof.',
    status: 'Verification Pending',
    certificateUrl: '',
  },
  {
    id: 'ai-agents-events',
    title: 'AI Agents Events',
    organization: '',
    date: '',
    category: 'Event',
    description:
      'Placeholder entry — add verified event titles, host organizations, dates, and participation or completion certificates.',
    status: 'Verification Pending',
    certificateUrl: '',
  },
  {
    id: 'technical-certifications',
    title: 'Technical Certifications',
    organization: '',
    date: '',
    category: 'Certification',
    description:
      'Placeholder slot for verified certifications. Store proof files in public/certificates/ and link them here.',
    status: 'Verification Pending',
    certificateUrl: '',
  },
]
