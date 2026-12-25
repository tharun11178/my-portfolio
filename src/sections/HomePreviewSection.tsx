import {
  ArrowRight,
  Code2,
  Download,
  Mail,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { motion } from 'motion/react'
import { ButtonLink, Card, SectionHeading, SocialLinks } from '../components'
import { usePortfolioData } from '../contexts/PortfolioDataContext'
import { techPreviewItems } from '../data'
import { resolveProfile } from '../utils/portfolioMappers'

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function HomePreviewSection() {
  const { data } = usePortfolioData()
  const profile = resolveProfile(data)
  return (
    <div id="home-previews" className="border-t border-border-subtle">
      {/* A. About Preview */}
      <section className="py-18 sm:py-22">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              className="lg:col-span-7"
            >
              <SectionHeading
                eyebrow="Overview · About Preview"
                title="Engineering Intelligence With Purpose"
                description={profile.heroIntro}
                className="mb-6"
              />
              <ButtonLink href="#about" variant="outline" size="md">
                Explore About Section
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="lg:col-span-5"
            >
              <Card variant="glass" className="p-6">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary">
                    <UserRound className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-mono text-xs tracking-wider text-accent-secondary uppercase">
                      Core Interests
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {profile.degree} &middot; {profile.graduationYear}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.focusAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded-lg border border-border-subtle bg-bg-elevated/80 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* B. Technology Preview */}
      <section className="border-t border-border-subtle py-18 sm:py-22">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Overview · Technology Preview"
              title="Core Tools & Ecosystem"
              description="Selected technologies and domains represented across AI/ML, Data Science, Analytics, Generative AI, and web engineering."
              className="mb-0"
            />
            <ButtonLink href="#skills" variant="secondary" size="sm" className="self-start sm:self-auto">
              View Skills Section
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {techPreviewItems.map((tech, idx) => (
              <motion.div
                key={tech.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.035, 0.32), ease: EASE_OUT_EXPO }}
              >
                <div className="group flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-card px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:bg-card-hover">
                  <div className="flex items-center gap-2.5">
                    <Code2
                      className="h-4 w-4 shrink-0 text-accent-secondary transition-transform duration-200 group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-medium text-foreground">{tech.name}</span>
                  </div>
                  <span className="hidden font-mono text-[10px] tracking-wider text-muted uppercase sm:inline">
                    {tech.group}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* C. Contact Preview */}
      <section className="border-t border-border-subtle py-18 sm:py-22">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          >
            <Card
              variant="glass"
              className="relative overflow-hidden px-6 py-10 sm:px-10 sm:py-12"
            >
              {/* Decorative radial gradient */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-accent/20 blur-3xl"
              />

              <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <p className="mb-3 inline-flex items-center gap-2 font-mono text-xs font-medium tracking-widest text-accent-secondary uppercase">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Overview &middot; Contact Preview
                  </p>
                  <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    Interested in collaborating on AI, Data, or Software projects?
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                    Connect with {profile.name} to discuss opportunities, research collaborations,
                    internships, or technical ideas.
                  </p>
                </div>

                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap gap-3">
                    <ButtonLink href="#contact" variant="primary" size="md">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Get In Touch
                    </ButtonLink>
                    <ButtonLink
                      href={profile.resumePath}
                      download="Tharun_Resume.pdf"
                      variant="secondary"
                      size="md"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Resume
                    </ButtonLink>
                  </div>
                  <SocialLinks />
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
