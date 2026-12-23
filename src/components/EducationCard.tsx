import { Award, BookOpen, Calendar, GraduationCap, Layers } from 'lucide-react'
import type { EducationItem } from '../data/types'
import { Card } from './Card'

export interface EducationCardProps {
  item: EducationItem
}

export function EducationCard({ item }: EducationCardProps) {
  return (
    <Card variant="glass" className="relative overflow-hidden p-6 sm:p-8">
      {/* Top gradient highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-accent-secondary via-accent to-violet-700"
      />

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-border-strong bg-accent-soft text-accent-secondary shadow-[0_0_24px_-6px_rgba(168,85,247,0.5)]">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-accent-soft px-3 py-1 font-mono text-xs font-medium text-accent-secondary">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Graduation Year: {item.graduationYear}
            </div>
            <h3 className="mt-3 text-xl font-bold text-foreground sm:text-2xl">
              {item.degree}
            </h3>
            {item.fullDegree ? (
              <p className="mt-1 text-sm text-foreground/85">{item.fullDegree}</p>
            ) : null}
            <p className="mt-1.5 text-sm font-medium text-muted">{item.institution}</p>
          </div>
        </div>
      </div>

      {/* Placeholders for CGPA, Coursework, Relevant Subjects, and Academic Achievements */}
      <div className="mt-7 grid gap-4 border-t border-border-subtle pt-6 sm:grid-cols-2">
        <div className="rounded-xl border border-border-subtle bg-bg-elevated/70 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
            <Award className="h-4 w-4" aria-hidden="true" />
            CGPA
          </div>
          {item.cgpa?.trim() ? (
            <p className="mt-2 font-display text-lg font-semibold text-foreground">{item.cgpa}</p>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Placeholder — add verified CGPA in{' '}
              <code className="font-mono text-foreground/80">src/data/portfolio.ts</code>.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-border-subtle bg-bg-elevated/70 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Coursework
          </div>
          {item.coursework && item.coursework.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.coursework.map((course) => (
                <span
                  key={course}
                  className="rounded-md border border-border-subtle bg-card px-2.5 py-1 text-xs text-foreground/90"
                >
                  {course}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Placeholder — add verified coursework once finalized.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-border-subtle bg-bg-elevated/70 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
            <Layers className="h-4 w-4" aria-hidden="true" />
            Relevant Subjects
          </div>
          {item.relevantSubjects && item.relevantSubjects.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.relevantSubjects.map((subject) => (
                <span
                  key={subject}
                  className="rounded-md border border-border-subtle bg-card px-2.5 py-1 text-xs text-foreground/90"
                >
                  {subject}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Placeholder — add verified core subjects from your curriculum.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-border-subtle bg-bg-elevated/70 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-accent-secondary uppercase">
            <Award className="h-4 w-4" aria-hidden="true" />
            Academic Achievements
          </div>
          {item.academicAchievements && item.academicAchievements.length > 0 ? (
            <ul className="mt-2 space-y-1.5 text-sm text-muted">
              {item.academicAchievements.map((entry) => (
                <li key={entry} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <span>{entry}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Placeholder — add verified honors or academic awards when available.
            </p>
          )}
        </div>
      </div>
    </Card>
  )
}
