import { ArrowDown, ArrowRight, Download, GraduationCap } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import {
  AnimatedBackdrop,
  ButtonLink,
  ProfilePhotoFrame,
  SocialLinks,
} from '../components'
import { usePortfolioData } from '../contexts/PortfolioDataContext'
import { resolveProfile } from '../utils/portfolioMappers'

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function HomeSection() {
  const { data } = usePortfolioData()
  const profile = resolveProfile(data)
  const [roleIndex, setRoleIndex] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % profile.roles.length)
    }, 3200)
    return () => window.clearInterval(id)
  }, [profile.roles.length])

  const currentRole = profile.roles[roleIndex] ?? profile.roles[0]

  return (
    <section
      id="home"
      className="relative flex min-h-screen scroll-mt-20 flex-col justify-center overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20"
    >
      <AnimatedBackdrop />

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Identity & CTAs */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-border-strong bg-accent-soft px-4 py-1.5 font-mono text-xs font-medium tracking-[0.16em] text-accent-secondary uppercase"
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              {profile.greeting}
            </motion.div>

            {/* Heading reveal */}
            <div className="overflow-hidden">
              <motion.h1
                initial={{ opacity: 0, y: 36 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08, ease: EASE_OUT_EXPO }}
                className="text-4xl leading-[1.08] font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl"
              >
                {profile.heroHeading === 'Building Intelligent Solutions Through Technology.' ? (
                  <>
                    Building{' '}
                    <span className="text-gradient">Intelligent Solutions</span>{' '}
                    Through Technology.
                  </>
                ) : (
                  profile.heroHeading
                )}
              </motion.h1>
            </div>

            {/* Full professional headline */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: EASE_OUT_EXPO }}
              className="mt-5 font-display text-base font-medium text-foreground/90 sm:text-lg"
            >
              {profile.headline}
            </motion.p>

            {/* Subtle rotating role indicator */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: EASE_OUT_EXPO }}
              className="mt-3 flex h-7 items-center gap-2 text-xs text-muted sm:text-sm"
            >
              <span className="font-mono text-accent-secondary">Focus &gt;</span>
              <div className="relative h-6 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={currentRole}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                    className="inline-block font-mono font-medium text-foreground"
                  >
                    {currentRole}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Supporting introduction */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: EASE_OUT_EXPO }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-[17px]"
            >
              {profile.heroIntro}
            </motion.p>

            {/* Education pill */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.36, ease: EASE_OUT_EXPO }}
              className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-xl border border-border-subtle bg-card/70 px-3.5 py-2 text-xs text-muted backdrop-blur-sm sm:text-sm"
            >
              <GraduationCap className="h-4 w-4 shrink-0 text-accent-secondary" aria-hidden="true" />
              <span className="font-medium text-foreground">{profile.degree}</span>
              <span aria-hidden="true" className="text-border-strong">
                &middot;
              </span>
              <span>{profile.institution}</span>
              <span aria-hidden="true" className="text-border-strong">
                &middot;
              </span>
              <span className="font-mono text-accent-secondary">
                Graduating {profile.graduationYear}
              </span>
            </motion.div>

            {/* Primary CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.42, ease: EASE_OUT_EXPO }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <ButtonLink href="#projects" variant="primary" size="lg">
                  Explore My Projects
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <ButtonLink
                  href={profile.resumePath}
                  download="Tharun_Resume.pdf"
                  variant="secondary"
                  size="lg"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Resume
                </ButtonLink>
              </motion.div>
            </motion.div>

            {/* Social Links */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.48, ease: EASE_OUT_EXPO }}
              className="mt-7 flex flex-wrap items-center gap-4"
            >
              <SocialLinks showLabels />
              {!profile.githubUrl && !profile.githubUsername && !profile.linkedinUrl ? (
                <span className="font-mono text-[11px] text-muted">
                  Add profile URLs in <code className="text-foreground/80">src/data/profile.ts</code>
                </span>
              ) : null}
            </motion.div>
          </div>

          {/* Right column: Profile Photo Placeholder */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5"
          >
            <ProfilePhotoFrame
              src={profile.avatarPath}
              name={profile.name}
              subtitle={`AI & ML · ${profile.graduationYear}`}
            />
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="mt-14 hidden justify-center lg:flex"
        >
          <a
            href="#home-previews"
            aria-label="Scroll to homepage overview"
            className="group inline-flex flex-col items-center gap-1.5 text-xs font-mono tracking-widest text-muted uppercase transition-colors hover:text-foreground"
          >
            <span>Scroll</span>
            <motion.span
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
            >
              <ArrowDown className="h-4 w-4 text-accent-secondary" aria-hidden="true" />
            </motion.span>
          </a>
        </motion.div>
      </div>
    </section>
  )
}
