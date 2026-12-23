import type { ResearchItem, ResearchStatus } from './types'

export const researchInterests: readonly string[] = [
  'Artificial Intelligence',
  'Machine Learning',
  'Federated Learning',
  'Privacy-Preserving AI',
  'Data Science',
  'Advanced ML Methodologies',
]

export const researchStatusDefinitions: readonly {
  status: ResearchStatus
  note: string
}[] = [
  {
    status: 'Research in progress',
    note: 'Active investigation, literature review, or experimentation.',
  },
  {
    status: 'Manuscript completed',
    note: 'Draft prepared internally; not yet submitted.',
  },
  {
    status: 'Submitted',
    note: 'Submitted to a venue and awaiting review.',
  },
  {
    status: 'Accepted',
    note: 'Formally accepted for presentation or publication.',
  },
  {
    status: 'Published',
    note: 'Verified published record with venue details.',
  },
]

/**
 * Research entries.
 * Never claim IEEE publication, acceptance, or peer review unless verified.
 */
export const researchItems: readonly ResearchItem[] = [
  {
    id: 'amg-dm-research',
    title: 'AMG-DM Research Work',
    abstract:
      'Placeholder — add the verified abstract summarizing the research scope, motivation, and direction of the AMG-DM work.',
    problemStatement:
      'Placeholder — document the specific technical gap or problem addressed by AMG-DM.',
    objectives: [
      'Placeholder — add verified primary research objective.',
      'Placeholder — add verified evaluation or validation objective.',
    ],
    methodology:
      'Placeholder — outline the verified framework, dataset setup, and experimental methodology.',
    proposedImprovements:
      'Placeholder — describe verified methodological improvements compared to baseline approaches.',
    technologies: [],
    status: 'Research in progress',
    publicationInfo: 'Not submitted or published yet (status to be updated once verified).',
    paperPdfUrl: '',
  },
]
