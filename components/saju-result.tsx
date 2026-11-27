'use client'

import { useState, useMemo, useEffect } from 'react'
import { Sparkles, Compass, Anchor, Save as Waves, BookOpen, Circle as HelpCircle, Heart, Users, Calendar, CircleCheck as CheckCircle2, Bell, PenLine, Link2, Hop as Home, Brain } from 'lucide-react'
import type { SajuFormValues } from '@/components/saju-form'
import type { AdditionalAnswers } from '@/components/additional-questions'
import { ELEMENTS, formatClockTime, isZiHourBoundary, shiChenLabel, ZI_HOUR_BOUNDARY_NOTICE, type ElementKey, type SajuResult } from '@/lib/saju'
import { generateDeepReport, generateQASection, generateIntegratedSolution, fourPillarsReading, stemYangEumLabel, buildChapterGuides, type ReportSection, type IntegratedSolution } from '@/lib/report-generator'
import { godPlain, palaceScene } from '@/lib/report-life-depth'
import { cleanText, displayDiShi, displayGanZhi, displayHideGan, displayKongWang, displayNaYin, displaySajuProse, displayShiShen, toMeaningParagraphs, withEuroRo } from '@/lib/text-utils'
import { ResultSaveActions } from '@/components/result-save-actions'
import { printDocument } from '@/lib/print-document'
import { ChapterGuideIntro, ChapterGuideNext } from '@/components/report-cosmic-guide'
import { CosmicGuardian } from '@/components/cosmic-guardian'
import { ELEMENT_PARTNER, spouseElementKey, spousePortraitSrc } from '@/lib/theme-love-pages'

const ELEMENT_STYLES: Record<ElementKey, { text: string; bg: string; border: string; bar: string; glow: string; hex: string }> = {
  wood: { text: 'text-wood', bg: 'bg-wood/10', border: 'border-wood/40', bar: 'bg-wood', glow: 'shadow-[0_0_20px_-4px_var(--wood)]', hex: '#4ade80' },
  fire: { text: 'text-fire', bg: 'bg-fire/10', border: 'border-fire/40', bar: 'bg-fire', glow: 'shadow-[0_0_20px_-4px_var(--fire)]', hex: '#fb7185' },
  earth: { text: 'text-earth', bg: 'bg-earth/10', border: 'border-earth/40', bar: 'bg-earth', glow: 'shadow-[0_0_20px_-4px_var(--earth)]', hex: '#fbbf24' },
  metal: { text: 'text-metal', bg: 'bg-metal/10', border: 'border-metal/40', bar: 'bg-metal', glow: 'shadow-[0_0_20px_-4px_var(--metal)]', hex: '#e5e7eb' },
  water: { text: 'text-water', bg: 'bg-water/10', border: 'border-water/40', bar: 'bg-water', glow: 'shadow-[0_0_20px_-4px_var(--water)]', hex: '#60a5fa' },
}

const ELEMENT_ICONS: Record<ElementKey, string> = { wood: '목', fire: '화', earth: '토', metal: '금', water: '수' }
const ELEMENT_KR: Record<ElementKey, string> = { wood: '목', fire: '화', earth: '토', metal: '금', water: '수' }

const INTERACTION_TABS = [
  { key: '천간합', label: '판단이 맞물리는 리듬' },
  { key: '천간충', label: '판단이 부딪히는 리듬' },
  { key: '지지육합', label: '생활이 깊게 맞물리는 리듬' },
  { key: '지지삼합', label: '여러 힘이 한곳으로 모이는 리듬' },
  { key: '지지충', label: '생활 속도가 정면으로 부딪히는 리듬' },
  { key: '지지형', label: '속으로 긴장이 쌓이기 쉬운 리듬' },
  { key: '지지해', label: '보이지 않게 어긋나기 쉬운 리듬' },
  { key: '원진', label: '억울함이 반복되기 쉬운 리듬' },
  { key: '귀문관', label: '직관이 날카로워지는 리듬' },
] as const

const SHENG_MAP: Record<ElementKey, ElementKey> = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' }
const KE_MAP: Record<ElementKey, ElementKey> = { wood: 'earth', earth: 'water', water: 'fire', fire: 'metal', metal: 'wood' }

const STRENGTH_LABELS = ['극약', '신약', '중화', '신강', '극왕']

const SCORE_GUIDE = '※ 해당 지수는 타고난 기운의 활성화 정도(100% 기준)를 나타내며 60% 이상일 때 해당 운의 흐름이 강하게 작용함을 의미합니다.'

function DonutChart({ counts }: { counts: Record<ElementKey, number> }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1
  const keys = Object.keys(counts) as ElementKey[]
  let cumulative = 0
  const segments = keys.map((key) => {
    const value = counts[key]
    const pct = (value / total) * 100
    const startAngle = (cumulative / total) * 360
    cumulative += value
    const endAngle = (cumulative / total) * 360
    return { key, pct, startAngle, endAngle }
  })

  const radius = 70
  const cx = 90
  const cy = 90

  const arcPath = (startAngle: number, endAngle: number) => {
    const startRad = ((startAngle - 90) * Math.PI) / 180
    const endRad = ((endAngle - 90) * Math.PI) / 180
    const x1 = cx + radius * Math.cos(startRad)
    const y1 = cy + radius * Math.sin(startRad)
    const x2 = cx + radius * Math.cos(endRad)
    const y2 = cy + radius * Math.sin(endRad)
    const largeArc = endAngle - startAngle > 180 ? 1 : 0
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`
  }

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6">
      <svg viewBox="0 0 180 180" className="size-40 shrink-0">
        {segments.map((seg) => {
          if (seg.pct === 0) return null
          const style = ELEMENT_STYLES[seg.key]
          return (
            <path key={seg.key} d={arcPath(seg.startAngle, seg.endAngle)} fill="none" stroke={style.hex} strokeWidth="22" strokeLinecap="round" />
          )
        })}
        <text x={cx} y={cy - 5} textAnchor="middle" className="fill-foreground text-lg font-bold">오행</text>
        <text x={cx} y={cy + 15} textAnchor="middle" className="fill-muted-foreground text-sm">총 {total}개</text>
      </svg>
      <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:grid-cols-1">
        {keys.map((key) => {
          const style = ELEMENT_STYLES[key]
          const pct = ((counts[key] / total) * 100).toFixed(0)
          const status = counts[key] === 0 ? '결여' : counts[key] >= 3 ? '과다' : counts[key] >= 2 ? '발달' : '적정'
          return (
            <div key={key} className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
              <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: style.hex }} />
              <span className={`min-w-0 font-medium ${style.text}`}>{ELEMENTS[key].kr}</span>
              <span className="text-muted-foreground">{counts[key]}개 · {pct}%</span>
              <span className={`ml-auto rounded-full px-2 py-0.5 text-[0.6rem] font-semibold ${counts[key] === 0 ? 'bg-red-500/20 text-red-400' : counts[key] >= 3 ? 'bg-orange-500/20 text-orange-400' : counts[key] >= 2 ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>{status}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PentagonDiagram({ dayMaster }: { dayMaster: ElementKey }) {
  const keys: ElementKey[] = ['wood', 'fire', 'earth', 'metal', 'water']
  const cx = 100
  const cy = 100
  const r = 75
  const positions = keys.map((key, i) => {
    const angle = (i * 72 - 90) * (Math.PI / 180)
    return { key, x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
  })
  const posMap = Object.fromEntries(positions.map((p) => [p.key, p])) as unknown as Record<ElementKey, { x: number; y: number }>

  return (
    <svg viewBox="0 0 200 200" className="mx-auto size-48">
      {keys.map((key) => {
        const from = posMap[key]
        const to = posMap[SHENG_MAP[key]]
        return <line key={`sheng-${key}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#22c55e" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
      })}
      {keys.map((key) => {
        const from = posMap[key]
        const to = posMap[KE_MAP[key]]
        return <line key={`ke-${key}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#ef4444" strokeWidth="1.5" opacity="0.4" />
      })}
      {positions.map((p) => {
        const style = ELEMENT_STYLES[p.key]
        const isDM = p.key === dayMaster
        return (
          <g key={p.key}>
            <circle cx={p.x} cy={p.y} r={isDM ? 18 : 14} fill={style.hex} fillOpacity={isDM ? 0.3 : 0.15} stroke={style.hex} strokeWidth={isDM ? 2.5 : 1.5} />
            <text x={p.x} y={p.y + 5} textAnchor="middle" className="fill-foreground text-sm font-bold">{ELEMENT_KR[p.key]}</text>
            {isDM && <text x={p.x} y={p.y - 22} textAnchor="middle" className="fill-primary text-[0.6rem] font-bold">나의 일간</text>}
          </g>
        )
      })}
      <line x1="10" y1="190" x2="25" y2="190" stroke="#22c55e" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="30" y="193" className="fill-muted-foreground text-[0.5rem]">상생(생성)</text>
      <line x1="100" y1="190" x2="115" y2="190" stroke="#ef4444" strokeWidth="1.5" />
      <text x="120" y="193" className="fill-muted-foreground text-[0.5rem]">상극(극제)</text>
    </svg>
  )
}

function StrengthIndex({ index }: { index: number }) {
  return (
    <div className="space-y-2">
      <div className="relative h-8 rounded-full bg-secondary/40">
        <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-blue-500 via-yellow-500 to-red-500 transition-all" style={{ width: `${(index / 4) * 100}%` }} />
        <div className="absolute top-1/2 -translate-y-1/2 transition-all" style={{ left: `calc(${(index / 4) * 100}% - 8px)` }}>
          <div className="size-4 rounded-full border-2 border-background bg-foreground shadow-lg" />
        </div>
      </div>
      <div className="flex justify-between text-[0.6rem] text-muted-foreground">
        {STRENGTH_LABELS.map((label, i) => (
          <span key={label} className={i === index ? 'font-bold text-foreground' : ''}>{label}</span>
        ))}
      </div>
    </div>
  )
}

function ScoreBar({ score, label }: { score: number; label?: string }) {
  const scoreColors = score >= 80 ? 'text-emerald-400' : score >= 65 ? 'text-amber-400' : 'text-rose-400'
  const scoreBg = score >= 80 ? 'from-emerald-500 to-green-500' : score >= 65 ? 'from-amber-500 to-yellow-500' : 'from-rose-500 to-red-500'
  return (
    <div className="mb-3">
      <div className="mb-1.5 flex items-center gap-3">
        {label && <span className="text-sm font-semibold text-muted-foreground/70">{label}</span>}
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-secondary/40">
          <div className={`h-full rounded-full bg-gradient-to-r ${scoreBg} transition-all duration-700`} style={{ width: `${score}%` }} />
        </div>
        <span className={`text-base font-bold ${scoreColors}`}>{score}%</span>
      </div>
      <p className="saju-report-prose text-sm leading-relaxed text-muted-foreground/70">{SCORE_GUIDE}</p>
    </div>
  )
}

const REPORT_CHAPTERS = [
  { id: 'basic-analysis', n: 1, title: '나의 사주 전체 구조와 핵심 특징' },
  { id: 'wealth', n: 2, title: '재물·자산 흐름' },
  { id: 'love', n: 3, title: '연애·이성·인연' },
  { id: 'career', n: 4, title: '커리어·직업·성공' },
  { id: 'work', n: 5, title: '직장·사회생활' },
  { id: 'health', n: 6, title: '건강·생활' },
  { id: 'daeun-seun', n: 7, title: '대운·세운·시기별 흐름' },
  { id: 'summary', n: 8, title: '종합 해석' },
] as const

function ReportChapter({
  id,
  n,
  title,
  guide,
  children,
}: {
  id: string
  n: number
  title: string
  guide?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section id={id} className="saju-report-chapter mt-14 w-full min-w-0 first:mt-6">
      <div className="mb-5 flex w-full min-w-0 items-start gap-3 border-b border-border/80 pb-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/10 font-serif text-base font-bold text-primary">{String(n).padStart(2, '0')}</span>
        <h3 className="min-w-0 flex-1 break-keep font-serif text-lg font-bold sm:text-xl">{title}</h3>
      </div>
      {guide}
      <div className="saju-report-body w-full min-w-0">{children}</div>
    </section>
  )
}

function DeepReportSection({ section }: { section: ReportSection }) {
  const keywordColors = ['bg-amber-500/15 text-amber-400 border-amber-500/30', 'bg-sky-500/15 text-sky-400 border-sky-500/30', 'bg-rose-500/15 text-rose-400 border-rose-500/30']

  return (
    <div className="mt-6 w-full min-w-0 rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/5 via-accent/5 to-transparent p-4 sm:p-6 md:p-8">
      <div className="mb-4 flex w-full min-w-0 items-center gap-3 border-b border-border pb-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/10">
          <BookOpen className="size-5 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="break-keep font-serif text-lg font-bold">{section.title}</h4>
          <p className="saju-report-prose break-keep text-base text-muted-foreground">{section.subtitle}</p>
        </div>
      </div>

      {section.keywords && section.keywords.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {section.keywords.map((kw, i) => (
            <span key={i} className={`break-keep rounded-full border px-3 py-1 text-sm font-bold ${keywordColors[i % keywordColors.length]}`}>{kw}</span>
          ))}
        </div>
      )}

      {section.score !== undefined && <ScoreBar score={section.score} label="지수" />}

      <div className="mb-5">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground/70">주요 목차</p>
        <div className="flex flex-wrap gap-2">
          {section.toc.map((item, i) => (
            <span key={i} className="break-keep rounded-full border border-border bg-secondary/40 px-3 py-1 text-sm font-medium text-muted-foreground">{item}</span>
          ))}
        </div>
      </div>

      <div className="cosmic-prose cosmic-reading-block saju-report-prose mb-5">
        {toMeaningParagraphs(section.intro).map((para, i) => (
          <p key={i} className="text-base leading-relaxed text-foreground/90">{para}</p>
        ))}
      </div>

      <div className="mb-6 w-full min-w-0 rounded-xl border-l-4 border-primary bg-primary/8 p-4">
        <div className="cosmic-prose cosmic-reading-block saju-report-prose">
          {toMeaningParagraphs(section.highlight).map((para, i) => (
            <p key={i} className="text-base font-semibold leading-relaxed text-primary">{para}</p>
          ))}
        </div>
      </div>

      <div className="mb-5 w-full min-w-0">
        <p className="mb-3 text-sm font-semibold tracking-wider text-muted-foreground/70">실제 생활에서 나타나는 모습</p>
        <div className="space-y-3">
          {section.episodes.map((ep, i) => (
            <div key={i} className="w-full min-w-0 rounded-xl border border-border/60 bg-background/40 p-4">
              <p className="break-keep mb-1.5 text-base font-semibold text-foreground">{ep.label}</p>
              <div className="cosmic-prose cosmic-reading-block saju-report-prose">
                {toMeaningParagraphs(ep.text).map((para, pi) => (
                  <p key={pi} className="break-keep text-base leading-relaxed text-muted-foreground whitespace-pre-line">{para}</p>
                ))}
              </div>
              {ep.evidence ? (
                <p className="mt-3 break-keep text-sm leading-relaxed text-muted-foreground/70">생활에서 잘 보이는 자리 · {ep.evidence}</p>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {section.insights && section.insights.length > 0 && (
        <div className="mb-5 w-full min-w-0 rounded-xl border border-accent/30 bg-accent/5 p-4">
          <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-accent">
            <Sparkles className="size-3.5" /> 핵심 통찰
          </p>
          <ul className="space-y-2.5">
            {section.insights.map((insight, i) => (
              <li key={i} className="flex min-w-0 items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                <p className="saju-report-prose min-w-0 flex-1 break-keep text-base leading-relaxed text-foreground/80">{cleanText(insight)}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-5 grid w-full min-w-0 gap-3 md:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-border bg-secondary/20 p-4">
          <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-muted-foreground/70">👁️ 내면의 시선 (내가 바라보는 나)</p>
          <p className="saju-report-prose break-keep text-base leading-relaxed text-foreground/80">{cleanText(section.innerVsOuter.inner)}</p>
        </div>
        <div className="min-w-0 rounded-xl border border-border bg-secondary/20 p-4">
          <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-muted-foreground/70">👥 타인의 시선 (사회적 페르소나)</p>
          <p className="saju-report-prose break-keep text-base leading-relaxed text-foreground/80">{cleanText(section.innerVsOuter.outer)}</p>
        </div>
      </div>

      {section.innerVsOuter.gap && (
        <div className="mb-5 w-full min-w-0 rounded-xl border-2 border-primary/30 bg-gradient-to-br from-primary/8 to-accent/5 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-primary">⚖️ 자아 갭(Gap) 해법 — 내면과 외면의 온도 차 완화</p>
          <p className="saju-report-prose break-keep text-base leading-relaxed text-foreground/80">{cleanText(section.innerVsOuter.gap)}</p>
        </div>
      )}

      <div className="mb-5 w-full min-w-0 rounded-xl border border-primary/20 bg-primary/5 p-4">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-primary">
          <Sparkles className="size-3.5" /> 일상 에피소드
        </p>
        <p className="saju-report-prose break-keep text-base leading-relaxed text-foreground/80 whitespace-pre-line">{cleanText(section.microScenario)}</p>
      </div>

      <p className="saju-report-prose break-keep border-t border-border pt-4 text-base italic leading-relaxed text-muted-foreground/80 whitespace-pre-line">{cleanText(section.closing)}</p>
    </div>
  )
}

function GuideBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-secondary/20 p-4 text-left">
      <p className="mb-1 text-base font-semibold text-primary">{title}</p>
      <p className="break-keep text-sm leading-relaxed text-muted-foreground">{children}</p>
    </div>
  )
}

function SpouseAtmospherePreview({
  result,
  gender,
}: {
  result: SajuResult
  gender: 'male' | 'female'
}) {
  const el = spouseElementKey(result, gender)
  const portrait = ELEMENT_PARTNER[el]
  return (
    <div className="mt-6 w-full min-w-0 rounded-2xl border border-border bg-secondary/20 p-4 sm:p-5">
      <h4 className="break-keep font-serif text-base font-semibold text-foreground">배우자의 분위기</h4>
      <div className="mt-4 flex justify-center">
        <img
          src={spousePortraitSrc(gender, el)}
          alt="사주에서 읽히는 배우자 분위기의 실사 표현"
          className="aspect-[3/4] h-auto max-h-64 w-full max-w-[13.5rem] rounded-2xl object-cover object-top sm:max-h-72 sm:max-w-[16rem]"
        />
      </div>
      <p className="saju-report-prose mt-4 break-keep text-base leading-relaxed text-muted-foreground">
        아래 이미지는 사주에서 읽히는 배우자의 성향과 분위기 그리고 예상되는 연륜과 스타일을 바탕으로 AI가 시각화한 인연의 이미지입니다. 실제 미래 배우자의 얼굴을 정확하게 예측한다는 뜻이 아니며 이 사람이 반드시 배우자가 된다는 뜻도 아닙니다.
      </p>
      <p className="saju-report-prose mt-3 break-keep text-base leading-relaxed text-foreground/90">
        {portrait.look}. {portrait.photoMood}. {portrait.personality}.
      </p>
    </div>
  )
}

export function SajuResultView({
  values,
  result,
  additional,
  onReset,
}: {
  values: SajuFormValues
  result: SajuResult
  additional: AdditionalAnswers
  onReset: () => void
}) {
  const [openCount, setOpenCount] = useState(1)
  const [scrollToId, setScrollToId] = useState<string | null>(null)
  const maxCount = Math.max(...Object.values(result.elementCounts))

  const { emotionalHook: hook, sections: report } = useMemo(() => generateDeepReport(values, result, additional), [values, result, additional])
  const qaSection = useMemo(() => generateQASection(values, result, additional), [values, result, additional])
  const guides = useMemo(() => buildChapterGuides(values, result), [values, result])

  const handleDownload = () => { printDocument() }
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: `${values.name}님의 명리 운명 리포트`, text: hook, url: window.location.href }).catch(() => {})
    } else {
      navigator.clipboard?.writeText(window.location.href).catch(() => {})
    }
  }

  const currentDaYun = result.daYun[result.currentDaYunIndex]
  const currentLiuNian = currentDaYun?.liuNian[result.currentLiuNianIndex]

  const interactionsByType = result.interactions.reduce<Record<string, typeof result.interactions>>((acc, item) => {
    if (!acc[item.type]) acc[item.type] = []
    acc[item.type].push(item)
    return acc
  }, {})

  const dmCount = result.elementCounts[result.dayMaster.key]
  const totalCount = Object.values(result.elementCounts).reduce((a, b) => a + b, 0)
  const dmRatio = totalCount > 0 ? dmCount / totalCount : 0.25
  const strengthIndex = dmRatio >= 0.35 ? 4 : dmRatio >= 0.28 ? 3 : dmRatio >= 0.20 ? 2 : dmRatio >= 0.14 ? 1 : 0

  const integratedSolution = useMemo(() => generateIntegratedSolution(values, result), [values, result])

  const findSection = (step: number) => report.find((s) => s.step === step)!

  const coreKeywords = useMemo(() => {
    const step1 = report.find(s => s.step === 1)
    return step1?.keywords?.slice(0, 3) ?? []
  }, [report])

  useEffect(() => {
    if (!scrollToId) return
    document.getElementById(scrollToId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setScrollToId(null)
  }, [openCount, scrollToId])

  const revealNextChapter = (currentIndex: number) => {
    const nextIndex = currentIndex + 1
    if (nextIndex >= REPORT_CHAPTERS.length) return
    setOpenCount((count) => Math.max(count, nextIndex + 1))
    setScrollToId(REPORT_CHAPTERS[nextIndex].id)
  }

  // 1:1 맞춤 판독 (표준시 vs 지방시)
  const personalizedReading = useMemo(() => {
    const usedLocal = result.appliedCityOffsetMin !== 0 && values.hour >= 0
    const timeStandard = usedLocal ? '지방시(태양시)' : '표준시'
    return {
      timeStandard,
      text: `${values.name}님의 성향과 응답 데이터를 미루어 보면 ${timeStandard} 기준의 사주 기운이 실제 내면과 삶의 패턴과 가장 잘 맞습니다. 이에 따라 ${values.name}님에게 가장 부합하는 정밀 궤도로 리포트를 해석합니다.`,
    }
  }, [values, result.appliedCityOffsetMin])

  return (
    <section id="saju-result" className="saju-report-shell mx-auto w-full min-w-0 max-w-6xl scroll-mt-8 px-4 pb-28 sm:px-6 lg:px-8">
      <div className="print:hidden mb-6 flex items-center justify-start gap-2 rounded-full border border-green-500/40 bg-green-500/10 px-4 py-2 text-left text-sm font-medium text-green-400">
        <CheckCircle2 className="size-4 shrink-0" /> 전체 리포트가 열렸습니다.
      </div>

      <div className="print:hidden glass relative w-full min-w-0 overflow-visible rounded-[2rem] p-4 sm:p-6 md:p-10">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-4">
          <div className="min-w-0 flex-1 rounded-2xl border-2 border-primary/40 bg-gradient-to-br from-primary/10 to-accent/5 p-5">
            <div className="mb-2 flex items-center gap-2">
              <Compass className="size-5 text-primary" />
              <p className="text-base font-bold text-primary">1:1 맞춤 판독 — 시주 정밀 교차 판독</p>
            </div>
            <p className="break-keep text-base leading-relaxed text-foreground/90">{personalizedReading.text}</p>
          </div>
          <div className="flex shrink-0 justify-center sm:w-[12.5rem] md:w-[16rem]">
            <CosmicGuardian
              id="earth"
              role="precision"
              size="stage"
              mobileSize="guide"
              bubble="이제 조금 더 깊게 내 사주를 살펴볼게요."
              bubbleSide="top"
              bubbleLayout="stack"
              bubbleAlways
              greet
            />
          </div>
        </div>

        {/* header */}
        <header className="mb-8 border-b border-border pb-6 text-left">
          <p className="font-display text-base font-semibold tracking-[0.35em] text-gradient uppercase">
            Myeongri Destiny Report
          </p>
          <h2 className="break-keep mt-2 text-2xl font-bold sm:text-3xl">
            {values.name}님의 명리 운명 리포트
          </h2>
          <p className="break-keep mt-2 text-base text-muted-foreground">
            출생일 {values.calendar === 'solar' ? '양력' : '음력'} {values.year}년 {values.month}월 {values.day}일 · {values.gender === 'male' ? '남성' : '여성'} · {values.region}
          </p>
          <p className="break-keep mt-1 text-base text-muted-foreground">
            {values.hour >= 0
              ? result.appliedCityOffsetMin !== 0
                ? `입력 시각 ${formatClockTime(values.hour, values.minute ?? 0)} · 계산 시각 양력 ${result.calcSolar.year}년 ${result.calcSolar.month}월 ${result.calcSolar.day}일 ${formatClockTime(result.calcSolar.hour, result.calcSolar.minute)} · 시간대 ${shiChenLabel(result.calcSolar.hour, result.calcSolar.minute)}`
                : `출생시간 ${formatClockTime(values.hour, values.minute ?? 0)} · 시간대 ${shiChenLabel(result.calcSolar.hour, result.calcSolar.minute)}`
              : '출생시간 모름'}
          </p>
          <p className="break-keep mt-1 text-sm text-muted-foreground">
            계산 기준 {values.hour < 0 ? '출생시간 모름 · 시주 미상' : result.appliedCityOffsetMin !== 0 ? '진태양시(해당 지역 보정)' : '한국 표준시'}
          </p>
          {values.hour >= 0 && isZiHourBoundary(values.hour, values.minute ?? 0) && (
            <p className="break-keep mt-2 text-sm text-primary/90">{ZI_HOUR_BOUNDARY_NOTICE}</p>
          )}
          <p className="mt-1 text-sm text-muted-foreground/70">
            양력 {result.solarDisplay} · 음력 {result.lunarDisplay}
          </p>
          {result.appliedCityOffsetMin !== 0 && values.hour >= 0 && (
            <div className="mt-3 max-w-xl break-keep rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-left text-sm text-primary/90">
              <p className="flex items-center justify-start gap-1.5 font-semibold">
                <Compass className="size-3.5" /> 지방시(LMT) 보정 적용
              </p>
              <p className="mt-1 text-muted-foreground">
                입력 시각 {formatClockTime(values.hour, values.minute ?? 0)} → {values.region} 경도 보정 후 계산 시각{' '}
                <span className="font-bold text-primary">
                  양력 {result.calcSolar.year}년 {result.calcSolar.month}월 {result.calcSolar.day}일 {formatClockTime(result.calcSolar.hour, result.calcSolar.minute)}
                </span>{' '}
                ({result.appliedCityOffsetMin > 0 ? '+' : ''}{result.appliedCityOffsetMin}분)
              </p>
            </div>
          )}
          {additional.concernAreas?.length ? (
            <p className="break-keep mt-2 text-sm text-primary">
              관심 영역: {additional.concernAreas.join(', ')} · 관계 상태: {additional.loveStatus}
            </p>
          ) : null}
        </header>

        {/* 사주 맹신 방지 안내 */}
        <div className="mb-6 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/8 to-accent/5 p-5 text-left">
          <p className="break-keep text-sm leading-relaxed text-muted-foreground">
            <span className="font-semibold text-primary">사주는 정해진 운명이 아니라 나만의 궤도를 이해하고 더 나은 방향을 선택하기 위한 지도입니다.</span>
            {' '}운세에 삶을 맹신하기보다 삶의 주도권을 쥐고 지혜롭게 활용하세요.
          </p>
          <p className="break-keep mt-3 text-base leading-relaxed text-muted-foreground/80">
            본 사주 리포트는 자연의 시간(지방시 시차 보정)과 사회적 시간(표준시) 그리고 입력하신 내면/타인/일상의 답변을 종합적으로 계산하여 도출된 맞춤 궤도입니다.
          </p>
          <p className="break-keep mt-2 text-sm leading-relaxed text-muted-foreground/70">
            만약 풀이가 본인과 다소 다르게 느껴지신다면 출생시가 경계선에 있어 표준시의 기운을 더 강하게 받으셨거나 성장 환경과 타인의 시선에 따라 잠재된 기운이 다른 방식으로 발현된 것일 수 있습니다. 본 리포트를 통해 평소 나의 주변 환경과 내면의 소리에 다시 한번 귀 기울여보세요.
          </p>
        </div>

        {/* 감성 헌사 */}
        <div className="mb-8 rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/10 to-primary/5 p-5 text-left">
          <p className="break-keep text-base font-medium leading-relaxed text-foreground/90 italic">
            &ldquo;{hook}&rdquo;
          </p>
        </div>

        {/* guide boxes */}
        <div className="mb-8 grid gap-3 sm:grid-cols-2">
          <GuideBox title="사주팔자란?">
            태어난 연·월·일·시를 다섯 가지 자연의 기운으로 풀어 내 성향과 삶의 흐름을 읽는 동양의 지혜입니다.
          </GuideBox>
          <GuideBox title="오행이란?">
            목·화·토·금·수 다섯 기운의 조화로 모든 것을 설명합니다. 내 사주의 오행 분포가 나의 타고난 기질과 운의 경사를 정합니다.
          </GuideBox>
        </div>

        {/* 1:1 Q&A */}
        {qaSection && (
          <div className="mb-8 w-full min-w-0 rounded-2xl border-2 border-primary/40 bg-primary/5 p-5">
            <div className="mb-3 flex items-center gap-2">
              <HelpCircle className="size-5 text-primary" />
              <h3 className="break-keep font-serif text-lg font-bold">1:1 맞춤 풀이</h3>
            </div>
            <p className="saju-report-prose break-keep mb-3 text-base leading-relaxed text-foreground/90 whitespace-pre-line">{cleanText(qaSection.answer)}</p>
            <p className="text-sm text-muted-foreground/70">※ 이 풀이는 입력하신 관심 영역과 질문 관계 상태를 반영한 1:1 분석입니다.</p>
          </div>
        )}

        <nav className="no-print mb-10 rounded-2xl border border-border bg-secondary/20 p-5" aria-label="리포트 목차">
          <p className="mb-3 text-sm font-semibold text-muted-foreground">리포트 목차</p>
          <ol className="grid gap-2 sm:grid-cols-2">
            {REPORT_CHAPTERS.map((ch, index) => {
              const unlocked = index < openCount
              return (
              <li key={ch.id}>
                <a
                  href={`#${ch.id}`}
                  aria-disabled={!unlocked}
                  onClick={(e) => {
                    e.preventDefault()
                    if (!unlocked) return
                    document.getElementById(ch.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${unlocked ? 'border-border/70 bg-background/40 text-foreground/90 hover:border-primary hover:text-primary' : 'pointer-events-none border-border/40 bg-background/20 text-muted-foreground/50'}`}
                >
                  <span className="font-serif text-primary">{String(ch.n).padStart(2, '0')}</span>
                  <span className="break-keep">{ch.title}</span>
                  {!unlocked && <span className="ml-auto text-xs text-muted-foreground/60">다음에서 열림</span>}
                </a>
              </li>
            )})}
          </ol>
        </nav>

        <div className="w-full min-w-0 space-y-2">
          <ReportChapter
            id="basic-analysis"
            n={1}
            title="나의 사주 전체 구조와 핵심 특징"
            guide={<ChapterGuideIntro guardianId="mercury" line={guides.self.intro} expression="idle" />}
          >
            <div className="rounded-2xl border-2 border-accent/40 bg-gradient-to-br from-accent/10 to-primary/5 p-5">
              <p className="mb-3 flex items-center gap-2 text-base font-bold text-accent">
                <Sparkles className="size-4" /> 한눈에 보는 내 사주 핵심 키워드 3가지 &amp; 총평
              </p>
              <div className="mb-4 flex flex-wrap gap-2">
                {coreKeywords.map((kw, i) => (
                  <span key={i} className="break-keep rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-base font-bold text-accent">{kw}</span>
                ))}
              </div>
              <p className="saju-report-prose text-base leading-relaxed text-foreground/90">
                {values.name}님은 {result.dominant.label} 기운이 생활의 전면에 잘 나오고 {result.weakest.label} 기운은 상대적으로 적게 느껴질 수 있습니다. 혼자 밀어붙이는 힘과 맞춰 가는 힘을 한꺼번에 최대로 쓰지 않는 편이 덜 지칩니다. 부족한 {result.weakest.label}의 결은 생활의 작은 습관으로 채우는 쪽이 도움이 됩니다.
              </p>
            </div>

            <h4 className="mt-10 mb-4 font-serif text-base font-semibold text-primary">사주팔자 / 천간·지지</h4>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {result.pillars.map((p) => {
                    const stemStyle = ELEMENT_STYLES[p.stemElement.key]
                    const branchStyle = ELEMENT_STYLES[p.branchElement.key]
                    return (
                      <div key={p.key} className={`relative min-w-0 overflow-hidden rounded-2xl border ${stemStyle.border} bg-gradient-to-br from-background/60 via-secondary/40 to-background/30`}>
                        <div aria-hidden="true" className={`pointer-events-none absolute -top-8 -right-8 size-24 rounded-full ${stemStyle.bg} blur-2xl`} />
                        <div className="relative border-b border-border/60 py-2 text-center text-base font-medium text-muted-foreground">{p.name}</div>
                        <div className={`relative flex flex-col items-center gap-1 border-b border-border/60 py-4 ${stemStyle.bg}`}>
                          <span className={`font-hanja text-4xl font-bold ${stemStyle.text} glow-${p.stemElement.key}`}>{p.stemHanja}</span>
                          <span className="saju-report-prose w-full px-2 text-center text-sm text-muted-foreground">{p.stemKr} · {stemYangEumLabel(p.stemHanja)}</span>
                          <span className="mt-1 rounded-full border border-border/60 bg-background/60 px-2 py-0.5 text-sm font-medium">{displayShiShen(p.shiShenGan)}</span>
                        </div>
                        <div className={`relative flex flex-col items-center gap-1 border-b border-border/60 py-4 ${branchStyle.bg}`}>
                          <span className={`font-hanja text-4xl font-bold ${branchStyle.text} glow-${p.branchElement.key}`}>{p.branchHanja}</span>
                          <span className="saju-report-prose w-full px-2 text-center text-sm text-muted-foreground">{p.branchKr} · {p.branchElement.kr}</span>
                          <span className="mt-1 flex flex-wrap justify-center gap-1">
                            {p.shiShenZhi.filter(Boolean).map((s, i) => (<span key={i} className="rounded-full bg-background/60 px-2 py-0.5 text-sm font-medium">{displayShiShen(s)}</span>))}
                          </span>
                        </div>
                        <div className="relative space-y-1.5 px-3 py-3 text-sm">
                          <div className="flex justify-between gap-2"><span className="shrink-0 text-muted-foreground">지장간</span><span className="min-w-0 text-right font-medium">{displayHideGan(p.hideGan)}</span></div>
                          <div className="flex justify-between gap-2"><span className="shrink-0 text-muted-foreground">12운성</span><span className="min-w-0 text-right font-medium">{displayDiShi(p.diShi)}</span></div>
                          <div className="flex justify-between gap-2"><span className="shrink-0 text-muted-foreground">납음</span><span className="min-w-0 text-right font-medium">{displayNaYin(p.naYin)}</span></div>
                          <div className="flex justify-between gap-2"><span className="shrink-0 text-muted-foreground">공망</span><span className="min-w-0 text-right font-medium">{displayKongWang(p.xunKong)}</span></div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: '태원', value: result.taiYuan },
                  { label: '태식', value: result.taiXi },
                  { label: '명궁', value: result.mingGong },
                  { label: '신궁', value: result.shenGong },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-border bg-secondary/30 p-3 text-center">
                    <p className="text-base text-muted-foreground">{item.label}</p>
                    <p className="mt-1 font-serif text-lg font-semibold">{displayGanZhi(item.value)}</p>
                  </div>
                ))}
              </div>
              <div className="cosmic-prose cosmic-reading-block saju-report-prose mt-4 rounded-2xl border border-primary/25 bg-primary/5 p-5">
                {toMeaningParagraphs(fourPillarsReading(result, values.hour < 0)).map((para, i) => (
                  <p key={i} className="break-keep text-base leading-relaxed text-foreground/90">{para}</p>
                ))}
                <p className="text-base text-muted-foreground">
                  일간은 {result.dayMasterStemKr}이며 {withEuroRo(stemYangEumLabel(result.dayMasterStem))} 봅니다.
                </p>
              </div>

          <h4 className="mt-10 mb-4 font-serif text-base font-semibold text-primary">오행 구조</h4>
                <div className="mb-6 w-full min-w-0 rounded-2xl border border-border bg-secondary/20 p-5">
                  <p className="mb-4 text-center text-xs font-semibold text-muted-foreground/70">오행 분포 (도넛 차트)</p>
                  <DonutChart counts={result.elementCounts} />
                </div>
                <div className="mb-6 w-full min-w-0 space-y-2">
                  <p className="mb-2 text-center text-xs font-semibold text-muted-foreground/70">오행 강약 (바 그래프)</p>
                  {(Object.keys(result.elementCounts) as ElementKey[]).map((key) => {
                    const count = result.elementCounts[key]
                    const style = ELEMENT_STYLES[key]
                    const info = ELEMENTS[key]
                    const pct = maxCount > 0 ? (count / maxCount) * 100 : 0
                    return (
                      <div key={key} className="flex min-w-0 items-center gap-2 sm:gap-3">
                        <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg border ${style.border} ${style.bg} font-serif text-sm font-bold ${style.text}`}>{ELEMENT_ICONS[key]}</span>
                        <span className={`w-10 shrink-0 text-xs font-medium sm:w-12 sm:text-sm ${style.text}`}>{info.kr}</span>
                        <div className="h-6 min-w-0 flex-1 overflow-hidden rounded-full bg-secondary/40">
                          <div className={`h-full rounded-full ${style.bar} transition-all`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-6 shrink-0 text-right text-sm font-semibold">{count}</span>
                      </div>
                    )
                  })}
                </div>
                <div className="grid w-full min-w-0 gap-4 md:grid-cols-2">
                  <div className="min-w-0 rounded-2xl border border-border bg-secondary/20 p-5">
                    <p className="mb-3 text-center text-xs font-semibold text-muted-foreground/70">오행 상생상극 (나의 일간 중심)</p>
                    <PentagonDiagram dayMaster={result.dayMaster.key} />
                  </div>
                  <div className="min-w-0 rounded-2xl border border-border bg-secondary/20 p-5">
                    <p className="mb-3 text-center text-xs font-semibold text-muted-foreground/70">신강/신약 지수</p>
                    <StrengthIndex index={strengthIndex} />
                    <p className="saju-report-prose mt-4 text-left text-sm leading-relaxed text-muted-foreground">
                      태어난 날의 기준이 전체에서 차지하는 비율은 {(dmRatio * 100).toFixed(0)}%입니다. 혼자 밀어붙이는 힘과 맞춰 가는 힘을 한꺼번에 최대로 쓰지 않는 편이 맞습니다.
                    </p>
                  </div>
                </div>

            <h4 className="mt-10 mb-4 font-serif text-base font-semibold text-primary">성격과 행동 패턴</h4>
            <DeepReportSection section={findSection(1)} />
            <DeepReportSection section={findSection(2)} />
            <DeepReportSection section={findSection(6)} />
            <ChapterGuideNext
              currentId="mercury"
              closing={guides.self.closing}
              label="재물·자산 이어서 보기"
              onClick={() => revealNextChapter(0)}
            />
          </ReportChapter>

          {openCount >= 2 && (
          <ReportChapter
            id="wealth"
            n={2}
            title="재물·자산 흐름"
            guide={<ChapterGuideIntro guardianId="mars" line={guides.wealth.intro} expression="happy" />}
          >
            <DeepReportSection section={findSection(3)} />
            <ChapterGuideNext
              currentId="mars"
              closing={guides.wealth.closing}
              label="연애·인연 이어서 보기"
              onClick={() => revealNextChapter(1)}
            />
          </ReportChapter>
          )}

          {openCount >= 3 && (
          <ReportChapter
            id="love"
            n={3}
            title="연애·이성·인연"
            guide={<ChapterGuideIntro guardianId="venus" line={guides.love.intro} expression="smile" />}
          >
            <DeepReportSection section={findSection(5)} />
            <SpouseAtmospherePreview result={result} gender={values.gender} />
            <ChapterGuideNext
              currentId="venus"
              closing={guides.love.closing}
              label="커리어·직업 이어서 보기"
              onClick={() => revealNextChapter(2)}
            />
          </ReportChapter>
          )}

          {openCount >= 4 && (
          <ReportChapter
            id="career"
            n={4}
            title="커리어·직업·성공"
            guide={<ChapterGuideIntro guardianId="earth" line={guides.career.intro} expression="idle" />}
          >
            <DeepReportSection section={findSection(4)} />
            <ChapterGuideNext
              currentId="earth"
              closing={guides.career.closing}
              label="직장·사회 이어서 보기"
              onClick={() => revealNextChapter(3)}
            />
          </ReportChapter>
          )}

          {openCount >= 5 && (
          <ReportChapter
            id="work"
            n={5}
            title="직장·사회생활"
            guide={<ChapterGuideIntro guardianId="mercury" line={guides.work.intro} expression="idle" />}
          >
            <p className="saju-report-prose mb-4 break-keep text-base leading-relaxed text-muted-foreground">
              커리어가 어떤 일을 하느냐라면 직장은 그 일을 누구와 어떤 규칙 안에서 하느냐입니다. 아래는 조직 안의 모습과 사람 사이의 거리를 생활의 언어로 풀어 드립니다.
            </p>
            <DeepReportSection section={findSection(10)} />
            <div className="grid w-full min-w-0 gap-3 sm:grid-cols-2">
              {result.pillars.map((p) => (
                <div key={`rel-${p.key}`} className="min-w-0 rounded-xl border border-border bg-secondary/20 p-4">
                  <p className="text-sm text-muted-foreground">{palaceScene(p.key)}</p>
                  <p className="saju-report-prose mt-1 text-base">{godPlain(p.shiShenGan)}</p>
                </div>
              ))}
            </div>
            <DeepReportSection section={findSection(9)} />

            <h4 className="mt-10 mb-2 flex items-center gap-2 font-serif text-lg font-semibold">
              <Sparkles className="size-5 text-primary" /> 사람이 모이거나 부딪히기 쉬운 리듬
            </h4>
            <p className="break-keep mb-4 text-base text-muted-foreground">
              원국 안에 있는 만남과 긴장의 리듬은 직장과 가까운 관계에서 반복되기 쉬운 거리입니다.
            </p>

            <div className="space-y-4">
              {INTERACTION_TABS.map((tab) => {
                const items = interactionsByType[tab.key]
                if (!items?.length) return null
                return (
                  <div key={tab.key} className="rounded-2xl border border-border bg-secondary/30 p-5">
                    <p className="mb-3 break-keep text-base font-semibold text-foreground">{tab.label}</p>
                    <ul className="space-y-3">
                      {items.map((item, i) => (
                        <li key={i} className="flex min-w-0 items-start gap-3 rounded-xl border border-border/50 bg-background/40 p-3">
                          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">{i + 1}</span>
                          <div className="min-w-0 flex-1">
                            <p className="saju-report-prose text-base font-medium text-foreground">{displaySajuProse(item.desc)}</p>
                            <p className="break-keep mt-2 text-base leading-relaxed text-muted-foreground/80">
                              {getInteractionInterpretation(item.type)}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
              {result.interactions.length === 0 && (
                <p className="break-keep rounded-2xl border border-border bg-secondary/30 px-5 py-6 text-left text-base text-muted-foreground">특별히 거칠거나 맞물리는 리듬이 뚜렷하지 않습니다.</p>
              )}
            </div>

            <ChapterGuideNext
              currentId="mercury"
              closing={guides.work.closing}
              label="건강·생활 이어서 보기"
              onClick={() => revealNextChapter(4)}
            />
          </ReportChapter>
          )}

          {openCount >= 6 && (
          <ReportChapter
            id="health"
            n={6}
            title="건강·생활"
            guide={<ChapterGuideIntro guardianId="venus" line={guides.health.intro} expression="sleepy" />}
          >
            <DeepReportSection section={findSection(7)} />
            <ChapterGuideNext
              currentId="venus"
              closing={guides.health.closing}
              label="대운·세운 이어서 보기"
              onClick={() => revealNextChapter(5)}
            />
          </ReportChapter>
          )}

          {openCount >= 7 && (
          <ReportChapter
            id="daeun-seun"
            n={7}
            title="대운·세운·시기별 흐름"
            guide={<ChapterGuideIntro guardianId="mars" line={guides.luck.intro} expression="think" />}
          >
            <div className="w-full min-w-0 space-y-8">
              <div>
                <h4 className="break-keep mb-4 flex items-center gap-2 font-serif text-lg font-semibold">
                  <Anchor className="size-5 text-primary" /> 10년 단위의 인생 무대
                </h4>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {result.daYun.map((dy) => {
                    const isCurrent = dy.index === result.currentDaYunIndex
                    const isPast = dy.index < result.currentDaYunIndex
                    return (
                      <div key={dy.index} className={`relative rounded-xl border-2 p-3 text-center transition-all ${isCurrent ? 'border-blue-400 bg-blue-500/15 shadow-[0_0_15px_-2px_var(--primary)]' : isPast ? 'border-border bg-secondary/20' : 'border-blue-400/30 bg-blue-500/5'}`}>
                        {isCurrent && (
                          <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-blue-500 px-2 py-0.5 text-[0.6rem] font-bold text-white whitespace-nowrap">현재</span>
                        )}
                        <p className="text-sm font-bold text-blue-400">{isPast ? '지나온 무대' : isCurrent ? '지금 무대' : '앞선 무대'}</p>
                        <p className={`text-sm font-medium ${isCurrent ? 'text-blue-400' : 'text-muted-foreground'}`}>{dy.startAge}~{dy.endAge}세</p>
                        <p className="text-sm text-muted-foreground/70">{dy.startYear}~{dy.endYear}</p>
                        <p className="mt-2 font-serif text-lg font-bold">{dy.stemKr}{dy.branchKr}</p>
                      </div>
                    )
                  })}
                </div>
              </div>

              {currentDaYun && (
                <div>
                  <h3 className="break-keep mb-4 font-serif text-lg font-semibold">
                    지금 무대의 해별 리듬 — {currentDaYun.startYear}~{currentDaYun.endYear}년
                  </h3>
                  <p className="break-keep mb-3 text-sm text-amber-400/80">해마다 바뀌는 세부 리듬입니다. 아래 숫자는 참고이고 풀이는 그다음 분석에서 생활의 언어로 이어집니다.</p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-10">
                    {currentDaYun.liuNian.map((ln, i) => {
                      const isCurrent = i === result.currentLiuNianIndex
                      return (
                        <div key={ln.year} className={`rounded-lg border-2 p-2 text-center ${isCurrent ? 'border-amber-400 bg-amber-500/15' : 'border-amber-400/20 bg-amber-500/5'}`}>
                          <p className="text-sm font-semibold text-amber-400">{ln.year}</p>
                          <p className={`font-serif text-lg font-bold ${isCurrent ? 'text-amber-400' : ''}`}>{displayGanZhi(ln.ganZhi)}</p>
                          <p className="text-[0.6rem] text-muted-foreground/70">{ln.age}세</p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {currentLiuNian && result.currentLiuYue.length > 0 && (
                <div>
                  <h3 className="break-keep mb-4 font-serif text-lg font-semibold">
                    올해의 달별 짧은 리듬 — {currentLiuNian.year}년
                  </h3>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                    {result.currentLiuYue.map((lm, i) => {
                      return (
                        <div key={i} className="rounded-lg border border-border bg-secondary/30 p-2 text-center">
                          <p className="text-xs text-muted-foreground">{lm.month}월</p>
                          <p className="font-serif text-lg font-bold">{displayGanZhi(lm.ganZhi)}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              <DeepReportSection section={findSection(8)} />

              <p className="break-keep text-sm text-muted-foreground/70">※ 대운수는 생년월시와 성별에 따라 계산된 운의 시작 시점을 기준으로 합니다.</p>
            </div>
            <ChapterGuideNext
              currentId="mars"
              closing={guides.luck.closing}
              label="종합 해석 이어서 보기"
              onClick={() => revealNextChapter(6)}
            />
          </ReportChapter>
          )}

          {openCount >= 8 && (
          <ReportChapter
            id="summary"
            n={8}
            title="종합 해석"
            guide={<ChapterGuideIntro guardianId="mercury" line={guides.summary.intro} expression="smile" />}
          >
            <div className="w-full min-w-0 space-y-6">
              <p className="saju-report-prose break-keep text-base leading-relaxed text-muted-foreground">
                앞에서 읽은 성향과 재물, 연애, 커리어, 건강, 대운을 한 흐름으로 잇습니다. 아래는 생활에서 바로 쓸 수 있는 종합 방향입니다.
              </p>

                  {integratedSolution && (
                    <div className="mt-10 w-full min-w-0 rounded-3xl border-2 border-green-500/40 bg-gradient-to-br from-green-500/5 via-emerald-500/5 to-transparent p-5 sm:p-8">
                      <div className="mb-4 flex min-w-0 items-center gap-3 border-b border-green-500/20 pb-4">
                        <CheckCircle2 className="size-6 shrink-0 text-green-500" />
                        <div className="min-w-0 flex-1">
                          <h4 className="break-keep font-serif text-lg font-bold text-green-500">{integratedSolution.title}</h4>
                          <p className="break-keep text-sm text-muted-foreground">생활에서 바로 쓸 수 있는 방향</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        {integratedSolution.items.map((item, i) => (
                          <div key={i} className="w-full min-w-0 rounded-xl border border-green-500/20 bg-background/40 p-4">
                            <p className="mb-1 text-base font-semibold text-foreground">{item.category} — {item.action}</p>
                            <p className="saju-report-prose break-keep text-base leading-relaxed text-muted-foreground">{cleanText(item.reason)}</p>
                          </div>
                        ))}
                      </div>
                      <p className="saju-report-prose break-keep mt-4 border-t border-green-500/20 pt-4 text-base italic leading-relaxed text-muted-foreground/80">{cleanText(integratedSolution.closing)}</p>
                    </div>
                  )}

              <div className="rounded-2xl border-2 border-green-500/40 bg-gradient-to-br from-green-500/5 via-emerald-500/5 to-transparent p-5 text-left">
                <CheckCircle2 className="mb-2 size-8 text-green-500" />
                <p className="mb-1 text-base font-bold text-green-500">모든 풀이를 완료하셨습니다</p>
                <p className="break-keep text-sm text-muted-foreground">PDF로 기기에 보관하거나 마이페이지에 저장해 다시 볼 수 있어요.</p>
              </div>

                  <ResultSaveActions
                    values={values}
                    result={result}
                    additional={additional}
                    onDownload={handleDownload}
                    onShare={handleShare}
                    onReset={onReset}
                  />
            </div>
          </ReportChapter>
          )}
        </div>
      </div>

      {/* PDF 인쇄 전용 전체 보고서 */}
      <div className="print-only hidden print:block">
        <PrintReport values={values} result={result} additional={additional} report={report} qaSection={qaSection} integratedSolution={integratedSolution} hook={hook} />
      </div>
    </section>
  )
}

function PrintReport({
  values,
  result,
  report,
  qaSection,
  integratedSolution,
  hook,
}: {
  values: SajuFormValues
  result: SajuResult
  additional: AdditionalAnswers
  report: ReportSection[]
  qaSection: ReturnType<typeof generateQASection> | null
  integratedSolution: IntegratedSolution
  hook: string
}) {
  return (
    <div className="px-8 py-10 text-white">
      <h1 className="mb-2 text-2xl font-bold">{values.name}님의 명리 운명 리포트</h1>
      <p className="mb-4 text-base italic text-gray-700">&ldquo;{hook}&rdquo;</p>
      <p className="mb-2 text-sm text-gray-600">
        출생일 {values.calendar === 'solar' ? '양력' : '음력'} {values.year}년 {values.month}월 {values.day}일 · {values.gender === 'male' ? '남성' : '여성'} · {values.region}
      </p>
      <p className="mb-6 text-sm text-gray-600">
        {values.hour >= 0
          ? result.appliedCityOffsetMin !== 0
            ? `입력 시각 ${formatClockTime(values.hour, values.minute ?? 0)} · 계산 시각 양력 ${result.calcSolar.year}년 ${result.calcSolar.month}월 ${result.calcSolar.day}일 ${formatClockTime(result.calcSolar.hour, result.calcSolar.minute)} · 시간대 ${shiChenLabel(result.calcSolar.hour, result.calcSolar.minute)}`
            : `출생시간 ${formatClockTime(values.hour, values.minute ?? 0)} · 시간대 ${shiChenLabel(result.calcSolar.hour, result.calcSolar.minute)}`
          : '출생시간 모름'}
      </p>

      <div className="mb-6 border border-gray-300 p-4">
        <h2 className="mb-2 font-bold">사주 원국</h2>
        <p className="text-sm">{result.pillars.map(p => `${p.name}: ${p.stemKr}${p.branchKr}`).join('  ')}</p>
        <p className="mt-1 text-xs text-gray-600">태원 {result.taiYuan} · 태식 {result.taiXi} · 명궁 {result.mingGong} · 신궁 {result.shenGong}</p>
      </div>

      {qaSection && (
        <div className="mb-6 border-2 border-gray-800 p-4">
          <h2 className="mb-2 font-bold">1:1 맞춤 풀이</h2>
          <p className="text-sm leading-relaxed whitespace-pre-line">{qaSection.answer}</p>
        </div>
      )}

      {report.map((section) => (
        <div key={section.step} className="card card-avoid mb-6 border-t-2 border-gray-800 pt-4">
          <h2 className="mb-1 text-lg font-bold">{section.step}. {section.title}</h2>
          <p className="mb-3 text-xs text-gray-500">{section.subtitle}</p>
          <p className="mb-2 text-sm font-semibold">목차: {section.toc.join(' · ')}</p>
          <p className="mb-3 text-sm leading-relaxed whitespace-pre-line">{section.intro}</p>
          <div className="mb-3 border-l-4 border-gray-800 bg-gray-100 p-3">
            <p className="text-sm font-semibold whitespace-pre-line">{section.highlight}</p>
          </div>
          <div className="mb-3 space-y-2">
            {section.episodes.map((ep, i) => (
              <div key={i} className="border border-gray-200 p-3">
                <p className="mb-1 text-sm font-bold">{ep.label}</p>
                <p className="text-sm leading-relaxed whitespace-pre-line">{ep.text}</p>
              </div>
            ))}
          </div>
          {section.insights && section.insights.length > 0 && (
            <div className="mb-3 border border-gray-300 bg-gray-50 p-3">
              <p className="mb-1 text-xs font-bold">핵심 통찰</p>
              {section.insights.map((insight, i) => (
                <p key={i} className="text-sm text-gray-700">• {insight}</p>
              ))}
            </div>
          )}
          <div className="mb-3 grid grid-cols-2 gap-2">
            <div className="border border-gray-200 p-2">
              <p className="text-xs font-bold">👁️ 내면의 시선</p>
              <p className="text-sm">{section.innerVsOuter.inner}</p>
            </div>
            <div className="border border-gray-200 p-2">
              <p className="text-xs font-bold">👥 타인의 시선</p>
              <p className="text-sm">{section.innerVsOuter.outer}</p>
            </div>
          </div>
          {section.innerVsOuter.gap && (
            <div className="mb-3 border-2 border-primary/30 bg-primary/5 p-3">
              <p className="mb-1 text-xs font-bold text-primary">⚖️ 자아 갭(Gap) 해법</p>
              <p className="text-sm leading-relaxed">{section.innerVsOuter.gap}</p>
            </div>
          )}
          <div className="mb-3 border border-gray-300 p-3">
            <p className="mb-1 text-xs font-bold">일상 에피소드</p>
            <p className="text-sm leading-relaxed whitespace-pre-line">{section.microScenario}</p>
          </div>
          <p className="border-t border-gray-300 pt-2 text-sm italic text-gray-600 whitespace-pre-line">{section.closing}</p>
        </div>
      ))}

      {integratedSolution && (
        <div className="card card-avoid mb-6 border-2 border-green-700 p-4">
          <h2 className="mb-2 text-lg font-bold text-green-700">{integratedSolution.title}</h2>
          {integratedSolution.items.map((item, i) => (
            <div key={i} className="mb-2 border border-gray-200 p-2">
              <p className="text-sm font-bold">{item.category} — {item.action}</p>
              <p className="text-xs text-gray-600">{item.reason}</p>
            </div>
          ))}
          <p className="text-sm italic text-gray-600 whitespace-pre-line">{integratedSolution.closing}</p>
        </div>
      )}

      <p className="mt-8 border-t-2 border-gray-800 pt-4 text-xs text-gray-500">※ 본 보고서는 전통 명리학 계산에 기반한 참고용 콘텐츠입니다.</p>
      <p className="mt-3 rounded-lg border border-gray-400 bg-gray-100 px-3 py-2 text-xs text-gray-700">
        사주는 정해진 운명이 아니라 나만의 궤도를 이해하고 더 나은 방향을 선택하기 위한 지도입니다. 운세에 삶을 맹신하기보다 삶의 주도권을 쥐고 지혜롭게 활용하세요.
      </p>
    </div>
  )
}

function getInteractionInterpretation(type: string): string {
  const interpretations: Record<string, string> = {
    '천간합': '판단의 결이 맞물리는 리듬입니다. 사람이 모이고 일이 연결되기 쉽습니다. 잘 쓰면 소개와 협업이 기회가 됩니다. 과하면 내 기준이 흐려져 사람 때문에 결정을 미룰 수 있습니다. 중요한 약속은 혼자 한 번 더 점검하면 관계가 짐이 되지 않습니다.',
    '천간충': '판단의 속도가 부딪히는 리듬입니다. 정체된 상황을 깨는 힘이 있지만 서두르면 관계와 계약이 거칠어질 수 있습니다. 큰 결정은 하루를 미루고 조건을 적으면 변화가 파괴가 되지 않습니다.',
    '지지육합': '생활의 리듬이 깊게 맞물리는 관계입니다. 사람과 일이 오래 얽히기 쉽습니다. 잘 쓰면 정이 쌓입니다. 과하면 거절이 어려워집니다. 함께하는 힘을 쓰되 선은 말로 남기는 편이 맞습니다.',
    '지지삼합': '여러 힘이 한 방향으로 모이는 리듬입니다. 큰 프로젝트나 큰 인연의 주제가 오를 수 있습니다. 반드시 큰 성공이 확정된다는 뜻은 아닙니다. 판이 커질 때 내 역할의 범위를 먼저 정하면 소모가 줄어듭니다.',
    '지지충': '생활의 속도가 정면으로 부딪히는 리듬입니다. 이사, 이직, 관계의 재조정처럼 움직임이 잦아질 수 있습니다. 이동이 반드시 이별이라는 뜻은 아닙니다. 그 해에는 거리를 조금 두고 일정을 나누는 것이 나를 지키는 방법입니다.',
    '지지형': '겉으로는 맞춰 가는 듯해도 속으로 긴장이 쌓이기 쉬운 리듬입니다. 작은 절차가 반복해서 꼬이거나 몸이 먼저 지칠 수 있습니다. 강제로 풀려 하지 말고 잠을 지키며 속도를 낮추는 편이 도움이 됩니다.',
    '지지해': '보이지 않는 곳에서 일이 어긋나기 쉬운 리듬입니다. 남의 일에 깊이 들어가거나 돈을 급히 빌려주면 피로가 커질 수 있습니다. 이 시기에는 내 일정과 내 숫자만 먼저 지키는 것이 현실적인 대응입니다.',
    '원진': '같은 관계에서 억울함이 반복되기 쉬운 리듬입니다. 특정 사람과 깊은 거래나 감정의 결투를 서두르지 않는 편이 나를 지킵니다. 패턴을 보면 거리를 조절할 수 있습니다.',
    '귀문관': '직관이 날카로워지는 리듬입니다. 예술 심리 상담처럼 마음을 다루는 일에서 힘이 날 수 있습니다. 예민함이 과하면 불안으로 번질 수 있으니 수면과 혼자만의 시간을 일정에 넣는 편이 맞습니다.',
  }
  return interpretations[type] || '이 리듬은 잘못이 아니라 반복되기 쉬운 거리입니다. 잘 쓰는 장면과 조심할 장면을 나누면 대응이 달라집니다.'
}
