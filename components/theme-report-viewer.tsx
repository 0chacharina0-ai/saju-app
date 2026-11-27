'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import Link from 'next/link'
import { Download, Lock, RotateCcw, ScrollText } from 'lucide-react'
import { cleanText, toMeaningParagraphs } from '@/lib/text-utils'
import { ZI_HOUR_BOUNDARY_NOTICE } from '@/lib/saju'
import type { ThemeDeepPage, ThemeDeepReport, ThemeDeepVisual } from '@/lib/theme-wealth-pages'
import { ThemePaywall } from '@/components/theme-paywall'
import { printDocument } from '@/lib/print-document'

const THEME_HEADLINE: Record<string, string> = {
  wealth: '재물·자산운',
  career: '커리어·성공운',
  study: '학업·성장운',
  love: '연애·결혼운',
  family: '가족·자녀운',
  health: '건강·생활운',
}

const THEME_SUBTITLE: Record<string, (name: string) => string> = {
  wealth: (name) => `${name}님의 사주가 보여주는 돈의 흐름`,
  career: (name) => `${name}님의 사주가 보여주는 일의 흐름`,
  study: (name) => `${name}님의 사주가 보여주는 배움의 흐름`,
  love: (name) => `${name.endsWith('님') ? name : `${name}님`}의 사주가 보여주는 관계의 흐름`,
  family: (name) => `${name}님의 사주가 보여주는 집안의 흐름`,
  health: (name) => `${name}님의 사주가 보여주는 생활의 흐름`,
}

const THEME_MID_PAYWALL: Record<string, { title: string; description: string }> = {
  wealth: {
    title: '당신의 재물 흐름을 더 자세히 확인해보세요',
    description:
      '돈이 들어오는 방식부터 돈이 새어나가는 패턴, 앞으로의 재물 흐름과 나에게 맞는 자산 전략까지 15개 챕터로 분석합니다.',
  },
  career: {
    title: '당신의 커리어 구조를 더 자세히 확인해보세요',
    description:
      '일할 때 드러나는 성향부터 조직에서의 역할, 앞으로의 성장 리듬과 나에게 맞는 커리어 전략까지 15개 챕터로 분석합니다.',
  },
  study: {
    title: '당신의 학업·성장 구조를 더 자세히 확인해보세요',
    description:
      '배우고 실력을 쌓는 리듬부터 시험의 타이밍, 앞으로의 성장 흐름과 나에게 맞는 학습 전략까지 15개 챕터로 분석합니다.',
  },
  love: {
    title: '당신의 연애와 결혼 구조를 더 자세히 확인해보세요',
    description:
      '내가 연애를 하는 방식부터 끌리는 사람과 오래 가는 사람, 연상과 동갑과 연하, 인연의 신호와 결혼 후 생활까지 이어서 분석합니다.',
  },
  family: {
    title: '당신의 가족 구조를 더 자세히 확인해보세요',
    description:
      '가족 안에서의 역할부터 부모와 자녀와의 거리, 앞으로의 집안 리듬과 나에게 맞는 관계 전략까지 15개 챕터로 분석합니다.',
  },
  health: {
    title: '당신의 생활 리듬을 더 자세히 확인해보세요',
    description:
      '활동과 휴식의 균형부터 하루의 리듬, 앞으로의 자기관리와 나에게 맞는 생활 전략까지 15개 챕터로 분석합니다.',
  },
}

function bodyParagraphs(body: string[]) {
  return body.flatMap((block) => toMeaningParagraphs(block)).filter(Boolean)
}

function scrollWindowToTop() {
  window.scrollTo(0, 0)
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
}

function ThemeReportVisual({
  visual,
  themeKey,
  page,
}: {
  visual: ThemeDeepVisual
  themeKey?: string
  page?: number
}) {
  const isLove = themeKey === 'love'

  if (visual.kind === 'portrait') {
    return (
      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-secondary/20 p-4 sm:p-5">
        {isLove ? (
          <p className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground">
            {page === 5 ? '외적인 인상' : '인연의 분위기'}
          </p>
        ) : null}
        <div className="flex justify-center">
          <img
            src={visual.src}
            alt={visual.alt}
            className={
              isLove
                ? 'aspect-[3/4] h-auto w-full max-w-[13.5rem] rounded-2xl object-cover object-top sm:max-w-[16rem]'
                : 'aspect-[3/4] h-auto w-full max-w-[16rem] rounded-2xl object-cover sm:max-w-[18rem]'
            }
          />
        </div>
        <p className="cosmic-prose mt-4 break-keep text-sm leading-relaxed text-muted-foreground sm:text-base">
          {cleanText(visual.caption)}
        </p>
      </div>
    )
  }

  if (visual.kind === 'facts') {
    const stackedProfile = isLove && (page === 4 || page === 12)
    const stackedCompare = isLove && page === 6

    if (stackedCompare) {
      return (
        <div className="mt-6 space-y-3">
          {visual.items.map((item) => {
            const parts = item.value.split(' | ').map((part) => part.trim()).filter(Boolean)
            return (
              <div
                key={`${item.label}-${item.value}`}
                className="rounded-2xl border border-border bg-secondary/20 px-4 py-4"
              >
                <p className="text-xs tracking-wider text-muted-foreground">{item.label}</p>
                {parts.map((part) => (
                  <p key={part} className="mt-3 break-keep text-base leading-relaxed text-foreground">
                    {cleanText(part)}
                  </p>
                ))}
              </div>
            )
          })}
        </div>
      )
    }

    if (stackedProfile) {
      return (
        <div className="mt-6 rounded-2xl border border-border bg-secondary/20 px-4 py-2 sm:px-5">
          {visual.items.map((item, index) => (
            <div
              key={`${item.label}-${item.value}`}
              className={`py-4 ${index > 0 ? 'border-t border-white/10' : ''}`}
            >
              <p className="text-xs tracking-wider text-muted-foreground">{item.label}</p>
              <p className="mt-1.5 break-keep text-base font-medium leading-relaxed text-foreground">
                {cleanText(item.value)}
              </p>
            </div>
          ))}
        </div>
      )
    }

    return (
      <div className={`mt-6 grid gap-3 ${isLove ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2'}`}>
        {visual.items.map((item) => (
          <div
            key={`${item.label}-${item.value}`}
            className="rounded-2xl border border-border bg-secondary/20 px-4 py-3"
          >
            <p className="text-xs tracking-wider text-muted-foreground">{item.label}</p>
            <p className="mt-1 break-keep text-base font-semibold leading-relaxed text-foreground">{cleanText(item.value)}</p>
          </div>
        ))}
      </div>
    )
  }

  const max = Math.max(1, ...visual.items.map((item) => item.value))
  return (
    <div className="mt-6 space-y-3 rounded-2xl border border-border bg-secondary/20 p-4 sm:p-5">
      {visual.items.map((item) => (
        <div key={item.label}>
          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
            <span className="break-keep text-foreground">{item.label}</span>
            <span className="shrink-0 break-keep text-muted-foreground">{item.tone}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-secondary/60">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.round((item.value / max) * 100)}%`, backgroundColor: item.color }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function ThemeReportPage({
  page,
  teaser,
  themeKey,
}: {
  page: ThemeDeepPage
  teaser?: boolean
  themeKey?: string
}) {
  const isLove = themeKey === 'love'
  const paragraphs = bodyParagraphs(page.body)
  const loveHeadlineTeaser = Boolean(isLove && teaser && page.page === 2)
  const previewParagraphs = teaser ? (loveHeadlineTeaser ? [] : paragraphs.slice(0, 1)) : paragraphs
  const compactHighlights = page.title.startsWith('PART 08') || page.title.startsWith('PART 13')
  const conclusionList = isLove && page.page === 13
  const teaserVisual =
    loveHeadlineTeaser
      ? undefined
      : teaser && page.visual?.kind === 'facts'
        ? { ...page.visual, items: page.visual.items.slice(0, 2) }
        : teaser
          ? undefined
          : page.visual
  const teaserHighlights = teaser || (isLove && page.page === 2)
    ? page.highlights?.slice(0, 1)
    : page.highlights

  return (
    <article
      id={`theme-part-${page.page}`}
      className={`relative border-t border-white/10 ${isLove ? 'py-8 sm:py-11' : 'py-10 sm:py-12'}`}
    >
      <p className="font-display text-xs font-semibold tracking-[0.35em] text-primary">
        {String(page.page).padStart(2, '0')}
      </p>
      <h3
        className={
          isLove
            ? 'mt-3 break-keep font-serif text-[1.2rem] font-semibold leading-snug text-foreground sm:text-xl'
            : 'cosmic-title mt-3 break-keep text-xl sm:text-2xl'
        }
      >
        {page.title}
      </h3>

      <div className="print-card mt-5 rounded-2xl border border-primary/30 bg-primary/10 p-4 sm:mt-6 sm:p-5">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">핵심 분석</p>
        <p className="mt-2 break-keep text-base leading-relaxed text-foreground">{cleanText(page.summary)}</p>
      </div>

      {teaserVisual && <ThemeReportVisual visual={teaserVisual} themeKey={themeKey} page={page.page} />}

      {teaserHighlights && teaserHighlights.length > 0 && (
        <ul
          className={`mt-5 grid gap-2 ${
            conclusionList
              ? 'grid-cols-1'
              : !teaser && compactHighlights
                ? 'grid-cols-1 sm:grid-cols-2'
                : 'grid-cols-1'
          }`}
        >
          {teaserHighlights.map((item, index) => (
            <li
              key={`${page.page}-${index}`}
              className="break-keep rounded-xl border border-border bg-secondary/20 px-4 py-3 text-base leading-relaxed text-foreground"
            >
              {conclusionList ? (
                <span className="flex gap-3">
                  <span className="font-display shrink-0 pt-0.5 text-xs font-semibold tracking-[0.2em] text-primary">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{cleanText(item)}</span>
                </span>
              ) : (
                cleanText(item)
              )}
            </li>
          ))}
        </ul>
      )}

      {previewParagraphs.length > 0 ? (
        <>
          <p className="mt-6 mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">상세 분석</p>
          <div className="cosmic-prose cosmic-reading-block">
            {previewParagraphs.map((paragraph) => (
              <p key={paragraph}>{cleanText(paragraph)}</p>
            ))}
          </div>
        </>
      ) : null}

      {!teaser && page.actions && page.actions.length > 0 && (
        <div className="mt-8 print-card rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 sm:p-5">
          <p className="text-base font-bold text-amber-400">실천 전략</p>
          <ul className="mt-3 space-y-3">
            {page.actions.map((item) => (
              <li key={item} className="break-keep text-base leading-relaxed text-foreground">
                {cleanText(item)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {teaser && (
        <div className="relative mt-4 no-print">
          <div className="pointer-events-none h-16 bg-gradient-to-b from-transparent to-[rgba(3,3,7,0.92)]" />
          <div className="flex min-h-11 items-center justify-center rounded-2xl border border-primary/30 bg-background/80 px-4 py-3 text-sm font-bold text-primary backdrop-blur-md">
            <Lock className="mr-2 size-4" /> 이 장의 나머지 분석은 전체 리포트에서 이어집니다
          </div>
        </div>
      )}
    </article>
  )
}

function LockedChapterCard({ page }: { page: ThemeDeepPage }) {
  return (
    <div className="cosmic-card flex items-start gap-3 px-4 py-3.5">
      <span className="font-display shrink-0 pt-0.5 text-xs font-semibold tracking-[0.2em] text-primary">
        {String(page.page).padStart(2, '0')}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="break-keep text-base font-semibold text-foreground">{page.title}</h3>
        <p className="mt-1 line-clamp-2 break-keep text-sm leading-relaxed text-muted-foreground">
          {cleanText(page.summary)}
        </p>
      </div>
      <Lock className="mt-0.5 size-4 shrink-0 text-primary" aria-label="잠금" />
    </div>
  )
}

export function ThemeReportViewer({
  report,
  themeTitle,
  paid,
  onPay,
  onReset,
  restorePart,
  onVisiblePart,
}: {
  report: ThemeDeepReport
  themeTitle: string
  paid: boolean
  onPay: () => void
  onReset: () => void
  restorePart?: number | null
  onVisiblePart?: (page: number) => void
}) {
  const headline = THEME_HEADLINE[report.themeKey] ?? themeTitle
  const subtitle = THEME_SUBTITLE[report.themeKey]?.(report.name) ?? `${report.name}님의 심층 리포트`
  const midPaywall = THEME_MID_PAYWALL[report.themeKey] ?? {
    title: '전체 리포트를 이어서 읽어보세요',
    description: '잠긴 장의 본문과 실천 전략까지 한 번에 열 수 있습니다.',
  }
  const fullChapter = report.pages.find((page) => page.page === 1)
  const lovePreview = report.themeKey === 'love'
  const teaserChapters = report.pages.filter((page) => (lovePreview ? page.page === 2 : page.page === 2 || page.page === 3))
  const lockedChapters = report.pages.filter((page) => page.page >= (lovePreview ? 3 : 4))
  const loveTimingHint = lovePreview
    ? report.pages.find((page) => page.page === 2)?.highlights?.[1]
    : undefined

  const ignorePartSaveUntil = useRef(0)

  useLayoutEffect(() => {
    if (restorePart && restorePart > 1) {
      ignorePartSaveUntil.current = Date.now() + 900
      const target = document.getElementById(`theme-part-${restorePart}`)
      if (target) {
        target.scrollIntoView({ block: 'start' })
        return
      }
    }
    scrollWindowToTop()
    const frame = window.requestAnimationFrame(() => scrollWindowToTop())
    return () => window.cancelAnimationFrame(frame)
  }, [report, paid, restorePart])

  useEffect(() => {
    if (!onVisiblePart) return
    let last = restorePart ?? 0
    const onScroll = () => {
      if (Date.now() < ignorePartSaveUntil.current) return
      let current = report.pages[0]?.page ?? 1
      for (const page of report.pages) {
        const el = document.getElementById(`theme-part-${page.page}`)
        if (!el) continue
        if (el.getBoundingClientRect().top <= 160) current = page.page
      }
      if (current === last) return
      last = current
      onVisiblePart(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [onVisiblePart, report.pages, restorePart])

  return (
    <main className="cosmic-bg print-report">
      <section className="cosmic-section mx-auto max-w-2xl">
        <header className="cosmic-header cosmic-anim mb-2 sm:mb-4">
          <span className="cosmic-eyebrow">심층 리포트</span>
          <h2 className="cosmic-title break-keep">{headline}</h2>
          <p className="cosmic-subtitle">
            {subtitle}
          </p>
          {report.themeKey === 'love' && (
            <p className="mt-3 break-keep text-sm leading-relaxed text-muted-foreground">
              계산 기준 {report.hourUnknown ? '출생시간 모름 · 시주 미상' : report.timeStandard === 'lmt' ? '진태양시(해당 지역 보정)' : '한국 표준시'}
            </p>
          )}
          {report.themeKey === 'love' && report.ziHourBoundary && (
            <p className="mt-2 break-keep text-sm leading-relaxed text-primary/90">
              {ZI_HOUR_BOUNDARY_NOTICE}
            </p>
          )}
          {report.themeKey === 'health' && (
            <p className="cosmic-prose mt-4 break-keep text-sm leading-relaxed text-muted-foreground">
              본 콘텐츠는 전통 명리학을 바탕으로 생활습관과 자기관리 방향을 살펴보는 콘텐츠이며 의학적 진단이나 치료를 대신하지 않습니다.
            </p>
          )}
        </header>

        {paid ? (
          <>
            {report.pages.map((page) => (
              <ThemeReportPage key={page.page} page={page} themeKey={report.themeKey} />
            ))}
            {report.classic && report.themeKey !== 'love' && report.themeKey !== 'wealth' && (
              <section className="border-t border-white/10 py-10 sm:py-12">
                <p className="font-display text-xs font-semibold tracking-[0.35em] text-primary">결론</p>
                <h3 className="cosmic-title mt-3 break-keep text-xl sm:text-2xl">테마별 핵심 정리</h3>
                <div className="mt-6 space-y-5">
                  {report.classic.sections.map((section) => (
                    <div key={section.title} className="print-card rounded-2xl border border-border bg-secondary/20 p-5">
                      <p className="break-keep text-base font-semibold text-foreground">{section.title}</p>
                      <p className="break-keep mt-3 text-sm italic leading-relaxed text-muted-foreground/80">
                        {cleanText(section.closing)}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="cosmic-prose mt-6 break-keep text-base leading-relaxed text-foreground/90">
                  {cleanText(report.classic.closing)}
                </p>
              </section>
            )}
          </>
        ) : (
          <>
            {fullChapter && <ThemeReportPage page={fullChapter} themeKey={report.themeKey} />}
            {teaserChapters.map((page) => (
              <ThemeReportPage key={page.page} page={page} teaser themeKey={report.themeKey} />
            ))}
            {loveTimingHint ? (
              <p className="mt-6 break-keep rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-base leading-relaxed text-foreground">
                {cleanText(loveTimingHint)}
              </p>
            ) : null}
            <ThemePaywall
              headline={headline}
              title={midPaywall.title}
              description={midPaywall.description}
              onPay={onPay}
            />
            <div className="mt-8 space-y-2">
              <p className="mb-3 text-sm font-semibold tracking-wider text-muted-foreground">전체 챕터 구성</p>
              {lockedChapters.map((page) => (
                <LockedChapterCard key={page.page} page={page} />
              ))}
            </div>
            <ThemePaywall
              headline={headline}
              title={`${report.pages.length}개 챕터 전체를 이어서 읽어보세요`}
              description="잠긴 장의 본문과 실천 전략까지 한 번에 열 수 있습니다."
              onPay={onPay}
              showReset
              onReset={onReset}
            />
          </>
        )}

        {report.themeKey === 'love' ? (
          <p className="mt-10 break-keep text-sm leading-relaxed text-muted-foreground">
            이 리포트는 참고용이며 결혼이나 이별을 날짜로 확정하지 않습니다.
          </p>
        ) : null}

        {paid && (
          <div className="no-print mt-8 mb-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={printDocument} className="cosmic-btn-secondary min-h-12 flex-1">
              <Download className="size-4" /> PDF로 저장하기
            </button>
            <Link href="/checkout" className="cosmic-btn-secondary min-h-12 flex-1">
              <ScrollText className="size-4" /> 정통사주 보러가기
            </Link>
            <button type="button" onClick={onReset} className="cosmic-btn-secondary min-h-12 flex-1">
              <RotateCcw className="size-4" /> 다시 분석하기
            </button>
          </div>
        )}
      </section>
    </main>
  )
}
