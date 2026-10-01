'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { CosmicGuardian, type CosmicGuardianId } from '@/components/cosmic-guardian'
import { type GuideExpression, type LivingGuardianId } from '@/components/living-cosmic-guide'

const STAGES: { expression: GuideExpression; lines: string[] }[] = [
  {
    expression: 'idle',
    lines: ['잠시만 기다려 주세요.', '지금 당신의 사주를 살펴보고 있어요.'],
  },
  {
    expression: 'think',
    lines: ['사주의 흐름을 하나씩 정리하고 있어요.'],
  },
  {
    expression: 'smile',
    lines: ['성향과 재물 그리고 인연까지 차근차근 읽고 있어요.'],
  },
  {
    expression: 'surprise',
    lines: ['거의 다 됐어요.'],
  },
  {
    expression: 'happy',
    lines: ['이야기를 다 모았어요.', '이제 당신의 기록을 확인해 보세요.'],
  },
]

export function LoadingScreen({
  guardianId = 'mercury',
}: {
  guardianId?: LivingGuardianId
}) {
  const [stageIdx, setStageIdx] = useState(0)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const interval = window.setInterval(() => {
      setStageIdx((prev) => Math.min(prev + 1, STAGES.length - 1))
    }, 1500)
    return () => window.clearInterval(interval)
  }, [])

  const stage = STAGES[stageIdx]
  const guideId: CosmicGuardianId = guardianId === 'mercury' ? 'mercury' : 'earth'

  return (
    <section
      id="loading-screen"
      className="relative mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center overflow-visible px-6 py-16 text-center"
    >
      <CosmicGuardian
        id={guideId}
        role="precision"
        size="stage"
        mobileSize="guide"
        greet
        spriteClassName="origin-center scale-[1.85]"
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={stageIdx}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.45 }}
          className="cosmic-reading-block mt-8 w-full"
        >
          {stage.lines.map((line) => (
            <p key={line} className="cosmic-prose break-keep text-base leading-relaxed text-foreground/88 sm:text-lg">
              {line}
            </p>
          ))}
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
