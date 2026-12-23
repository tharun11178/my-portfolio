import { ArrowUpRight, BadgeCheck } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { MotionConfig } from 'motion/react'
import { Card, Footer, Navbar, SectionHeading } from '../components'
import { usePortfolioData } from '../contexts/PortfolioDataContext'
import { navItems } from '../data'
import { useActiveSection, useTheme } from '../hooks'
import { AboutSection } from '../sections/AboutSection'
import { ExperienceSection } from '../sections/ExperienceSection'
import { HomePreviewSection } from '../sections/HomePreviewSection'
import { HomeSection } from '../sections/HomeSection'
import { ProjectsSection } from '../sections/ProjectsSection'
import { SkillsSection } from '../sections/SkillsSection'

const GitHubSection = lazy(() =>
  import('../sections/GitHubSection').then((m) => ({ default: m.GitHubSection })),
)
const ResearchSection = lazy(() =>
  import('../sections/ResearchSection').then((m) => ({ default: m.ResearchSection })),
)
const AchievementsSection = lazy(() =>
  import('../sections/AchievementsSection').then((m) => ({ default: m.AchievementsSection })),
)
const EducationSection = lazy(() =>
  import('../sections/EducationSection').then((m) => ({ default: m.EducationSection })),
)
const ContactSection = lazy(() =>
  import('../sections/ContactSection').then((m) => ({ default: m.ContactSection })),
)

const SECTION_IDS = navItems.map((item) => item.id)

function SectionFallback({ id, label }: { id: string; label: string }) {
  return (
    <section
      id={id}
      aria-label={`Loading ${label}`}
      className="scroll-mt-20 border-t border-border-subtle py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="h-24 animate-pulse rounded-2xl border border-border-subtle bg-card/50" />
      </div>
    </section>
  )
}

export function PublicPortfolioPage() {
  const { theme, toggleTheme } = useTheme()
  const activeSection = useActiveSection(SECTION_IDS, 'home')
  const { data } = usePortfolioData()
  const certificates = data?.certificates ?? []

  return (
    <MotionConfig reducedMotion="user">
      <div className="portfolio-backdrop min-h-screen text-foreground">
        <a
          href="#home"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to content
        </a>

        <Navbar
          activeSection={activeSection}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main>
          <HomeSection />
          <HomePreviewSection />
          <AboutSection />
          <SkillsSection />
          <ExperienceSection />
          <ProjectsSection />

          <Suspense fallback={<SectionFallback id="github" label="GitHub integration" />}>
            <GitHubSection />
          </Suspense>

          <Suspense fallback={<SectionFallback id="research" label="Research section" />}>
            <ResearchSection />
          </Suspense>

          <Suspense fallback={<SectionFallback id="achievements" label="Achievements section" />}>
            <AchievementsSection />
          </Suspense>

          {certificates.length > 0 ? (
            <section
              id="certificates"
              className="scroll-mt-20 border-t border-border-subtle py-16 sm:py-20"
            >
              <div className="mx-auto max-w-6xl px-5 sm:px-8">
                <SectionHeading
                  eyebrow="Verified Credentials"
                  title="Certificates"
                  description="Published certifications managed through the portfolio CMS."
                />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {certificates.map((cert) => (
                    <Card key={cert.id} variant="interactive" className="flex flex-col p-5">
                      <BadgeCheck className="h-5 w-5 text-accent-secondary" aria-hidden="true" />
                      <h3 className="mt-3 font-display text-base font-semibold text-foreground">
                        {cert.title}
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        {cert.issuer}
                        {cert.issued_date ? ` · ${cert.issued_date}` : ''}
                      </p>
                      {(cert.file_url || cert.credential_url) ? (
                        <a
                          href={cert.file_url || cert.credential_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent-secondary hover:underline"
                        >
                          View Credential <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                    </Card>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          <Suspense fallback={<SectionFallback id="education" label="Education section" />}>
            <EducationSection />
          </Suspense>

          <Suspense fallback={<SectionFallback id="contact" label="Contact section" />}>
            <ContactSection />
          </Suspense>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  )
}
