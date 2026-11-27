'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Calendar, Clock, User as User2, Venus, Mars, Sparkles, Coins, Briefcase, Heart, Activity, Brain, Lock, ChevronRight, Download, RotateCcw, BookOpen, Home } from 'lucide-react'
import { calculateSaju, isZiHourBoundary, parseClockTime } from '@/lib/saju'
import { BirthClockFields, BIRTH_CLOCK_ERROR } from '@/components/birth-clock-fields'
import { generateThemeReport, type ThemeReport, type ThemeReportSection } from '@/lib/theme-report'
import { buildWealthDeepPages, type ThemeDeepReport } from '@/lib/theme-wealth-pages'
import { buildCareerDeepPages } from '@/lib/theme-career-pages'
import { buildLoveDeepPages } from '@/lib/theme-love-pages'
import { buildFamilyDeepPages } from '@/lib/theme-family-pages'
import { buildHealthDeepPages } from '@/lib/theme-health-pages'
import { buildStudyDeepPages } from '@/lib/theme-study-pages'
import { ThemeReportViewer } from '@/components/theme-report-viewer'
import { ThemePaywall } from '@/components/theme-paywall'
import { BirthRegionPicker } from '@/components/birth-region-picker'
import {
  HOUR_REGION_HINT_KNOWN,
  HOUR_REGION_HINT_UNKNOWN,
  useBirthRegionInput,
} from '@/components/use-birth-region-input'
import { LOVE_STATUS_OPTIONS, type LoveStatus } from '@/lib/subscription-focus'
import { MBTI_DATA, MBTI_LIST, type MBTIType } from '@/lib/mbti-data'
import { cleanText } from '@/lib/text-utils'
import { printDocument } from '@/lib/print-document'
import { clearThemeDraft, readThemeDraft, writeThemeDraft, type ThemeDraft } from '@/lib/fortune-session'

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 100 }, (_, i) => CURRENT_YEAR - i)
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)

const selectClass = 'cosmic-select'
const labelClass = 'cosmic-label'

const SCORE_COLORS = (s: number) => s >= 80 ? 'text-emerald-400' : s >= 65 ? 'text-amber-400' : 'text-rose-400'
const SCORE_BG = (s: number) => s >= 80 ? 'from-emerald-500 to-green-500' : s >= 65 ? 'from-amber-500 to-yellow-500' : 'from-rose-500 to-red-500'

const THEME_CONFIG: Record<ThemeReport['themeKey'], { title: string; icon: typeof Coins; desc: string }> = {
  wealth: { title: '재물운', icon: Coins, desc: '돈 버는 방식, 손재 위험 시기, 축재 전략, 부의 최대치' },
  career: { title: '커리어운', icon: Briefcase, desc: '조직 vs 사업 적성, 승진·독립 시기, 평생 업' },
  study: { title: '학업·성장운', icon: BookOpen, desc: '학습 기질, 시험과 성장의 타이밍, 실력을 쌓는 리듬' },
  love: { title: '연애·결혼운', icon: Heart, desc: '나의 연애 방식, 끌리는 사람과 오래 가는 사람, 연상과 동갑과 연하, 결혼 후 생활' },
  family: { title: '가족·자녀운', icon: Home, desc: '가족 안에서의 자리, 자녀 인연, 집 안의 흐름' },
  health: { title: '건강·생활운', icon: Activity, desc: '생활 리듬, 기력이 소모되는 패턴, 몸을 지키는 방식' },
}

const THEME_KEY_CARDS: Record<ThemeReport['themeKey'], { title: string; items: string[] }> = {
  wealth: {
    title: '이 리포트에서 알 수 있는 핵심 3가지',
    items: [
      '타고난 재물 그릇과 평생 소득 최대치 분석',
      '손재수(돈이 새어나가는 시기)와 축적 전략',
      '나에게 맞는 부의 창출 방식 (투자 vs 사업 vs 정직한 노동)',
    ],
  },
  career: {
    title: '커리어 & 성공 로드맵에서 알 수 있는 핵심 3가지',
    items: [
      '일할 때 드러나는 성향과 성과가 인정으로 바뀌는 방식',
      '이직, 승진, 역할 변경이 의미 있는 타이밍',
      '조직에서 맡기 쉬운 역할과 장기 커리어 전략',
    ],
  },
  study: {
    title: '이 리포트에서 알 수 있는 핵심 3가지',
    items: [
      '배우고 실력을 쌓는 나만의 리듬',
      '시험과 성장이 열리는 타이밍',
      '집중이 잘 되는 환경과 무너지는 패턴',
    ],
  },
  love: {
    title: '이 리포트에서 알 수 있는 핵심 3가지',
    items: [
      '내가 사랑을 시작하는 방식과 초반에 끌리는 사람',
      '오래 가는 사람과 배우자 상 그리고 연상, 동갑, 연하의 차이',
      '인연을 알아보는 신호와 결혼 후 생활에서 중요한 것',
    ],
  },
  family: {
    title: '이 리포트에서 알 수 있는 핵심 3가지',
    items: [
      '가족 안에서 내가 서는 자리',
      '자녀·아랫사람과의 거리와 돌봄의 결',
      '집 안의 긴장과 조화가 반복되는 패턴',
    ],
  },
  health: {
    title: '이 리포트에서 알 수 있는 핵심 3가지',
    items: [
      '생활 리듬과 기력이 소모되는 패턴',
      '주의하면 좋은 몸과 마음의 고비 시기',
      '일상에 맞출 수 있는 건강 관리 방향',
    ],
  },
}

const KEYWORD_COLORS = ['bg-amber-500/15 text-amber-400 border-amber-500/30', 'bg-sky-500/15 text-sky-400 border-sky-500/30', 'bg-rose-500/15 text-rose-400 border-rose-500/30']

function ThemeSection({ section, index, blurred }: { section: ThemeReportSection; index: number; blurred?: boolean }) {
  return (
    <div className={`relative mt-8 rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/5 via-accent/5 to-transparent p-6 sm:p-8 ${blurred ? 'select-none' : ''}`}>
      <div className={`mb-5 flex items-center gap-3 border-b border-border pb-4 ${blurred ? 'blur-sm' : ''}`}>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/10 font-serif text-lg font-bold text-primary">{index + 1}</div>
        <h4 className="break-keep flex-1 font-serif text-lg font-bold">{section.title}</h4>
      </div>

      <div className={blurred ? 'blur-sm' : ''}>
        {section.keywords.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {section.keywords.map((kw, i) => (
              <span key={i} className={`break-keep rounded-full border px-3 py-1 text-xs font-bold ${KEYWORD_COLORS[i % KEYWORD_COLORS.length]}`}>{kw}</span>
            ))}
          </div>
        )}

        <div className="space-y-4">
          {section.paragraphs.map((para, i) => (
            <p key={i} className="break-keep text-sm leading-relaxed text-foreground/85 whitespace-pre-line">{cleanText(para)}</p>
          ))}
        </div>

        <p className="break-keep mt-5 border-t border-border pt-4 text-sm italic leading-relaxed text-muted-foreground/80">{cleanText(section.closing)}</p>
      </div>

      {blurred && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex items-center gap-2 rounded-full border border-primary/40 bg-background/90 px-6 py-3 text-sm font-bold text-primary backdrop-blur-md">
            <Lock className="size-4" /> 결제 후 열람
          </div>
        </div>
      )}
    </div>
  )
}

function classicForDeep(
  themeKey: ThemeReport['themeKey'],
  name: string,
  result: ReturnType<typeof calculateSaju>,
  mbti: MBTIType | null,
): ThemeReport | undefined {
  const classic = generateThemeReport(themeKey, name, result, mbti)
  if (classic.closing.includes('다음 단계')) return undefined
  return classic
}

export function ThemeForm({ themeKey }: { themeKey: ThemeReport['themeKey'] }) {
  const config = THEME_CONFIG[themeKey]
  const Icon = config.icon

  const [name, setName] = useState('')
  const [year, setYear] = useState(1995)
  const [month, setMonth] = useState(1)
  const [day, setDay] = useState(1)
  const [hourText, setHourText] = useState('')
  const [minuteText, setMinuteText] = useState('')
  const [timeError, setTimeError] = useState('')
  const [hourUnknown, setHourUnknown] = useState(false)
  const [calendar, setCalendar] = useState<'solar' | 'lunar' | 'lunar-leap'>('solar')
  const [gender, setGender] = useState<'male' | 'female'>('male')
  const birthRegion = useBirthRegionInput()
  const [mbti, setMbti] = useState<MBTIType | ''>('')
  const [loveFocus, setLoveFocus] = useState<LoveStatus | ''>('')
  const [loveFocusError, setLoveFocusError] = useState('')
  const [timeStandard, setTimeStandard] = useState<'kst' | 'lmt'>('kst')
  const [nameHint, setNameHint] = useState('')
  const nameWrapRef = useRef<HTMLDivElement>(null)
  const nameInputRef = useRef<HTMLInputElement>(null)
  const timeWrapRef = useRef<HTMLDivElement>(null)
  const loveFocusWrapRef = useRef<HTMLDivElement>(null)
  const [reportState, setReportState] = useState<{ report: ThemeReport; name: string } | null>(null)
  const [deepReport, setDeepReport] = useState<ThemeDeepReport | null>(null)
  const [paid, setPaid] = useState(false)
  const [restorePart, setRestorePart] = useState<number | null>(null)

  const parsedTime = parseClockTime(hourText, minuteText)

  const currentDraft = (unlocked: boolean, part: number): ThemeDraft => ({
    v: 1,
    name,
    year,
    month,
    day,
    hourText,
    minuteText,
    hourUnknown,
    calendar,
    gender,
    regionName: birthRegion.regionName,
    cityOffsetMin: birthRegion.cityOffsetMin,
    timeStandard,
    mbti,
    loveFocus,
    unlocked,
    part,
  })

  const openDeepReport = (
    draft: Omit<ThemeDraft, 'v' | 'unlocked' | 'part'> & { unlocked?: boolean; part?: number },
  ) => {
    let hour = -1
    let minute = 0
    if (!draft.hourUnknown) {
      const parsed = parseClockTime(draft.hourText, draft.minuteText)
      if (!parsed) return false
      hour = parsed.hour
      minute = parsed.minute
    }
    const loveStatus = LOVE_STATUS_OPTIONS.some((item) => item.key === draft.loveFocus)
      ? (draft.loveFocus as LoveStatus)
      : ''
    if (themeKey === 'love' && !loveStatus) return false
    const loveStandard = draft.timeStandard === 'lmt' ? 'lmt' : 'kst'
    const cityOffsetMin =
      themeKey === 'love'
        ? !draft.hourUnknown && loveStandard === 'lmt'
          ? draft.cityOffsetMin
          : 0
        : draft.cityOffsetMin
    const result = calculateSaju({
      year: draft.year,
      month: draft.month,
      day: draft.day,
      hour,
      minute,
      calendar: draft.calendar,
      cityOffsetMin,
      gender: draft.gender,
    })
    const displayName = draft.name.trim() || (themeKey === 'love' ? '회원님' : '무명')
    const mbtiValue = (MBTI_LIST as readonly string[]).includes(draft.mbti) ? (draft.mbti as MBTIType) : null
    if (themeKey === 'wealth') {
      setDeepReport({
        themeKey: 'wealth',
        name: displayName,
        pages: buildWealthDeepPages(result, displayName, draft.hourUnknown),
      })
    } else if (themeKey === 'career') {
      setDeepReport({
        themeKey: 'career',
        name: displayName,
        pages: buildCareerDeepPages(result, displayName, draft.hourUnknown, draft.gender),
        classic: classicForDeep('career', displayName, result, null),
      })
    } else if (themeKey === 'love') {
      if (!loveStatus) return false
      setDeepReport({
        themeKey: 'love',
        name: displayName,
        pages: buildLoveDeepPages(result, displayName, draft.hourUnknown, draft.gender, mbtiValue, loveStatus),
        classic: classicForDeep('love', displayName, result, mbtiValue),
        timeStandard: loveStandard,
        ziHourBoundary: !draft.hourUnknown && isZiHourBoundary(hour, minute),
        hourUnknown: draft.hourUnknown,
      })
    } else if (themeKey === 'study') {
      setDeepReport({
        themeKey: 'study',
        name: displayName,
        pages: buildStudyDeepPages(result, displayName, draft.hourUnknown, draft.gender),
        classic: classicForDeep('study', displayName, result, null),
      })
    } else if (themeKey === 'family') {
      setDeepReport({
        themeKey: 'family',
        name: displayName,
        pages: buildFamilyDeepPages(result, displayName, draft.hourUnknown, draft.gender),
      })
    } else if (themeKey === 'health') {
      setDeepReport({
        themeKey: 'health',
        name: displayName,
        pages: buildHealthDeepPages(result, displayName, draft.hourUnknown, draft.gender),
        classic: classicForDeep('health', displayName, result, null),
      })
    } else {
      return false
    }
    setPaid(Boolean(draft.unlocked))
    setRestorePart(typeof draft.part === 'number' && draft.part > 0 ? draft.part : 1)
    return true
  }

  useEffect(() => {
    const saved = readThemeDraft(themeKey)
    if (saved) {
      setName(saved.name)
      setYear(saved.year)
      setMonth(saved.month)
      setDay(saved.day)
      setHourText(saved.hourText)
      setMinuteText(saved.minuteText)
      setHourUnknown(saved.hourUnknown)
      setCalendar(saved.calendar)
      setGender(saved.gender)
      setMbti((MBTI_LIST as readonly string[]).includes(saved.mbti) ? (saved.mbti as MBTIType) : '')
      setLoveFocus(LOVE_STATUS_OPTIONS.some((item) => item.key === saved.loveFocus) ? (saved.loveFocus as LoveStatus) : '')
      birthRegion.hydrate(saved.regionName, saved.cityOffsetMin)
      setTimeStandard(saved.timeStandard === 'lmt' ? 'lmt' : 'kst')
      openDeepReport(saved)
    }
    // Restore once when entering this theme page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeKey])

  const revealLoveField = (wrap: HTMLElement | null, focusEl?: HTMLElement | null) => {
    wrap?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    if (!focusEl) return
    window.setTimeout(() => {
      focusEl.focus({ preventScroll: true })
    }, 320)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTimeError('')
    setLoveFocusError('')
    if (themeKey === 'love') {
      setNameHint('')
      if (!name.trim()) {
        setNameHint('이름을 먼저 입력해주세요.')
        revealLoveField(nameWrapRef.current, nameInputRef.current)
        return
      }
    }
    let hour = -1
    let minute = 0
    if (!hourUnknown) {
      const parsed = parseClockTime(hourText, minuteText)
      if (!parsed) {
        setTimeError(BIRTH_CLOCK_ERROR)
        if (themeKey === 'love') {
          const hourInput = document.getElementById('theme-birth-hour')
          revealLoveField(timeWrapRef.current, hourInput)
        }
        return
      }
      hour = parsed.hour
      minute = parsed.minute
    }
    if (themeKey === 'love' && !loveFocus) {
      setLoveFocusError('지금 관계의 자리를 하나 골라 주세요.')
      revealLoveField(loveFocusWrapRef.current)
      return
    }
    if (birthRegion.blockIfInvalid(hourUnknown)) return
    const submittedDraft = currentDraft(false, 1)
    const opened = openDeepReport(submittedDraft)
    if (!opened) {
      const cityOffsetMin =
        themeKey === 'love'
          ? !hourUnknown && timeStandard === 'lmt'
            ? birthRegion.cityOffsetMin
            : 0
          : birthRegion.cityOffsetMin
      const result = calculateSaju({
        year,
        month,
        day,
        hour,
        minute,
        calendar,
        cityOffsetMin,
        gender,
      })
      setReportState({ report: generateThemeReport(themeKey, name.trim() || '무명', result, null), name: name.trim() || '무명' })
      return
    }
    writeThemeDraft(themeKey, submittedDraft)
    window.scrollTo(0, 0)
  }

  if (deepReport) {
    return (
      <ThemeReportViewer
        report={deepReport}
        themeTitle={config.title}
        paid={paid}
        restorePart={restorePart}
        onVisiblePart={(part) => {
          const saved = readThemeDraft(themeKey)
          if (!saved) return
          if (saved.part === part) return
          writeThemeDraft(themeKey, { ...saved, part, unlocked: paid })
        }}
        onPay={() => {
          setPaid(true)
          const saved = readThemeDraft(themeKey) ?? currentDraft(true, restorePart ?? 1)
          writeThemeDraft(themeKey, { ...saved, unlocked: true })
        }}
        onReset={() => {
          clearThemeDraft(themeKey)
          setDeepReport(null)
          setPaid(false)
          setRestorePart(null)
          window.scrollTo(0, 0)
        }}
      />
    )
  }

  if (reportState) {
    const halfSections = Math.ceil(reportState.report.sections.length / 2)
    return (
      <main className="cosmic-bg print-report">
        <section className="mx-auto max-w-4xl px-6 pb-28 pt-4 sm:px-8">
        <div className="cosmic-card cosmic-card-lg cosmic-anim p-6 sm:p-10">
          <header className="mb-8 border-b border-border pb-6 text-center">
            <Icon className="cosmic-icon text-primary" style={{ width: '3rem', height: '3rem' }} />
            <p className="mt-2 font-display text-xs font-semibold tracking-[0.35em] text-gradient uppercase">Theme Report</p>
            <h2 className="cosmic-title mt-2">{reportState.name}님의 {config.title}</h2>
          </header>

          {/* Total score - always visible */}
          <div className="cosmic-result-section mb-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">종합 점수</p>
            <p className={`mt-2 text-4xl font-bold ${SCORE_COLORS(reportState.report.totalScore)}`}>{reportState.report.totalScore}<span className="text-xl">점</span></p>
          </div>

          {/* MBTI x Saju visual card (love theme only) - always visible */}
          {themeKey === 'love' && reportState.report.mbti && reportState.report.dayMasterStemKr && (
            <div className="cosmic-result-section mb-6" style={{ borderColor: 'oklch(0.65 0.18 25 / 30%)' }}>
              <div className="mb-3 flex items-center gap-2">
                <Brain className="size-5 text-rose-400" />
                <p className="text-xs font-bold uppercase tracking-wider text-rose-400">사주 x MBTI 애정 성향 분석</p>
              </div>
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-stretch">
                <div className="flex flex-1 items-center gap-3 rounded-xl border border-primary/30 bg-primary/10 p-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/15 font-serif text-xl font-bold text-primary">{reportState.report.dayMasterStemKr.charAt(0)}</div>
                  <div>
                    <p className="text-xs text-muted-foreground">내 사주 일간 캐릭터</p>
                    <p className="text-sm font-bold text-foreground">{reportState.report.dayMasterStemKr}</p>
                  </div>
                </div>
                <div className="flex items-center justify-center text-2xl font-bold text-primary/50">×</div>
                <div className="flex flex-1 items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 font-display text-sm font-bold text-rose-400">{reportState.report.mbti}</div>
                  <div>
                    <p className="text-xs text-muted-foreground">내 MBTI</p>
                    <p className="text-sm font-bold text-foreground">{MBTI_DATA[reportState.report.mbti].label}</p>
                  </div>
                </div>
              </div>
              <p className="mt-3 break-keep text-center text-xs text-muted-foreground">{reportState.report.dayMasterStemKr} 일간의 본질 기운 × {reportState.report.mbti} 표현 방식 = 당신만의 애착 체질</p>
            </div>
          )}

          {/* First section as preview - always visible */}
          <ThemeSection section={reportState.report.sections[0]} index={0} />

          {!paid ? (
            <>
              {/* Blurred remaining sections */}
              <div className="relative space-y-4">
                {reportState.report.sections.slice(1).map((s, i) => (
                  <ThemeSection key={i + 1} section={s} index={i + 1} blurred />
                ))}
              </div>

              <ThemePaywall
                headline={config.title}
                onPay={() => setPaid(true)}
              />
            </>
          ) : (
            <>
              {/* Paid: full content */}
              <div className="mb-6 flex items-center justify-center gap-2 rounded-full border border-green-500/40 bg-green-500/10 px-4 py-2 text-center text-sm font-medium text-green-400">
                전체 리포트가 열렸습니다.
              </div>

              {/* Remaining sections */}
              {reportState.report.sections.slice(1).map((s, i) => (
                <ThemeSection key={i + 1} section={s} index={i + 1} />
              ))}

              {/* Action guide */}
              <div className="cosmic-result-section mt-8" style={{ borderColor: 'oklch(0.75 0.12 85 / 30%)' }}>
                <p className="mb-4 text-sm font-bold text-amber-400">실전 행동 가이드</p>
                <div className="space-y-3">
                  {reportState.report.actionGuide.map((guide, i) => (
                    <div key={i} className="rounded-xl border border-border bg-secondary/20 p-4">
                      <p className="mb-2 text-sm font-bold text-foreground">{guide.label}</p>
                      <div className="flex flex-wrap gap-2">
                        {guide.items.map((item, j) => (
                          <span key={j} className="break-keep rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{item}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <p className="break-keep mt-6 text-sm leading-relaxed text-muted-foreground">{cleanText(reportState.report.closing)}</p>

              <div className="no-print mt-8 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={printDocument} className="cosmic-btn-secondary">
                  <Download className="size-4" /> PDF로 저장
                </button>
                <button onClick={() => { clearThemeDraft(themeKey); setReportState(null); setPaid(false) }} className="cosmic-btn-secondary">
                  <RotateCcw className="size-4" /> 다시 분석하기
                </button>
              </div>
            </>
          )}
        </div>
        </section>
      </main>
    )
  }

  return (
    <main className="cosmic-bg">
      <section className="cosmic-section mx-auto max-w-2xl scroll-mt-20">
      <div className="cosmic-header cosmic-anim mb-12">
        <Icon className="cosmic-icon text-primary" />
        <span className="cosmic-eyebrow">Theme Report</span>
        <h2 className="cosmic-title">{config.title}</h2>
        <p className="cosmic-subtitle">{config.desc}</p>
      </div>

      <form onSubmit={handleSubmit} className="cosmic-card cosmic-anim cosmic-anim-1 p-6 sm:p-8">
        <div ref={nameWrapRef} className="mb-6 scroll-mt-24">
          <label className={labelClass} htmlFor="theme-report-name"><User2 className="size-4" /> 이름</label>
          <input
            id="theme-report-name"
            ref={nameInputRef}
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (nameHint) setNameHint('')
            }}
            placeholder="이름"
            className="cosmic-input"
            aria-invalid={themeKey === 'love' && Boolean(nameHint)}
            aria-describedby={themeKey === 'love' && nameHint ? 'theme-report-name-hint' : undefined}
          />
          {themeKey === 'love' && nameHint ? (
            <p id="theme-report-name-hint" className="mt-2 break-keep text-sm leading-relaxed text-muted-foreground">
              {nameHint}
            </p>
          ) : null}
        </div>

        <div className="mb-6">
          <span className={labelClass}><Calendar className="size-4" /> 생년월일</span>
          <div className="mb-3 grid grid-cols-3 gap-2">
            {([
              ['solar', '양력'],
              ['lunar', '음력'],
              ['lunar-leap', '음력 윤달'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setCalendar(value)}
                aria-pressed={calendar === value}
                className={`rounded-lg border px-2 py-2 text-sm transition-colors ${calendar === value ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <select aria-label="연도" value={year} onChange={(e) => setYear(Number(e.target.value))} className={selectClass}>{YEARS.map((y) => <option key={y} value={y}>{y}년</option>)}</select>
            <select aria-label="월" value={month} onChange={(e) => setMonth(Number(e.target.value))} className={selectClass}>{MONTHS.map((m) => <option key={m} value={m}>{m}월</option>)}</select>
            <select aria-label="일" value={day} onChange={(e) => setDay(Number(e.target.value))} className={selectClass}>{DAYS.map((d) => <option key={d} value={d}>{d}일</option>)}</select>
          </div>
        </div>

        <div ref={timeWrapRef} className="mb-6 scroll-mt-24">
          <span className={labelClass}><Clock className="size-4" /> 출생 시간</span>
          <BirthClockFields
            hourText={hourText}
            minuteText={minuteText}
            onHourText={(value) => {
              setHourText(value)
              setTimeError('')
            }}
            onMinuteText={(value) => {
              setMinuteText(value)
              setTimeError('')
            }}
            unknown={hourUnknown}
            onUnknownChange={(checked) => {
              setHourUnknown(checked)
              setTimeError('')
              if (checked) birthRegion.clearTriedSubmit()
            }}
            error={timeError}
            idPrefix="theme-birth"
            hint={hourUnknown ? HOUR_REGION_HINT_UNKNOWN : HOUR_REGION_HINT_KNOWN}
          />
        </div>

        <div className="mb-6">
          <span className={labelClass}>성별</span>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setGender('male')} aria-pressed={gender === 'male'} data-active={gender === 'male'} className="cosmic-toggle"><Mars className="size-4" /> 남성</button>
            <button type="button" onClick={() => setGender('female')} aria-pressed={gender === 'female'} data-active={gender === 'female'} className="cosmic-toggle"><Venus className="size-4" /> 여성</button>
          </div>
        </div>

        <BirthRegionPicker {...birthRegion.pickerProps(parsedTime ? parsedTime.hour : -1, hourUnknown, false, parsedTime?.minute ?? 0)} />

        {themeKey === 'love' && !hourUnknown && (
          <div className="mb-6">
            <span className={labelClass}>시간 기준</span>
            <p className="mb-3 break-keep text-sm leading-relaxed text-muted-foreground">
              기본은 한국 표준시입니다. 진태양시는 선택한 지역의 보정 분을 원국 계산에 넣습니다.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setTimeStandard('kst')} aria-pressed={timeStandard === 'kst'} data-active={timeStandard === 'kst'} className="cosmic-toggle">한국 표준시</button>
              <button type="button" onClick={() => setTimeStandard('lmt')} aria-pressed={timeStandard === 'lmt'} data-active={timeStandard === 'lmt'} className="cosmic-toggle">진태양시</button>
            </div>
          </div>
        )}

        {themeKey === 'love' && (
          <div ref={loveFocusWrapRef} className="mb-6 scroll-mt-24">
            <span className={labelClass}>지금 관계의 자리</span>
            <p className="mb-3 break-keep text-sm leading-relaxed text-muted-foreground">
              솔로인지 연애 중인지 결혼을 앞두고 있는지에 따라 올해의 공기를 다르게 읽습니다.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {LOVE_STATUS_OPTIONS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setLoveFocus(item.key)
                    setLoveFocusError('')
                  }}
                  aria-pressed={loveFocus === item.key}
                  data-active={loveFocus === item.key}
                  className="cosmic-toggle min-h-11 justify-start px-4 text-left"
                >
                  {item.label}
                </button>
              ))}
            </div>
            {loveFocusError && <p className="mt-2 break-keep text-sm text-rose-400">{loveFocusError}</p>}
          </div>
        )}

        {themeKey === 'love' && (
          <div className="mb-8 rounded-xl border p-4" style={{ borderColor: 'oklch(0.65 0.18 25 / 25%)', background: 'oklch(0.65 0.18 25 / 5%)' }}>
            <label className={labelClass}><Brain className="size-4 text-rose-400" /> 내 MBTI <span className="text-xs font-normal text-muted-foreground/60">(사주 x MBTI 결합 분석에 사용)</span></label>
            <select value={mbti} onChange={(e) => setMbti(e.target.value as MBTIType | '')} className={selectClass}>
              <option value="">MBTI 선택 (선택)</option>
              {MBTI_LIST.map((t) => <option key={t} value={t}>{t} — {MBTI_DATA[t].label}</option>)}
            </select>
            {mbti && (
              <p className="mt-2 break-keep text-xs text-muted-foreground">{MBTI_DATA[mbti].nickname} · {MBTI_DATA[mbti].loveStyle.split('.')[0]}</p>
            )}
          </div>
        )}

        <div className="cosmic-result-section mb-8">
          <p className="mb-4 flex items-center gap-2 text-sm font-bold text-foreground">
            <Sparkles className="size-4 text-primary" />
            {THEME_KEY_CARDS[themeKey].title}
          </p>
          <div className="space-y-3">
            {THEME_KEY_CARDS[themeKey].items.map((item, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl border border-border/50 bg-background/30 p-4">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">{i + 1}</span>
                <p className="break-keep text-sm leading-relaxed text-foreground/80">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="cosmic-btn w-full">
          <Sparkles className="size-5 text-primary" /> {config.title} 리포트 보기
        </button>
      </form>
      </section>
    </main>
  )
}
