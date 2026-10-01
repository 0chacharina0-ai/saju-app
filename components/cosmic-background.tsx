'use client'

import { useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { StarField } from './star-field'

const COSMIC_SERVICE_PATHS = new Set([
  '/free-tarot',
  '/daily-fortune',
  '/checkout',
  '/newyear-2027',
  '/compatibility',
  '/subscription',
])

function isCosmicServicePath(pathname: string) {
  if (COSMIC_SERVICE_PATHS.has(pathname)) return true
  return pathname.startsWith('/theme/')
}

/**
 * CosmicBackground — shared animated deep-space backdrop.
 * Reuses the homepage StarField (twinkling stars + drifting particles)
 * plus the existing cyan/violet nebula glows. No new images.
 */
export function CosmicBackground() {
  return (
    <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#030307]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#05060d] via-[#030307] to-[#06080f]" />

      <motion.div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 45% at 22% 18%, rgba(45,212,191,0.10) 0%, transparent 70%)',
        }}
        animate={{ opacity: [0.5, 0.8, 0.5], scale: [1, 1.06, 1] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 50% 40% at 78% 82%, rgba(139,92,246,0.08) 0%, transparent 70%)',
        }}
        animate={{ opacity: [0.4, 0.7, 0.4], scale: [1.04, 1, 1.04] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 40% 30% at 50% 50%, rgba(56,189,248,0.04) 0%, transparent 80%)',
        }}
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />

      <StarField />

      <div className="absolute inset-0 bg-gradient-to-b from-[#030307]/40 via-transparent to-[#030307]/75" />
    </div>
  )
}

/** 사이드바 11개 상세 페이지만 공통 우주 배경을 한 번 깔아 준다. */
export function CosmicServiceBackdrop() {
  const pathname = usePathname()
  const active = isCosmicServicePath(pathname)

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('unciel-cosmic-page', active)
    return () => {
      document.documentElement.classList.remove('unciel-cosmic-page')
    }
  }, [active])

  if (!active) return null
  return (
    <div className="no-print">
      <CosmicBackground />
    </div>
  )
}
