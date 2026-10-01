'use client'

import { motion, useReducedMotion } from 'framer-motion'

const IDLE = {
  y: [0, -6, 0],
  duration: 5.5,
}

export function SubscriptionOrbit({
  src,
  alt,
  className = '',
}: {
  src: string
  alt: string
  className?: string
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.span
      aria-hidden
      className={`pointer-events-none block overflow-hidden rounded-full border border-white/10 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.65)] ${className}`}
      animate={prefersReducedMotion ? undefined : { y: IDLE.y }}
      transition={
        prefersReducedMotion
          ? undefined
          : { duration: IDLE.duration, repeat: Infinity, ease: 'easeInOut' }
      }
    >
      <img
        src={src}
        alt=""
        className="h-full w-full object-cover object-[50%_42%]"
      />
      <span className="sr-only">{alt}</span>
    </motion.span>
  )
}
