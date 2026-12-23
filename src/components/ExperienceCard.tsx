import {
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Code2,
  Sparkles,
} from 'lucide-react'
import type { ExperienceItem } from '../data/types'
import { Card } from './Card'

export interface ExperienceCardProps {
  experience: ExperienceItem
}

export function ExperienceCard({ experience }: ExperienceCardProps) {
  const hasCertificate = Boolean(experience.certificateUrl?.trim())

  return (
    <Card
      variant="interactive"
      className="group relative overflow-hidden p-6 sm:p-7"
    >
      {/* Top gradient highlight on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3.5">
          {/* Organization logo placeholder */}
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary shadow-[0_0_20px_-8px_rgba(168,85,247,0.55)]">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </span>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md border border-border-strong bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent-secondary">
                <Briefcase className="h-3 w-3" aria-hidden="true" />
                {experience.role}
              </span>
              {experience.employmentType?.trim() ? (
                <span className="rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-0.5 font-mono text-[11px] text-muted">
                  {experience.employmentType}
                </span>
              ) : (
                <span className="rounded-md border border-border-subtle bg-bg-elevated/60 px-2.5 py-0.5 font-mono text-[10px] text-muted">
                  Type pending verification
                </span>
              )}
            </div>

            <h3 className="mt-2.5 font-display text-xl font-bold text-foreground">
              {experience.organization}
            </h3>

            {experience.location?.trim() ? (
              <p className="mt-0.5 text-xs text-muted">{experience.location}</p>
            ) : null}
          </div>
        </div>

        <div className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-border-subtle bg-bg-elevated px-3 py-1.5 font-mono text-xs text-foreground/90">
          <Calendar className="h-3.5 w-3.5 text-accent-secondary" aria-hidden="true" />
          {experience.period}
        </div>
      </div>

      {/* Structured detail grid */}
      <div className="mt-6 grid gap-4 border-t border-border-subtle pt-5 md:grid-cols-2">
        {/* Responsibilities */}
        <div className="rounded-xl border border-border-subtle bg-bg-elevated/60 p-4">
          <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Responsibilities
          </h4>
          {experience.responsibilities.length > 0 ? (
            <ul className="space-y-1.5 text-sm text-muted">
              {experience.responsibilities.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs leading-relaxed text-muted">
              Placeholder — add verified responsibilities in{' '}
              <code className="font-mono text-foreground/80">src/data/experience.ts</code>.
            </p>
          )}
        </div>

        {/* Projects / Tasks Completed */}
        <div className="rounded-xl border border-border-subtle bg-bg-elevated/60 p-4">
          <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Projects &amp; Tasks Completed
          </h4>
          {experience.tasksCompleted.length > 0 ? (
            <ul className="space-y-1.5 text-sm text-muted">
              {experience.tasksCompleted.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs leading-relaxed text-muted">
              Placeholder — add verified tasks or project deliverables once confirmed.
            </p>
          )}
        </div>

        {/* Technologies */}
        <div className="rounded-xl border border-border-subtle bg-bg-elevated/60 p-4">
          <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            Technologies Used
          </h4>
          {experience.technologies.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {experience.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-border-subtle bg-card px-2.5 py-1 font-mono text-[11px] text-foreground/90"
                >
                  {tech}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted">
              Placeholder — add verified tools and frameworks used during this role.
            </p>
          )}
        </div>

        {/* Skills Developed */}
        <div className="rounded-xl border border-border-subtle bg-bg-elevated/60 p-4">
          <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            Skills Developed
          </h4>
          {experience.skillsDeveloped.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {experience.skillsDeveloped.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-border-strong bg-accent-soft px-2.5 py-1 text-[11px] font-medium text-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted">
              Placeholder — add verified skills developed after completion.
            </p>
          )}
        </div>
      </div>

      {/* Footer: Certificate link */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
        <span className="font-mono text-[11px] text-muted">
          Certificate status:{' '}
          <span className={hasCertificate ? 'text-emerald-600 dark:text-emerald-300' : 'text-foreground/75'}>
            {hasCertificate ? 'Verified link available' : 'Pending upload'}
          </span>
        </span>

        {hasCertificate ? (
          <a
            href={experience.certificateUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-strong bg-accent-soft px-3 text-xs font-medium text-accent-secondary transition-colors hover:bg-accent/20"
          >
            View Certificate
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <span className="rounded-lg border border-border-subtle bg-bg-elevated/60 px-3 py-1 font-mono text-[11px] text-muted">
            Store in public/certificates/
          </span>
        )}
      </div>
    </Card>
  )
}
