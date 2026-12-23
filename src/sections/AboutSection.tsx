import {
  Briefcase,
  Download,
  GraduationCap,
  Layers,
  Sparkles,
} from 'lucide-react'
import { motion } from 'motion/react'
import {
  ButtonLink,
  Card,
  JourneyTimeline,
  ProfilePhotoFrame,
  SectionHeading,
  SectionShell,
} from '../components'
import { usePortfolioData } from '../contexts/PortfolioDataContext'
import { journeyMilestones } from '../data'
import { resolveAbout, resolveProfile } from '../utils/portfolioMappers'

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function AboutSection() {
  const { data } = usePortfolioData()
  const profile = resolveProfile(data)
  const aboutContent = resolveAbout(data)
  return (
    <SectionShell id="about">
      <SectionHeading
        eyebrow="01 · About Me"
        title="About Me"
        description="Background, academic focus, technical interests, and learning journey."
      />

      {/* Main About Split */}
      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          className="lg:col-span-4"
        >
          <ProfilePhotoFrame
            src={profile.avatarPath}
            name={profile.name}
            subtitle={`B.Tech CSE (AI & ML)`}
            className="max-w-[300px] lg:max-w-full"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
          className="space-y-6 lg:col-span-8"
        >
          <Card variant="glass" className="space-y-4 p-6 sm:p-8">
            <p className="font-display text-lg leading-relaxed font-medium text-foreground sm:text-xl">
              {profile.summary || aboutContent.lead}
            </p>
            {aboutContent.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-sm leading-relaxed text-muted sm:text-base">
                {paragraph}
              </p>
            ))}

            {/* Education summary strip */}
            <div className="flex flex-col justify-between gap-4 border-t border-border-subtle pt-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    B.Tech – Computer Science &amp; Engineering (AI &amp; ML)
                  </p>
                  <p className="text-xs text-muted sm:text-sm">
                    {profile.institution} &middot; Graduation: {profile.graduationYear}
                  </p>
                </div>
              </div>

              <ButtonLink
                href={profile.resumePath}
                download="Tharun_Resume.pdf"
                variant="primary"
                size="sm"
                className="self-start sm:self-auto"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Resume
              </ButtonLink>
            </div>
          </Card>

          {/* Career & Technical Interests */}
          <div className="grid gap-5 sm:grid-cols-2">
            <Card variant="interactive" className="p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary">
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="text-base font-semibold text-foreground">Career Interests</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {aboutContent.careerInterests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-lg border border-border-subtle bg-bg-elevated px-3 py-1.5 text-xs font-medium text-foreground/90"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </Card>

            <Card variant="interactive" className="p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="text-base font-semibold text-foreground">Technical Interests</h3>
              </div>
              <ul className="space-y-2.5">
                {aboutContent.technicalInterests.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-muted">
                    <Sparkles
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-secondary"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </motion.div>
      </div>

      {/* Personal Development Journey */}
      <div className="mt-16 border-t border-border-subtle pt-14 sm:mt-20">
        <div className="mb-8 max-w-2xl">
          <p className="mb-2 inline-flex items-center gap-2 font-mono text-xs font-medium tracking-widest text-accent-secondary uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Development Journey
          </p>
          <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Learning &amp; Growth Roadmap
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            A structured view of key stages across academics, software foundations, AI/ML, data
            analytics, projects, and experience. Dates are left blank until verified.
          </p>
        </div>

        <JourneyTimeline milestones={journeyMilestones} />
      </div>
    </SectionShell>
  )
}
