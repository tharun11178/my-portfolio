import type { ProjectFilterOption, ProjectItem } from './types'

export const projectFilters: readonly ProjectFilterOption[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'ai-ml', label: 'AI / ML' },
  { id: 'data-science', label: 'Data Science' },
  { id: 'data-analytics', label: 'Data Analytics' },
  { id: 'generative-ai', label: 'Generative AI' },
  { id: 'full-stack', label: 'Full Stack' },
]

/**
 * Central project showcase registry.
 *
 * IMPORTANT:
 * - No fabricated GitHub URLs, live deployment links, or benchmark metrics.
 * - Features and architectures are marked as pending repository verification
 *   until confirmed against the actual source code.
 */
export const projects: readonly ProjectItem[] = [
  {
    id: 'federated-swarm-intelligence',
    title: 'Privacy-Preserving Federated Swarm Intelligence',
    description:
      'A privacy-focused distributed learning project exploring multiple clients, local model training, and centralized model aggregation.',
    categories: ['ai-ml', 'data-science'],
    categoryLabel: 'AI / ML · Federated Learning',
    technologies: [
      'Python',
      'PyTorch',
      'Federated Learning',
      'Docker',
      'MNIST',
      'Git & GitHub',
    ],
    image: '',
    screenshots: [],
    githubUrl: '',
    liveUrl: '',
    featured: true,
    completionStatus: 'Verification Pending',
    visualTheme: 'federated',
    details: {
      overview:
        'A privacy-focused distributed learning project designed around multiple decentralized clients performing local training and sharing updates for centralized model aggregation rather than raw data.',
      problemStatement:
        'Placeholder — document the specific privacy, data-silo, and decentralized training problem addressed by the repository.',
      proposedSolution:
        'Placeholder — describe how the federated training and aggregation setup resolves the problem while keeping training data local to participating clients.',
      architecture:
        'Planned architecture topics to document after repository verification: client-server topology, client data partitioning, container orchestration, and aggregation pipeline.',
      workflowSteps: [
        {
          label: 'Client Distribution',
          detail: 'Partitioning datasets across simulated client nodes (including non-IID handling — pending verification).',
        },
        {
          label: 'Local Training',
          detail: 'Each client trains locally on its own data partition without transmitting raw samples.',
        },
        {
          label: 'Model Aggregation',
          detail: 'Central coordinator combines client model updates using the configured aggregation strategy.',
        },
        {
          label: 'Global Evaluation',
          detail: 'Updated global model is evaluated and redistributed for subsequent rounds.',
        },
      ],
      technologiesNote:
        'Listed technologies represent potential stack components — verify exact libraries and versions against the actual repository.',
      implementationDetails:
        'Placeholder — add verified training loop details, client count, aggregation method (e.g., FedAvg or swarm variant), Docker configuration, and non-IID partitioning strategy once confirmed from source code.',
      keyFeatures: [
        'Project architecture documentation (pending verification)',
        'Federated learning workflow & training rounds (pending verification)',
        'Client distribution setup (pending verification)',
        'Local client model training (pending verification)',
        'Centralized aggregation methodology (pending verification)',
        'Non-IID dataset handling (pending verification)',
      ],
      challengesFaced:
        'Placeholder — summarize actual challenges encountered (e.g., client drift, reproducibility, container networking, or compute limits) once verified.',
      resultsAndOutcomes:
        'No evaluation metrics are displayed here yet. Add verified accuracy, loss, or convergence results directly from actual experiment logs.',
      disclaimer:
        'Collaborative group project owned by collaborator Prince-1010 (attributed separately in the GitHub section, not claimed as Tharun’s personal repository). Completed functionality and experiment metrics are intentionally not claimed until verified against the actual repository.',
      assetsFolder: 'public/projects/federated-learning/',
    },
  },
  {
    id: 'careguide-ai',
    title: 'CareGuide AI Healthcare Assistant',
    description:
      'A Generative AI application concept focused on accessible healthcare guidance and structured user assistance.',
    categories: ['generative-ai', 'ai-ml'],
    categoryLabel: 'Generative AI · AI Application',
    technologies: ['Generative AI'],
    image: '',
    screenshots: [],
    githubUrl: '',
    liveUrl: '',
    featured: true,
    completionStatus: 'Verification Pending',
    visualTheme: 'healthcare',
    details: {
      overview:
        'CareGuide AI Healthcare Assistant is listed as a Generative AI / AI Application showcase slot. Replace this overview with the verified project summary from your repository.',
      problemStatement:
        'Placeholder — document the specific user or healthcare information problem CareGuide AI was built to address.',
      proposedSolution:
        'Placeholder — outline the implemented assistant workflow, prompt/knowledge grounding approach, and user experience.',
      architecture:
        'Placeholder — add verified frontend, backend, model/API integration, and data-flow architecture details.',
      technologiesNote:
        'Add the verified frameworks, LLM providers, APIs, and databases in src/data/projects.ts.',
      implementationDetails:
        'Placeholder — document verified core modules, request handling, safety guardrails, and deployment configuration.',
      keyFeatures: [
        'Project overview & user flow (pending verification)',
        'Core assistant capabilities (pending verification)',
        'Safety boundaries & user disclaimers (pending verification)',
      ],
      challengesFaced:
        'Placeholder — describe real engineering, prompt-design, or integration challenges solved during development.',
      resultsAndOutcomes:
        'Placeholder — add verified project outcomes, testing notes, or demo feedback. No clinical or medical accuracy claims are made.',
      disclaimer:
        'Important: This portfolio entry does not make medical accuracy, diagnostic, or clinical efficacy claims.',
      assetsFolder: 'public/projects/careguide-ai/',
    },
  },
  {
    id: 'ai-style-wellness-advisor',
    title: 'AI Personal Style & Wellness Advisor',
    description:
      'An AI application concept exploring interactive user inputs and personalized style and wellness recommendations.',
    categories: ['ai-ml', 'generative-ai'],
    categoryLabel: 'AI Application',
    technologies: ['AI Application'],
    image: '',
    screenshots: [],
    githubUrl: '',
    liveUrl: '',
    featured: true,
    completionStatus: 'Verification Pending',
    visualTheme: 'wellness',
    details: {
      overview:
        'Showcase entry reserved for the AI Personal Style & Wellness Advisor application concept, covering user interaction and recommendation workflows.',
      problemStatement:
        'Placeholder — describe the personalization or recommendation challenge this application aims to solve.',
      proposedSolution:
        'Placeholder — explain how user preferences and inputs are transformed into structured recommendations.',
      architecture:
        'Placeholder — document the verified UI flow, recommendation logic/model layer, and API integrations.',
      technologiesNote:
        'Add the verified programming languages, ML/GenAI frameworks, and UI tools used in this project.',
      implementationDetails:
        'Placeholder — detail the verified user interaction flow, recommendation pipeline, and state management.',
      keyFeatures: [
        'Application concept & goals (pending verification)',
        'Interactive user input flow (pending verification)',
        'AI-based recommendation workflow (pending verification)',
      ],
      challengesFaced:
        'Placeholder — document verified challenges such as recommendation relevance, latency, or UX design.',
      resultsAndOutcomes:
        'Placeholder — add verified outcomes, prototype feedback, or evaluation observations once available.',
      assetsFolder: 'public/projects/style-wellness/',
    },
  },
  {
    id: 'seva-x',
    title: 'Seva-X Government Scheme Aggregator',
    description:
      'A full-stack social-impact project slot covering government scheme discovery, eligibility exploration, and accessible information delivery.',
    categories: ['full-stack'],
    categoryLabel: 'Full Stack · Social Impact',
    technologies: ['Full Stack'],
    image: '',
    screenshots: [],
    githubUrl: '',
    liveUrl: '',
    featured: false,
    completionStatus: 'Verification Pending',
    visualTheme: 'civic',
    details: {
      overview:
        'Showcase entry for Seva-X Government Scheme Aggregator, focused on organizing government scheme discovery and accessibility topics in one application.',
      problemStatement:
        'Placeholder — explain how fragmented public scheme information creates discovery and accessibility barriers for users.',
      proposedSolution:
        'Placeholder — summarize the verified approach Seva-X uses for browsing schemes, checking criteria, and presenting details clearly.',
      architecture:
        'Placeholder — document the verified frontend, backend, database schema, and localization architecture.',
      technologiesNote:
        'Update with the verified web framework, backend stack, database, and translation tools used in the repository.',
      implementationDetails:
        'Placeholder — document verified routing, filtering/search logic, data sources, and localization implementation.',
      keyFeatures: [
        'Government scheme discovery (verify in repository)',
        'Eligibility checking flow (verify in repository)',
        'Structured scheme information pages (verify in repository)',
        'Multilingual support (verify in repository)',
      ],
      challengesFaced:
        'Placeholder — describe verified engineering challenges such as data structuring, schema consistency, or multilingual UX.',
      resultsAndOutcomes:
        'Placeholder — add verified project outcomes, scope, or user testing feedback once available.',
      disclaimer:
        'Only features confirmed in the actual project repository should be treated as live.',
      assetsFolder: 'public/projects/seva-x/',
    },
  },
]
