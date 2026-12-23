import { ArrowUpRight, Mail, MapPin } from 'lucide-react'
import {
  Card,
  ContactForm,
  SectionHeading,
  SectionShell,
  SocialLinks,
} from '../components'
import { GITHUB_CONFIG } from '../config/github'
import { usePortfolioData } from '../contexts/PortfolioDataContext'
import { resolveProfile } from '../utils/portfolioMappers'

export function ContactSection() {
  const { data } = usePortfolioData()
  const profile = resolveProfile(data)
  const heading =
    data?.settings?.contact_heading || "Let's Build Something Intelligent Together."
  const description =
    data?.settings?.contact_intro ||
    "I'm always interested in connecting with developers, recruiters, researchers and people working on innovative technology."

  return (
    <SectionShell id="contact">
      <SectionHeading
        eyebrow="08 · Contact"
        title={heading}
        description={description}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Direct Channels & Social Links */}
        <Card
          variant="glass"
          className="flex flex-col justify-between gap-8 p-6 sm:p-8 lg:col-span-5"
        >
          <div className="space-y-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border-strong bg-accent-soft text-accent-secondary shadow-[0_0_24px_-6px_rgba(168,85,247,0.5)]">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-xl font-bold text-foreground">
                Direct Channels
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Reach out about AI/ML internships, research collaborations, data projects, or
                software engineering opportunities.
              </p>
            </div>

            <div className="space-y-3 border-t border-border-subtle pt-5 text-sm">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg-elevated/70 px-4 py-3">
                <div>
                  <p className="font-mono text-[10px] tracking-wider text-accent-secondary uppercase">
                    GitHub
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    @{GITHUB_CONFIG.username}
                  </p>
                </div>
                <a
                  href={GITHUB_CONFIG.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open GitHub profile"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-strong bg-accent-soft text-accent-secondary transition-colors hover:bg-accent/20"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-elevated/70 px-4 py-3">
                <p className="font-mono text-[10px] tracking-wider text-accent-secondary uppercase">
                  LinkedIn
                </p>
                {profile.linkedinUrl.trim() ? (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 text-sm font-medium text-foreground hover:text-accent-secondary"
                  >
                    View LinkedIn Profile
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <p className="mt-0.5 text-xs text-muted">
                    Placeholder — configure <code className="font-mono">linkedinUrl</code> in{' '}
                    <code className="font-mono">src/data/profile.ts</code>
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-elevated/70 px-4 py-3">
                <p className="font-mono text-[10px] tracking-wider text-accent-secondary uppercase">
                  Email
                </p>
                {profile.email.trim() ? (
                  <a
                    href={`mailto:${profile.email}`}
                    className="mt-0.5 block text-sm font-medium text-foreground hover:text-accent-secondary"
                  >
                    {profile.email}
                  </a>
                ) : (
                  <p className="mt-0.5 text-xs text-muted">
                    Placeholder — configure <code className="font-mono">email</code> in{' '}
                    <code className="font-mono">src/data/profile.ts</code>
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-border-subtle pt-5">
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <MapPin className="h-3.5 w-3.5 text-accent-secondary" aria-hidden="true" />
              {profile.institution} &middot; Class of {profile.graduationYear}
            </p>
            <SocialLinks showLabels includeEmail />
          </div>
        </Card>

        {/* Right: Validated EmailJS Contact Form */}
        <Card variant="default" className="p-6 sm:p-8 lg:col-span-7">
          <div className="mb-6">
            <h3 className="font-display text-xl font-bold text-foreground">
              Send a Message
            </h3>
            <p className="mt-1 text-sm text-muted">
              All fields marked with <span className="text-accent">*</span> are required.
            </p>
          </div>

          <ContactForm />
        </Card>
      </div>
    </SectionShell>
  )
}
