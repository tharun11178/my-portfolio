import { Info, Sparkles } from 'lucide-react'
import { ResearchCard, SectionHeading, SectionShell } from '../components'
import { usePortfolioData } from '../contexts/PortfolioDataContext'
import { researchInterests, researchStatusDefinitions } from '../data'
import { resolveResearch } from '../utils/portfolioMappers'

export function ResearchSection() {
  const { data } = usePortfolioData()
  const researchItems = resolveResearch(data)
  return (
    <SectionShell id="research">
      <SectionHeading
        eyebrow="05 · Research & Publications"
        title="Research & Publications"
        description="Ongoing research interests and manuscript tracking with transparent publication status labels."
      />

      {/* Research Interests */}
      <div className="mb-8 rounded-2xl border border-border-subtle bg-card/70 p-5 sm:p-6">
        <p className="mb-3 inline-flex items-center gap-2 font-mono text-xs font-medium tracking-widest text-accent-secondary uppercase">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Research Interests
        </p>
        <div className="flex flex-wrap gap-2">
          {researchInterests.map((interest) => (
            <span
              key={interest}
              className="rounded-lg border border-border-subtle bg-bg-elevated px-3 py-1.5 text-xs font-medium text-foreground sm:text-sm"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>

      {/* Clear Research Status Legend */}
      <div className="mb-8 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {researchStatusDefinitions.map((item) => (
          <div
            key={item.status}
            className="rounded-xl border border-border-subtle bg-bg-elevated/60 p-3"
          >
            <p className="font-mono text-[11px] font-semibold text-foreground">{item.status}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">{item.note}</p>
          </div>
        ))}
      </div>

      <div className="mb-8 flex items-start gap-3 rounded-xl border border-border-strong bg-accent-soft/60 px-4 py-3 text-xs text-foreground/90 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-secondary" aria-hidden="true" />
        <p className="leading-relaxed">
          No paper is claimed as IEEE-published, accepted, or peer-reviewed unless verified. Edit
          research details and PDF links in{' '}
          <code className="font-mono text-foreground">src/data/research.ts</code>.
        </p>
      </div>

      <div className="space-y-6">
        {researchItems.map((item) => (
          <ResearchCard key={item.id} item={item} />
        ))}
      </div>
    </SectionShell>
  )
}
