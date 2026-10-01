'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

export type CosmicGuardianId = 'mercury' | 'venus' | 'earth' | 'mars'
export type CosmicGuardianRole = 'daily' | 'love-subscription' | 'precision' | 'intro'
export type CosmicGuardianMotion = 'idle' | 'still'
export type CosmicGuardianSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero' | 'guide' | 'stage' | 'inset' | 'preview'
export type CosmicGuardianBubbleSide = 'top' | 'bottom' | 'end' | 'start'
export type CosmicGuardianBubbleLayout = 'overlay' | 'stack'

/** Stage 1 sprites. Original mercury.png / venus.png / earth.png are left unused on purpose. */
export const COSMIC_GUARDIAN_CUTOUT: Record<CosmicGuardianId, string> = {
  mercury: '/cosmic-guardians/mercury_cutout.png',
  venus: '/cosmic-guardians/venus_cutout.png',
  earth: '/cosmic-guardians/earth_cutout.png',
  mars: '/cosmic-guardians/mars_cutout.png',
}

const ROLE_LABEL: Record<CosmicGuardianRole, string> = {
  daily: '오늘의 운세 안내',
  'love-subscription': '연애와 구독 안내',
  precision: '정밀 사주 안내',
  intro: '구독 안내',
}

const MOBILE_FRAME: Record<CosmicGuardianSize, string> = {
  xs: 'w-[3.5rem]',
  sm: 'w-[4.25rem]',
  md: 'w-[5.25rem]',
  lg: 'w-[7.5rem]',
  xl: 'w-[11rem]',
  hero: 'w-[10.5rem]',
  guide: 'w-[13.5rem]',
  stage: 'w-[16rem]',
  inset: 'w-[6.75rem]',
  preview: 'w-[16.5rem]',
}

const DESKTOP_FRAME: Record<CosmicGuardianSize, string> = {
  xs: 'sm:w-[4.25rem]',
  sm: 'sm:w-[5.25rem]',
  md: 'sm:w-[6.5rem]',
  lg: 'sm:w-[10rem]',
  xl: 'sm:w-[14.5rem]',
  hero: 'sm:w-[16.5rem]',
  guide: 'sm:w-[20rem]',
  stage: 'sm:w-[24rem]',
  inset: 'sm:w-[10.5rem]',
  preview: 'sm:w-[26rem]',
}

const IDLE = {
  mercury: {
    x: [0, 2.4, -1.6, 1.8, 0],
    y: [0, -5, -2.2, -6, 0],
    rotate: [0, 1.1, -0.7, 0.8, 0],
    duration: 11.5,
  },
  venus: {
    x: [0, -2.2, 1.8, -1.4, 0],
    y: [0, -4.6, -1.8, -5.4, 0],
    rotate: [0, -0.9, 0.7, -0.6, 0],
    duration: 12.4,
  },
  earth: {
    x: [0, 1.8, -1.4, 1.6, 0],
    y: [0, -4.2, -1.6, -5, 0],
    rotate: [0, 0.8, -0.5, 0.6, 0],
    duration: 13.2,
  },
  mars: {
    x: [0, 2.6, -1.2, 2, 0],
    y: [0, -5.2, -2, -6.2, 0],
    rotate: [0, 1.3, -0.7, 1, 0],
    duration: 11.8,
  },
}

const LOOK = {
  mercury: { x: [0, 1.2, -0.6, 0], rotate: [0, 1.4, -0.8, 0], duration: 7.8, delay: 5.4 },
  venus: { x: [0, -1, 0.8, 0], rotate: [0, -1.2, 0.7, 0], duration: 8.2, delay: 6 },
  earth: { x: [0, 0.9, -0.5, 0], rotate: [0, 1, -0.6, 0], duration: 8.6, delay: 6.4 },
  mars: { x: [0, 1.4, -0.7, 0], rotate: [0, 1.6, -0.9, 0], duration: 7.6, delay: 5.2 },
}

const SPEAK_BOB = { y: [0, -2.4, 0, -1.6, 0], duration: 1.7 }
const GREET = { rotate: [0, 3.2, -1.4, 2.4, 0], duration: 2.6, delay: 8.5 }

export function CosmicGuardian({
  id,
  role,
  bubble,
  animation = 'idle',
  size = 'md',
  mobileSize,
  className = '',
  bubbleSide = 'top',
  bubbleLayout = 'overlay',
  bubbleAlways = false,
  greet = false,
  fillHeight = false,
  spriteClassName = '',
  bubbleIntervalMs = 11000,
  bubbleVisibleMs = 4200,
  label,
}: {
  id: CosmicGuardianId
  role: CosmicGuardianRole
  bubble?: string
  animation?: CosmicGuardianMotion
  size?: CosmicGuardianSize
  mobileSize?: CosmicGuardianSize
  className?: string
  bubbleSide?: CosmicGuardianBubbleSide
  bubbleLayout?: CosmicGuardianBubbleLayout
  bubbleAlways?: boolean
  greet?: boolean
  fillHeight?: boolean
  spriteClassName?: string
  bubbleIntervalMs?: number
  bubbleVisibleMs?: number
  label?: string
}) {
  const prefersReducedMotion = useReducedMotion()
  const still = Boolean(prefersReducedMotion) || animation === 'still'
  const idle = IDLE[id]
  const look = LOOK[id]
  const alt = label ?? ROLE_LABEL[role]
  const compact = mobileSize ?? size
  const frameClass = fillHeight
    ? 'h-full w-auto max-h-full max-w-full'
    : `${MOBILE_FRAME[compact]} ${DESKTOP_FRAME[size]}`
  const stacked = bubbleLayout === 'stack'
  const stackedRow = stacked && (bubbleSide === 'end' || bubbleSide === 'start')
  const [speaking, setSpeaking] = useState(Boolean(bubble && (still || bubbleAlways)))

  useEffect(() => {
    if (!bubble || still || bubbleAlways) {
      setSpeaking(Boolean(bubble && (still || bubbleAlways)))
      return undefined
    }

    let visibleId = 0
    let hiddenId = 0
    let cancelled = false

    const cycle = () => {
      setSpeaking(true)
      visibleId = window.setTimeout(() => {
        if (cancelled) return
        setSpeaking(false)
        hiddenId = window.setTimeout(() => {
          if (cancelled) return
          cycle()
        }, bubbleIntervalMs)
      }, bubbleVisibleMs)
    }

    const startId = window.setTimeout(cycle, 900)
    return () => {
      cancelled = true
      window.clearTimeout(startId)
      window.clearTimeout(visibleId)
      window.clearTimeout(hiddenId)
    }
  }, [bubble, still, bubbleAlways, bubbleIntervalMs, bubbleVisibleMs])

  const bubblePos =
    bubbleSide === 'bottom'
      ? 'left-1/2 top-[calc(100%+0.5rem)] -translate-x-1/2'
      : bubbleSide === 'end'
        ? 'left-[calc(100%+0.5rem)] top-6 sm:top-8'
        : bubbleSide === 'start'
          ? 'right-[calc(100%+0.5rem)] top-6 sm:top-8'
          : 'bottom-[calc(100%+0.5rem)] left-1/2 -translate-x-1/2'

  const bubbleEl = bubble ? (
    <motion.p
      className={`cosmic-prose w-max max-w-[13.5rem] rounded-2xl border border-white/15 bg-[#10162c]/92 px-3 py-2 text-center text-xs leading-relaxed text-foreground/90 shadow-[0_10px_24px_-16px_rgba(0,0,0,0.7)] sm:max-w-[15rem] sm:text-sm ${
        stacked ? 'relative z-10' : `absolute z-20 ${bubblePos}`
      }`}
      initial={false}
      animate={
        still || bubbleAlways
          ? { opacity: 1 }
          : { opacity: speaking ? 1 : 0, y: speaking ? 0 : 4 }
      }
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden={!still && !bubbleAlways && !speaking}
    >
      {bubble}
    </motion.p>
  ) : null

  return (
    <div
      className={`pointer-events-none relative z-0 flex max-w-full gap-3 ${
        fillHeight
          ? 'h-full w-full flex-col items-end justify-center'
          : stackedRow
            ? 'w-fit flex-row flex-wrap items-center justify-center'
            : 'w-fit flex-col items-center'
      } ${className}`}
      data-cosmic-guardian={id}
      data-cosmic-guardian-role={role}
    >
      {stacked && (bubbleSide === 'top' || bubbleSide === 'start') ? bubbleEl : null}

      <motion.div
        className={`relative isolate ${fillHeight ? 'flex h-full w-full items-end justify-center' : ''}`}
        animate={
          still
            ? undefined
            : {
                x: idle.x,
                y: idle.y,
                rotate: idle.rotate,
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
          className={fillHeight ? 'h-full' : undefined}
          animate={
            still
              ? undefined
              : {
                  x: look.x,
                  rotate: look.rotate,
                }
          }
          transition={
            still
              ? undefined
              : {
                  duration: look.duration,
                  repeat: Infinity,
                  repeatDelay: look.delay,
                  ease: 'easeInOut',
                }
          }
        >
          <motion.div
            className={`${fillHeight ? 'h-full' : ''} relative`}
            data-cg-body=""
            animate={
              still
                ? undefined
                : speaking && !bubbleAlways
                  ? { y: SPEAK_BOB.y }
                  : greet
                    ? { rotate: GREET.rotate }
                    : undefined
            }
            transition={
              still
                ? undefined
                : speaking && !bubbleAlways
                  ? { duration: SPEAK_BOB.duration, ease: 'easeInOut' }
                  : greet
                    ? {
                        duration: GREET.duration,
                        repeat: Infinity,
                        repeatDelay: GREET.delay,
                        ease: 'easeInOut',
                      }
                    : undefined
            }
          >
            <img
              src={COSMIC_GUARDIAN_CUTOUT[id]}
              alt={alt}
              data-cg-sprite=""
              className={`${frameClass} ${fillHeight ? 'object-contain object-bottom' : 'h-auto max-w-full object-contain'} select-none ${spriteClassName}`.trim()}
            />
            <span data-cg-face="" hidden />
            <span data-cg-arm="" hidden />
          </motion.div>
        </motion.div>
      </motion.div>

      {stacked && (bubbleSide === 'bottom' || bubbleSide === 'end') ? bubbleEl : null}
      {!stacked ? bubbleEl : null}
    </div>
  )
}
