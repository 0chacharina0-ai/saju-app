'use client'

import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { CosmicGuardian, type CosmicGuardianId } from '@/components/cosmic-guardian'
import { COSMIC_GUARDIANS, type CosmicGuardian as NamedGuardian } from '@/components/nine-cosmic-guardians'
import {
  LivingGuideSprite,
  type GuideExpression,
  type LivingGuardianId,
} from '@/components/living-cosmic-guide'

export type ReportGuideId = CosmicGuardianId

const SIZE: Record<'start' | 'insight' | 'scene' | 'next', string> = {
  start: 'w-[7.5rem] sm:w-[9.5rem]',
  insight: 'w-[6.5rem] sm:w-[8rem]',
  scene: 'w-[5.75rem] sm:w-[6.75rem]',
  next: 'w-[6.25rem] sm:w-[7.75rem]',
}

const CHAPTER_FACE: Record<string, GuideExpression> = {
  mercury: 'idle',
  venus: 'smile',
  earth: 'idle',
  mars: 'idle',
  jupiter: 'happy',
  saturn: 'think',
  uranus: 'wink',
  neptune: 'sleepy',
  pluto: 'idle',
}

export function getCosmicGuardian(id: string): NamedGuardian {
  const found = COSMIC_GUARDIANS.find((g) => g.id === id)
  if (!found) return COSMIC_GUARDIANS.find((g) => g.id === 'earth')!
  return found
}

function GuideArt({
  guardian,
  size,
  expression,
}: {
  guardian: NamedGuardian
  size: keyof typeof SIZE
  expression?: GuideExpression
}) {
  return (
    <div className="relative isolate w-fit max-w-full shrink-0 overflow-visible py-2">
      <LivingGuideSprite
        id={guardian.id}
        expression={expression ?? CHAPTER_FACE[guardian.id] ?? 'idle'}
        className={`${SIZE[size]} origin-bottom scale-[1.75]`}
      />
    </div>
  )
}

function GuideBlock({
  children,
  art,
  className = '',
}: {
  children: ReactNode
  art: ReactNode
  className?: string
}) {
  return (
    <div
      className={`no-print flex w-full min-w-0 flex-col items-start gap-4 text-left md:flex-row md:items-start md:justify-between md:gap-8 ${className}`}
    >
      <div className="min-w-0 w-full flex-1 text-left">{children}</div>
      <div className="mx-auto w-fit shrink-0 md:mx-0">{art}</div>
    </div>
  )
}

export function ChapterGuideIntro({
  guardianId,
  line,
}: {
  guardianId: ReportGuideId
  line: string
  expression?: GuideExpression
}) {
  return (
    <div className="no-print mb-8 flex w-full min-w-0 flex-col items-start gap-3 sm:flex-row sm:items-end sm:gap-4">
      <p className="cosmic-prose w-full max-w-xl rounded-2xl border border-white/15 bg-[#10162c]/92 px-4 py-3 text-left text-sm leading-relaxed text-foreground/90 shadow-[0_10px_24px_-16px_rgba(0,0,0,0.7)] sm:text-base">
        {line}
      </p>
      <CosmicGuardian id={guardianId} role="precision" size="xl" mobileSize="lg" />
    </div>
  )
}

export function ChapterGuideMoment({
  guardianId,
  line,
  size = 'insight',
  expression,
}: {
  guardianId: ReportGuideId
  line: string
  size?: 'insight' | 'scene'
  align?: 'start' | 'end'
  expression?: GuideExpression
}) {
  const guardian = getCosmicGuardian(guardianId)

  return (
    <GuideBlock className="my-10" art={<GuideArt guardian={guardian} size={size} expression={expression} />}>
      <p className="cosmic-prose max-w-xl break-keep text-left text-sm leading-relaxed text-foreground/80 sm:text-base">
        {line}
      </p>
    </GuideBlock>
  )
}

export function ChapterGuideNext({
  currentId,
  closing,
  label,
  onClick,
  showArt = false,
  expression,
}: {
  currentId: ReportGuideId
  nextId?: ReportGuideId
  closing: string
  label: string
  onClick: () => void
  showArt?: boolean
  expression?: GuideExpression
}) {
  const current = getCosmicGuardian(currentId)

  const copy = (
    <>
      <p className="cosmic-prose break-keep text-left text-sm leading-relaxed text-foreground/85 sm:text-base">
        {closing}
      </p>
      <div className="mt-5 flex justify-start">
        <button
          type="button"
          onClick={onClick}
          className="inline-flex min-h-12 w-full max-w-md items-center justify-center gap-2 rounded-full border border-primary/50 bg-primary/12 px-5 py-3 text-left text-base font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/20 sm:w-auto"
        >
          <span className="break-keep">{label}</span>
          <ArrowRight className="size-4 shrink-0 text-primary" />
        </button>
      </div>
    </>
  )

  if (!showArt) {
    return <div className="no-print mt-10 w-full min-w-0 text-left">{copy}</div>
  }

  return (
    <div className="no-print mt-10 w-full min-w-0">
      <GuideBlock art={<GuideArt guardian={current} size="next" expression={expression ?? 'idle'} />}>
        {copy}
      </GuideBlock>
    </div>
  )
}

export function ChapterGuideFinale() {
  const earth = getCosmicGuardian('earth')

  return (
    <GuideBlock className="mt-10" art={<GuideArt guardian={earth} size="insight" expression="smile" />}>
      <p className="cosmic-prose max-w-xl break-keep text-left text-sm leading-relaxed text-muted-foreground">
        여기까지가 당신의 우주를 따라 읽은 기록입니다. 필요할 때 다시 펼쳐 보세요.
      </p>
    </GuideBlock>
  )
}
