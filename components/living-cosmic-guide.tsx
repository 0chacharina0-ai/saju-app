'use client'

import { motion, useReducedMotion } from 'framer-motion'

export type LivingGuardianId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto'

export type GuideExpression = 'idle' | 'smile' | 'wink' | 'happy' | 'surprise' | 'think' | 'sleepy'

export function cosmicGuardianPng(id: string) {
  if (id === 'mercury') return '/cosmic-guardians/mercury_cutout.png'
  if (id === 'venus') return '/cosmic-guardians/venus_cutout.png'
  if (id === 'mars') return '/cosmic-guardians/mars_cutout.png'
  return '/cosmic-guardians/earth_cutout.png'
}

const IDLE: Record<string, { x: number[]; y: number[]; rotate: number[]; scale: number[]; duration: number }> = {
  mercury: { x: [0, 6, -4, 3, 0], y: [0, -9, -4, -11, 0], rotate: [0, 2.4, -1.8, 1.6, 0], scale: [1, 1.018, 1.008, 1.02, 1], duration: 12.5 },
  venus: { x: [0, -5, 4, -3, 0], y: [0, -8, -3, -10, 0], rotate: [0, -2.2, 1.6, -1.4, 0], scale: [1, 1.015, 1.006, 1.018, 1], duration: 13.4 },
  earth: { x: [0, 5, -3, 4, 0], y: [0, -8, -3, -10, 0], rotate: [0, 2, -1.5, 1.8, 0], scale: [1, 1.016, 1.007, 1.02, 1], duration: 13 },
  mars: { x: [0, 8, 2, 10, 0], y: [0, -7, -2, -9, 0], rotate: [0, 2.8, -1.2, 2.2, 0], scale: [1, 1.022, 1.01, 1.028, 1], duration: 11.6 },
  jupiter: { x: [0, 4, -5, 3, 0], y: [0, -10, -5, -12, 0], rotate: [0, -1.8, 1.4, -1.2, 0], scale: [1, 1.02, 1.01, 1.024, 1], duration: 14.2 },
  saturn: { x: [0, -3, 4, -2, 0], y: [0, -7, -3, -9, 0], rotate: [0, 3.2, -2.4, 2.6, 0], scale: [1, 1.012, 1.004, 1.016, 1], duration: 15 },
  uranus: { x: [0, 7, -6, 4, 0], y: [0, -9, -4, -8, 0], rotate: [0, -3, 2.2, -1.6, 0], scale: [1, 1.018, 1.008, 1.02, 1], duration: 12.2 },
  neptune: { x: [0, -4, 3, -5, 0], y: [0, -11, -6, -12, 0], rotate: [0, 1.6, -1.2, 1.4, 0], scale: [1, 1.014, 1.006, 1.018, 1], duration: 14.8 },
  pluto: { x: [0, 3, -4, 2, 0], y: [0, -8, -4, -10, 0], rotate: [0, -2.6, 1.8, -2, 0], scale: [1, 1.012, 1.005, 1.016, 1], duration: 13.8 },
}

const DRIFT: Record<string, { x: number[]; y: number[]; rotate: number[]; duration: number; delay: number }> = {
  mercury: { x: [0, 16, 10, 0], y: [0, -6, 4, 0], rotate: [0, 5, -3, 0], duration: 8.4, delay: 6.2 },
  venus: { x: [0, -14, -8, 0], y: [0, -5, 3, 0], rotate: [0, -6, 3, 0], duration: 9, delay: 7 },
  earth: { x: [0, 12, 7, 0], y: [0, -7, 3, 0], rotate: [0, 4.5, -2.5, 0], duration: 8.8, delay: 6.8 },
  mars: { x: [0, 18, 12, 0], y: [0, -4, 5, 0], rotate: [0, 6, -2, 0], duration: 7.6, delay: 5.8 },
  jupiter: { x: [0, -12, -6, 0], y: [0, -8, 2, 0], rotate: [0, -4, 3, 0], duration: 9.4, delay: 7.4 },
  saturn: { x: [0, 8, -6, 0], y: [0, -5, 4, 0], rotate: [0, 7, -4, 0], duration: 10, delay: 8 },
  uranus: { x: [0, 15, -10, 0], y: [0, -6, 5, 0], rotate: [0, -7, 4, 0], duration: 8, delay: 6.4 },
  neptune: { x: [0, -10, 6, 0], y: [0, -9, 2, 0], rotate: [0, 3.5, -2, 0], duration: 9.6, delay: 7.6 },
  pluto: { x: [0, 9, -8, 0], y: [0, -5, 4, 0], rotate: [0, -5, 3, 0], duration: 9.2, delay: 7.2 },
}

export function LivingGuideSprite({
  id,
  expression = 'idle',
  className,
  enter = false,
  label,
}: {
  id: LivingGuardianId | string
  expression?: GuideExpression
  className: string
  enter?: boolean
  label?: string
}) {
  const prefersReducedMotion = useReducedMotion()
  const idle = IDLE[id] ?? IDLE.earth
  const drift = DRIFT[id] ?? DRIFT.earth

  const still = Boolean(prefersReducedMotion)

  return (
    <motion.div
      className="relative isolate w-fit max-w-full overflow-visible"
      data-guide-expression={expression}
      initial={enter && !still ? { opacity: 0, y: 18 } : false}
      animate={enter && !still ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        animate={
          still
            ? undefined
            : {
                x: idle.x,
                y: idle.y,
                rotate: idle.rotate,
                scale: idle.scale,
              }
        }
        transition={
          still
            ? undefined
            : { duration: idle.duration, repeat: Infinity, ease: 'easeInOut' }
        }
        style={{ willChange: still ? undefined : 'transform' }}
      >
        <motion.div
          animate={
            still
              ? undefined
              : {
                  x: drift.x,
                  y: drift.y,
                  rotate: drift.rotate,
                }
          }
          transition={
            still
              ? undefined
              : {
                  duration: drift.duration,
                  repeat: Infinity,
                  repeatDelay: drift.delay,
                  ease: [0.45, 0.05, 0.22, 1],
                }
          }
        >
          <div className="relative">
            <img
              src={cosmicGuardianPng(id)}
              alt={label ?? ''}
              aria-hidden={!label}
              className={`pointer-events-none relative block h-auto max-w-full select-none object-contain object-center ${className}`}
              style={{ filter: 'drop-shadow(0 12px 22px rgba(5, 8, 24, 0.38))' }}
            />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
