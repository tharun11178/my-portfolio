import { motion } from 'motion/react'

/**
 * Lightweight, non-interactive floating ambient shapes for the hero backdrop.
 * Automatically calmed when the user prefers reduced motion via MotionConfig.
 */
export function AnimatedBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Primary violet orb */}
      <motion.div
        animate={{
          x: [0, 28, -12, 0],
          y: [0, -24, 18, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{
          duration: 18,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut',
        }}
        className="absolute -top-24 left-1/4 h-[380px] w-[380px] rounded-full bg-accent/18 blur-[110px]"
      />

      {/* Secondary lavender orb */}
      <motion.div
        animate={{
          x: [0, -26, 14, 0],
          y: [0, 22, -16, 0],
          scale: [1, 0.94, 1.06, 1],
        }}
        transition={{
          duration: 22,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut',
        }}
        className="absolute right-[4%] bottom-[8%] h-[320px] w-[320px] rounded-full bg-accent-secondary/14 blur-[110px]"
      />

      {/* Subtle architectural orbital ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{
          duration: 70,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'linear',
        }}
        className="absolute top-[16%] right-[-120px] hidden h-[520px] w-[520px] rounded-full border border-accent/10 lg:block"
      >
        <span className="absolute top-1/2 -left-1 h-2 w-2 rounded-full bg-accent/50 shadow-[0_0_12px_rgba(168,85,247,0.8)]" />
      </motion.div>

      {/* Soft top edge highlight line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/35 to-transparent" />
    </div>
  )
}
