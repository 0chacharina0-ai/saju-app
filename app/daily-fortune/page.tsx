'use client'

import { useEffect, useState } from 'react'
import {
  Sun,
  Sparkles,
  RotateCcw,
  ArrowRight,
  Star,
  TrendingUp,
  Heart,
  Coins,
  Shield,
  Briefcase,
  Users,
  BookOpen,
  Home,
  Mars,
  Venus,
  Clock,
} from 'lucide-react'
import { toMeaningParagraphs } from '@/lib/text-utils'
import { parseClockTime } from '@/lib/saju'
import { BirthClockFields, BIRTH_CLOCK_ERROR } from '@/components/birth-clock-fields'
import {
  generateDailyFortune,
  type DailyFortuneInput,
  type DailyFortuneResult,
} from '@/lib/daily-fortune'
import { CosmicGuardian } from '@/components/cosmic-guardian'

const YEARS = Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i)
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)
const STORAGE_KEY = 'daily-fortune-profile'

function CosmicProse({ text, className = '' }: { text: string; className?: string }) {
  const paragraphs = toMeaningParagraphs(text)
  return (
    <div className={`cosmic-prose ${className}`.trim()}>
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  )
}

const AREA_CARDS: {
  key: keyof DailyFortuneResult['areas']
  title: string
  icon: typeof Heart
  tone: string
}[] = [
  { key: 'love', title: '연애운', icon: Heart, tone: 'text-rose-400' },
  { key: 'wealth', title: '재물운', icon: Coins, tone: 'text-amber-400' },
  { key: 'career', title: '직장·커리어운', icon: Briefcase, tone: 'text-sky-300' },
  { key: 'social', title: '대인관계운', icon: Users, tone: 'text-violet-300' },
  { key: 'study', title: '학업·시험운', icon: BookOpen, tone: 'text-teal-200' },
  { key: 'family', title: '가정·생활운', icon: Home, tone: 'text-orange-200' },
  { key: 'health', title: '건강운', icon: Shield, tone: 'text-emerald-400' },
]

export default function DailyFortunePage() {
  const [fortune, setFortune] = useState<DailyFortuneResult | null>(null)
  const [gender, setGender] = useState<DailyFortuneInput['gender']>('female')
  const [calendar, setCalendar] = useState<DailyFortuneInput['calendar']>('solar')
  const [birthYear, setBirthYear] = useState('')
  const [birthMonth, setBirthMonth] = useState('')
  const [birthDay, setBirthDay] = useState('')
  const [hourText, setHourText] = useState('')
  const [minuteText, setMinuteText] = useState('')
  const [unknownHour, setUnknownHour] = useState(false)
  const [timeError, setTimeError] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return
    try {
      const parsed = JSON.parse(saved) as Partial<DailyFortuneInput> & { y?: number; m?: number; d?: number }
      if (parsed.gender === 'male' || parsed.gender === 'female') setGender(parsed.gender)
      if (parsed.calendar === 'solar' || parsed.calendar === 'lunar' || parsed.calendar === 'lunar-leap') {
        setCalendar(parsed.calendar)
      }
      const year = parsed.year ?? parsed.y
      const month = parsed.month ?? parsed.m
      const day = parsed.day ?? parsed.d
      if (year) setBirthYear(String(year))
      if (month) setBirthMonth(String(month))
      if (day) setBirthDay(String(day))
      if (typeof parsed.hour === 'number') {
        if (parsed.hour < 0) {
          setUnknownHour(true)
          setHourText('')
          setMinuteText('')
        } else {
          setUnknownHour(false)
          setHourText(String(parsed.hour).padStart(2, '0'))
          const minute = typeof parsed.minute === 'number' ? parsed.minute : 0
          setMinuteText(String(minute).padStart(2, '0'))
        }
      }
    } catch {
      /* ignore */
    }
  }, [])

  const buildInput = (): DailyFortuneInput | 'date' | 'time' => {
    const year = Number(birthYear)
    const month = Number(birthMonth)
    const day = Number(birthDay)
    if (!year || !month || !day) return 'date'
    if (unknownHour) {
      return { gender, year, month, day, hour: -1, minute: 0, calendar }
    }
    const parsed = parseClockTime(hourText, minuteText)
    if (!parsed) return 'time'
    return {
      gender,
      year,
      month,
      day,
      hour: parsed.hour,
      minute: parsed.minute,
      calendar,
    }
  }

  const drawFortune = () => {
    const input = buildInput()
    if (input === 'date') {
      setTimeError('')
      setError('성별과 생년월일을 모두 선택해 주세요.')
      return
    }
    if (input === 'time') {
      setError('')
      setTimeError(BIRTH_CLOCK_ERROR)
      return
    }
    setError('')
    setTimeError('')
    localStorage.setItem(STORAGE_KEY, JSON.stringify(input))
    setFortune(generateDailyFortune(input))
  }

  useEffect(() => {
    if (!fortune) return
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    })
    return () => window.cancelAnimationFrame(frame)
  }, [fortune])

  const goToInputScreen = () => {
    setFortune(null)
    setError('')
    setTimeError('')
    setGender('female')
    setCalendar('solar')
    setBirthYear('')
    setBirthMonth('')
    setBirthDay('')
    setHourText('')
    setMinuteText('')
    setUnknownHour(false)
  }

  const scoreColor = (s: number) => (s >= 85 ? 'text-emerald-400' : s >= 70 ? 'text-amber-400' : 'text-rose-400')
  const scoreBg = (s: number) =>
    s >= 85 ? 'from-emerald-500 to-green-500' : s >= 70 ? 'from-amber-500 to-yellow-500' : 'from-rose-500 to-red-500'

  return (
    <main className="cosmic-bg">
      <section className="cosmic-section mx-auto max-w-4xl scroll-mt-20">
        <div className="cosmic-header cosmic-anim mb-8 sm:mb-10">
          <Sun className="cosmic-icon text-primary" />
          <span className="cosmic-eyebrow">Daily Fortune</span>
          <h2 className="cosmic-title">오늘의 운세 & 일상 개운법</h2>
          <p className="cosmic-subtitle">
            성별과 생년월일 태어난 시간을 바탕으로 오늘 하루의 종합 흐름과 분야별 운세를 살펴보세요.
          </p>
        </div>

        {!fortune ? (
          <div className="cosmic-card cosmic-anim cosmic-anim-1 p-5 sm:p-8">
            <div className="mb-6 text-center text-6xl">☀️</div>
            <div className="mb-6 text-center">
              <CosmicProse
                className="mx-auto text-muted-foreground"
                text="오늘의 기운을 받아보세요. 같은 날 같은 정보로는 같은 흐름이 열려요. 자정을 넘기면 새로운 하루의 운세로 갱신됩니다."
              />
            </div>

            <div className="space-y-5 text-left">
              <div>
                <p className="cosmic-label">성별</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGender('male')}
                    aria-pressed={gender === 'male'}
                    data-active={gender === 'male'}
                    className="cosmic-toggle"
                  >
                    <Mars className="size-4" /> 남성
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('female')}
                    aria-pressed={gender === 'female'}
                    data-active={gender === 'female'}
                    className="cosmic-toggle"
                  >
                    <Venus className="size-4" /> 여성
                  </button>
                </div>
              </div>

              <div>
                <p className="cosmic-label">달력 기준</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['solar', '양력'],
                      ['lunar', '음력'],
                      ['lunar-leap', '음력(윤달)'],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setCalendar(value)}
                      aria-pressed={calendar === value}
                      data-active={calendar === value}
                      className="cosmic-toggle"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="cosmic-label">생년월일</label>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  <select value={birthYear} onChange={(e) => setBirthYear(e.target.value)} className="cosmic-select">
                    <option value="">연도</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}년
                      </option>
                    ))}
                  </select>
                  <select value={birthMonth} onChange={(e) => setBirthMonth(e.target.value)} className="cosmic-select">
                    <option value="">월</option>
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {m}월
                      </option>
                    ))}
                  </select>
                  <select value={birthDay} onChange={(e) => setBirthDay(e.target.value)} className="cosmic-select">
                    <option value="">일</option>
                    {DAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}일
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="cosmic-label">
                  <Clock className="size-4" /> 태어난 시간
                </span>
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
                  unknown={unknownHour}
                  onUnknownChange={(checked) => {
                    setUnknownHour(checked)
                    setTimeError('')
                  }}
                  error={timeError}
                  unknownLabel="태어난 시간을 잘 모르겠어요"
                  idPrefix="daily-birth"
                />
              </div>

              <p className="text-sm text-muted-foreground/80">
                입력한 정보는 다음 방문 때 불러오고 오늘의 결과 조합에 실제로 반영돼요.
              </p>
            </div>

            {error && <p className="mt-4 text-center text-sm text-rose-400">{error}</p>}

            <div className="mt-6 text-center">
              <button type="button" onClick={drawFortune} className="cosmic-btn">
                <Sparkles className="size-5" /> 오늘의 운세 확인하기
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5 cosmic-anim sm:space-y-6" style={{ overflowAnchor: 'none' }}>
            <div className="flex flex-col items-center gap-4">
              <CosmicGuardian
                id="mercury"
                role="daily"
                size="guide"
                mobileSize="xl"
                bubble="오늘의 흐름을 같이 살펴볼까요?"
                bubbleSide="end"
                bubbleLayout="stack"
                bubbleAlways
                greet
              />
              <div className="relative z-10 text-center">
                <p className="text-sm text-muted-foreground">{fortune.dateLabel} · 오늘의 운세</p>
                <p className="mt-1 text-sm text-primary/90">{fortune.usedProfile}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="cosmic-card px-5 py-5 text-center sm:p-6">
                <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground/80">오늘의 행운점수</p>
                <p className={`mt-2 text-5xl font-bold ${scoreColor(fortune.overall)}`}>
                  {fortune.overall}
                  <span className="text-2xl">점</span>
                </p>
              </div>
              <div className="cosmic-card flex flex-col justify-center p-5 sm:p-6">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-base font-medium text-foreground/90">오늘의 운세 지수</span>
                  <span className={`text-base font-bold ${scoreColor(fortune.overall)}`}>{fortune.overall}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-secondary/40">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${scoreBg(fortune.overall)} transition-all duration-700`}
                    style={{ width: `${fortune.overall}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="cosmic-card p-5 sm:p-6">
                <p className="mb-2 flex items-center gap-2 text-base font-bold text-emerald-400">
                  <TrendingUp className="size-4" /> 좋은 시간대
                </p>
                <p className="text-base text-foreground/85">{fortune.bestTime}</p>
              </div>
              <div className="cosmic-card p-5 sm:p-6">
                <p className="mb-2 flex items-center gap-2 text-base font-bold text-rose-400">
                  <Shield className="size-4" /> 주의 시간대
                </p>
                <p className="text-base text-foreground/85">{fortune.worstTime}</p>
              </div>
            </div>

            <div className="cosmic-card p-5 sm:p-6">
              <p className="mb-3 flex items-center gap-2 text-base font-bold text-primary">
                <Star className="size-4" /> 오늘의 행운 아이템
              </p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl border border-border bg-secondary/20 p-3">
                  <p className="text-sm text-muted-foreground">행운의 색</p>
                  <p className="mt-1 text-base font-bold text-foreground">{fortune.color}</p>
                </div>
                <div className="rounded-xl border border-border bg-secondary/20 p-3">
                  <p className="text-sm text-muted-foreground">행운의 숫자</p>
                  <p className="mt-1 text-base font-bold text-foreground">{fortune.number}</p>
                </div>
                <div className="rounded-xl border border-border bg-secondary/20 p-3">
                  <p className="text-sm text-muted-foreground">행운의 방향</p>
                  <p className="mt-1 text-base font-bold text-foreground">{fortune.direction}</p>
                </div>
              </div>
            </div>

            <div className="cosmic-card px-5 py-5 sm:p-6">
              <h3 className="mb-3 text-base font-bold text-foreground">오늘의 종합 운세</h3>
              <CosmicProse text={fortune.summary.flow} />
            </div>
            <div className="cosmic-card px-5 py-5 sm:p-6">
              <h3 className="mb-3 text-base font-bold text-emerald-400">좋은 흐름</h3>
              <CosmicProse text={fortune.summary.bright} />
            </div>
            <div className="cosmic-card px-5 py-5 sm:p-6">
              <h3 className="mb-3 text-base font-bold text-rose-400">주의해야 할 흐름</h3>
              <CosmicProse text={fortune.summary.cautionFlow} />
            </div>
            <div className="cosmic-card px-5 py-5 sm:p-6">
              <h3 className="mb-3 text-base font-bold text-teal-200">오늘 하루를 보내는 방법</h3>
              <CosmicProse text={fortune.summary.howToSpend} />
            </div>

            <div>
              <p className="mb-3 text-base font-bold text-foreground">세부 운세</p>
              <div className="space-y-4">
                {AREA_CARDS.map((area) => {
                  const Icon = area.icon
                  return (
                    <div key={area.key} className="cosmic-card px-5 py-5 sm:p-6">
                      <p className={`mb-3 flex items-center gap-2 text-base font-bold ${area.tone}`}>
                        <Icon className="size-4" /> {area.title}
                      </p>
                      <CosmicProse text={fortune.areas[area.key]} />
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="cosmic-result-section">
              <p className="mb-3 flex items-center gap-2 text-base font-bold text-primary">
                <Sparkles className="size-4" /> 오늘의 행운을 키우는 포인트
              </p>
              <CosmicProse text={fortune.advice} />
            </div>

            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 px-5 py-5 sm:p-6">
              <p className="mb-3 text-base font-bold text-rose-400">오늘의 체크 포인트</p>
              <CosmicProse text={fortune.caution} />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button type="button" onClick={goToInputScreen} className="cosmic-btn-secondary">
                <RotateCcw className="size-4" /> 다시 확인하기
              </button>
              <a href="/#saju-form" className="cosmic-btn">
                정밀 사주 분석하기 <ArrowRight className="size-4" />
              </a>
            </div>

            <p className="break-keep text-center text-sm text-muted-foreground/70">
              오늘의 운세는 참고용이에요. 더 깊은 분석은 정밀 사주 분석에서 확인할 수 있어요.
            </p>
          </div>
        )}
      </section>
    </main>
  )
}
