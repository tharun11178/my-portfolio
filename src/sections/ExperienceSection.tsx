import { Info } from 'lucide-react'
import { ExperienceTimeline, SectionHeading, SectionShell } from '../components'
import { usePortfolioData } from '../contexts/PortfolioDataContext'
import { resolveExperiences } from '../utils/portfolioMappers'

export function ExperienceSection() {
  const { data } = usePortfolioData()
  const experiences = resolveExperiences(data)
  return (
    <SectionShell id="experience">
      <SectionHeading
        eyebrow="03 · Experience"
        title="Professional Experience"
        description="Internship roles presented in a vertical timeline. Only verified organization names, titles, and durations are populated."
      />

      <div className="mb-8 flex items-start gap-3 rounded-xl border border-border-strong bg-accent-soft/60 px-4 py-3 text-xs text-foreground/90 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-secondary" aria-hidden="true" />
        <p className="leading-relaxed">
          Responsibilities, deliverables, technologies, skills, and certificate links are left as
          editable placeholders until verified. Update entries in{' '}
          <code className="font-mono text-foreground">src/data/experience.ts</code>.
        </p>
      </div>

      <ExperienceTimeline experiences={experiences} />
    </SectionShell>
  )
}
