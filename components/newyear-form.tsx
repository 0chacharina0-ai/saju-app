'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Calendar, Clock, User as User2, Venus, Mars, Sparkles, Heart, Baby, Download, RotateCcw, Rocket, Lock, Timer } from 'lucide-react'
import { calculateSaju, parseClockTime } from '@/lib/saju'
import { BirthClockFields, BIRTH_CLOCK_ERROR } from '@/components/birth-clock-fields'
import {
  buildNewYearNarrative,
  generateNewYearReport,
  type NewYearFieldChapter,
  type NewYearFlow,
  type NewYearMonthChapter,
  type NewYearMonthLane,
  type NewYearNarrative,
  type NewYearReport,
} from '@/lib/newyear-report'
import { formatWon, NEWYEAR_LISTED_AMOUNT, NEWYEAR_PRODUCT_KEY } from '@/lib/product-catalog'
import { BirthRegionPicker } from '@/components/birth-region-picker'
import {
  HOUR_REGION_HINT_KNOWN,
  HOUR_REGION_HINT_UNKNOWN,
  useBirthRegionInput,
} from '@/components/use-birth-region-input'
import { fetchOwnOrders } from '@/lib/subscription'
import { printDocument } from '@/lib/print-document'
import { cleanText, toMeaningParagraphs } from '@/lib/text-utils'

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 100 }, (_, i) => CURRENT_YEAR - i)
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)
const UNLOCK_KEY = 'unciel-newyear-2027-unlocked'

const selectClass = 'cosmic-select'
const labelClass = 'cosmic-label'

const LANE_STYLE: Record<NewYearMonthLane, { chip: string; label: string }> = {
  move: { chip: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300', label: '움직임' },
  check: { chip: 'border-amber-500/30 bg-amber-500/10 text-amber-300', label: '점검' },
  rest: { chip: 'border-rose-500/30 bg-rose-500/10 text-rose-300', label: '숨 고르기' },
}

type PackedReport = {
  report: NewYearReport
  narrative: NewYearNarrative
  name: string
}

function NewYearCountdownTimer() {
  const [seconds, setSeconds] = useState(599)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 599))
    }, 1000)
    return () => window.clearInterval(interval)
  }, [])
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return (
    <div className="flex items-center gap-1.5 text-sm font-bold text-yellow-400">
      <Timer className="size-4" />
      <span className="tabular-nums text-yellow-300">
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </span>
    </div>
  )
}

function NewYearPaywall({
  onPay,
  onReset,
}: {
  onPay: () => void
  onReset: () => void
}) {
  const [busy, setBusy] = useState(false)

  const handlePay = () => {
    setBusy(true)
    try {
      window.sessionStorage.setItem(UNLOCK_KEY, '1')
    } catch {
      /* ignore */
    }
    onPay()
    setBusy(false)
  }

  return (
    <div className="cosmic-paywall no-print">
      <h3 className="cosmic-title mb-3 break-keep text-xl sm:text-2xl">2027 한 해의 나머지 지도를 엽니다</h3>
      <div className="cosmic-prose mx-auto mb-6 text-left sm:text-center">
        <p className="break-keep text-muted-foreground">
          전환점, 분야별 활용법, 중요한 시기 지도 그리고 월별 흐름까지 개인 맞춤 연간 리포트로 이어집니다.
        </p>
      </div>
      <p className="mb-1 text-3xl font-bold text-gradient">{formatWon(NEWYEAR_LISTED_AMOUNT)}</p>
      <p className="mb-4 text-xs font-medium text-primary">2027 정미년 신년운세 연간 리포트 일반가입니다.</p>
      <p className="mb-4 text-xs text-muted-foreground">한 해의 핵심 결 · 기회와 주의 · 시기 지도 포함</p>
      <div className="mb-4 flex items-center justify-center">
        <NewYearCountdownTimer />
      </div>
      <button type="button" onClick={handlePay} disabled={busy} className="cosmic-btn w-full sm:w-auto">
        <Rocket className="size-5" />
        {`${formatWon(NEWYEAR_LISTED_AMOUNT)}으로 전체 리포트 보기`}
      </button>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground/70">
        <span>테스트 결제</span>
        <span>즉시 열람</span>
        <span>환불 가능</span>
      </div>
      <button type="button" onClick={onReset} className="cosmic-btn-secondary mt-5 w-full">
        <RotateCcw className="size-4" /> 다시 분석하기
      </button>
    </div>
  )
}

function ChapterLabel({ index, title }: { index: string; title: string }) {
  return (
    <div className="mb-3">
      <p className="text-xs font-semibold tracking-[0.28em] text-primary/80 uppercase">{index}</p>
      <h3 className="cosmic-title mt-1 break-keep text-lg sm:text-xl">{title}</h3>
    </div>
  )
}

function FlowCard({ flow }: { flow: NewYearFlow }) {
  return (
    <div className="rounded-xl border border-border/40 bg-background/20 p-4 sm:p-5">
      <p className="break-keep text-sm font-bold text-primary">{flow.title}</p>
      <div className="cosmic-prose cosmic-reading-block mt-3 space-y-3">
        <p className="break-keep text-foreground/90">{cleanText(flow.what)}</p>
        <p className="break-keep text-foreground/85">{cleanText(flow.why)}</p>
        <p className="break-keep text-foreground/80">{cleanText(flow.how)}</p>
      </div>
    </div>
  )
}

function FieldProse({ text, className = '' }: { text: string; className?: string }) {
  const parts = toMeaningParagraphs(text)
  return (
    <div className={`cosmic-prose cosmic-reading-block space-y-3 ${className}`}>
      {parts.map((part) => (
        <p key={part.slice(0, 40)} className="break-keep text-foreground/85">{cleanText(part)}</p>
      ))}
    </div>
  )
}

function FieldCard({ field }: { field: NewYearFieldChapter }) {
  const pointLayout =
    field.key === 'wealth' ? 'grid gap-3 sm:grid-cols-3' :
    field.key === 'people' ? 'grid gap-3 sm:grid-cols-2' :
    'space-y-3'

  const sceneClass =
    field.key === 'career'
      ? 'rounded-xl border-l-2 border-primary/55 bg-background/20 py-4 pl-4 pr-4'
      : field.key === 'love'
        ? 'rounded-xl border border-primary/20 bg-primary/5 p-4'
        : 'rounded-xl border border-border/40 bg-background/20 p-4'

  const basics = [
    { label: '올해의 흐름', text: field.flow },
    { label: '기대할 수 있는 변화', text: field.hope },
    { label: '주의할 부분', text: field.caution },
    { label: '현실적으로 이렇게 활용하세요', text: field.use },
  ]

  return (
    <article className="cosmic-result-section space-y-6 p-5 sm:p-7">
      <h4 className="cosmic-title break-keep text-xl sm:text-2xl">{field.title}</h4>

      <div className="space-y-5">
        {basics.map((row) => (
          <div key={row.label}>
            <p className="text-xs font-semibold tracking-wide text-primary/90">{row.label}</p>
            <FieldProse text={row.text} className="mt-2" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-primary/25 bg-primary/8 p-4 sm:p-5">
        <p className="text-xs font-semibold tracking-wide text-primary">이 분야에서 2027년에 가장 중요한 포인트</p>
        <FieldProse text={field.highlight} className="mt-2" />
      </div>

      {field.points.length ? (
        <div className={pointLayout}>
          {field.points.map((item) => (
            <div key={item.label} className="rounded-xl border border-border/40 bg-secondary/20 p-4">
              <p className="break-keep text-sm font-bold text-foreground">{item.label}</p>
              <FieldProse text={item.text} className="mt-2" />
            </div>
          ))}
        </div>
      ) : null}

      {field.scenes.length ? (
        <div>
          <p className="mb-3 text-sm font-bold text-foreground">{field.scenesTitle}</p>
          <div className={field.key === 'health' ? 'space-y-3' : 'space-y-3'}>
            {field.scenes.map((item, index) => (
              <div key={item.label} className={sceneClass}>
                <p className="break-keep text-sm font-bold text-primary">
                  {field.key === 'love' ? `${index + 1}. ${item.label}` : item.label}
                </p>
                <FieldProse text={item.text} className="mt-2" />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {field.notes.map((note) => (
        <div key={note.label}>
          <p className="text-sm font-bold text-foreground">{note.label}</p>
          <FieldProse text={note.text} className="mt-2" />
        </div>
      ))}

      {field.timings.length ? (
        <div className={field.key === 'health' ? 'space-y-3' : 'grid gap-3 sm:grid-cols-3'}>
          {field.timings.map((item) => (
            <div
              key={item.label}
              className={
                field.key === 'health'
                  ? 'rounded-xl border border-accent/25 bg-accent/5 p-4'
                  : 'rounded-xl border border-border/40 bg-background/15 p-4'
              }
            >
              <p className="break-keep text-sm font-bold text-foreground">{item.label}</p>
              <FieldProse text={item.text} className="mt-2" />
            </div>
          ))}
        </div>
      ) : null}

      <div>
        <p className="mb-3 text-sm font-bold text-foreground">{field.strategiesTitle}</p>
        <ol className="space-y-2">
          {field.strategies.map((line, index) => (
            <li key={line} className="rounded-xl border border-border/30 bg-background/10 px-4 py-3">
              <p className="cosmic-prose break-keep text-foreground/90">{index + 1}. {cleanText(line)}</p>
            </li>
          ))}
        </ol>
      </div>

      <p className="break-keep rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/10 to-accent/10 px-4 py-4 text-center text-sm font-semibold text-foreground sm:text-base">
        {cleanText(field.oneline)}
      </p>
    </article>
  )
}

function MonthCard({ item }: { item: NewYearMonthChapter }) {
  const lane = LANE_STYLE[item.lane]
  return (
    <div className="rounded-xl border border-border/30 bg-background/15 p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <p className="text-sm font-bold text-foreground">{item.month}월</p>
        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${lane.chip}`}>{lane.label}</span>
      </div>
      <p className="cosmic-prose break-keep text-foreground/90">{cleanText(item.grain)}</p>
      <p className="cosmic-prose mt-2 break-keep text-foreground/80">{cleanText(item.point)}</p>
      <p className="cosmic-prose mt-2 break-keep text-muted-foreground">{cleanText(item.how)}</p>
    </div>
  )
}

function LockedChapter({ title, teaser }: { title: string; teaser: string }) {
  return (
    <div className="rounded-xl border border-border/40 bg-secondary/15 p-4 sm:p-5">
      <div className="flex items-start gap-2">
        <Lock className="mt-0.5 size-4 shrink-0 text-primary/80" />
        <div className="min-w-0">
          <p className="break-keep text-sm font-bold text-foreground">{title}</p>
          <p className="cosmic-prose mt-2 break-keep text-muted-foreground">{teaser}</p>
        </div>
      </div>
    </div>
  )
}

function NewYearFullResult({ pack }: { pack: PackedReport }) {
  const { report, narrative } = pack
  return (
    <div className="space-y-10">
      <section className="cosmic-result-section">
        <ChapterLabel index="01" title="2027년 나의 한 해를 한 문장으로" />
        <p className="cosmic-prose cosmic-reading-block break-keep text-foreground">{cleanText(narrative.yearSentence)}</p>
        <p className="mt-4 text-center text-xs text-muted-foreground/80">
          보조 지표 · 올해 흐름 강도 {report.totalScore}
        </p>
      </section>

      <section>
        <ChapterLabel index="02" title="올해 가장 중요한 흐름 3가지" />
        <div className="space-y-3">
          {narrative.threeFlows.map((flow) => (
            <FlowCard key={flow.kind} flow={flow} />
          ))}
        </div>
      </section>

      <section className="cosmic-result-section">
        <ChapterLabel index="03" title="2027년의 전환점" />
        <div className="cosmic-prose cosmic-reading-block space-y-3">
          <p className="break-keep text-foreground/90">{cleanText(narrative.turningPoint.when)}</p>
          <p className="break-keep text-foreground/85">{cleanText(narrative.turningPoint.flow)}</p>
          <p className="break-keep text-foreground/85">{cleanText(narrative.turningPoint.feel)}</p>
          <p className="break-keep text-foreground/80">{cleanText(narrative.turningPoint.use)}</p>
        </div>
      </section>

      <section>
        <ChapterLabel index="04" title="분야별 2027년 흐름" />
        <div className="space-y-8">
          {narrative.fields.map((field) => (
            <FieldCard key={field.key} field={field} />
          ))}
        </div>
      </section>

      <section className="cosmic-card p-5 sm:p-6">
        <ChapterLabel index="05" title="2027년 중요한 시기 지도" />
        <div className="space-y-4">
          {narrative.map.map((lane) => (
            <div key={lane.lane} className="rounded-xl border border-border/30 bg-background/20 p-4">
              <p className="text-sm font-bold text-foreground">{lane.title}</p>
              {lane.months.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {lane.months.map((month) => (
                    <span
                      key={month}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${LANE_STYLE[lane.lane].chip}`}
                    >
                      {month}월
                    </span>
                  ))}
                </div>
              ) : null}
              <p className="cosmic-prose mt-3 break-keep text-foreground/80">{cleanText(lane.note)}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 space-y-3 border-t border-border/40 pt-5">
          {report.halfYearGraph.map((item) => (
            <div key={item.label}>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <span className="break-keep text-xs text-muted-foreground">{item.label}</span>
                <span className="text-xs tabular-nums text-muted-foreground">{item.score}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-secondary/40">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary/80 to-accent/70"
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <ChapterLabel index="06" title="1월~12월 월별 흐름" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {narrative.months.map((item) => (
            <MonthCard key={item.month} item={item} />
          ))}
        </div>
      </section>

      <section className="cosmic-result-section">
        <ChapterLabel index="07" title="2027년에 기억할 세 가지" />
        <ol className="space-y-3">
          {narrative.remember.map((line, index) => (
            <li key={line} className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
              <p className="cosmic-prose break-keep text-foreground/90">
                {index + 1}. {cleanText(line)}
              </p>
            </li>
          ))}
        </ol>
        <p className="cosmic-prose mt-5 break-keep text-sm text-muted-foreground">{cleanText(report.closing)}</p>
      </section>
    </div>
  )
}

function NewYearPreview({ pack }: { pack: PackedReport }) {
  const first = pack.narrative.threeFlows[0]
  return (
    <div className="space-y-8">
      <section className="cosmic-result-section">
        <ChapterLabel index="01" title="2027년 나의 한 해를 한 문장으로" />
        <p className="cosmic-prose cosmic-reading-block break-keep text-foreground">
          {cleanText(pack.narrative.yearSentence)}
        </p>
      </section>

      <section>
        <ChapterLabel index="02" title="올해 가장 중요한 흐름" />
        {first ? (
          <div className="rounded-xl border border-border/40 bg-background/20 p-4 sm:p-5">
            <p className="break-keep text-sm font-bold text-primary">{first.title}</p>
            <p className="cosmic-prose mt-3 break-keep text-foreground/90">{cleanText(first.what)}</p>
            <p className="mt-3 text-xs font-medium text-muted-foreground">일부 미리보기</p>
            <p className="cosmic-prose mt-2 break-keep text-muted-foreground/70">{cleanText(first.why)}</p>
          </div>
        ) : null}
      </section>

      <div className="space-y-3">
        <LockedChapter
          title="03. 2027년의 전환점"
          teaser="한 해 리듬이 바뀌기 쉬운 시기와 그때의 선택 포인트가 이어집니다."
        />
        <LockedChapter
          title="04. 분야별 2027년 흐름"
          teaser="재물, 커리어·직업, 연애·인연, 인간관계, 건강·생활을 활용법까지 풀어 드립니다."
        />
        <LockedChapter
          title="05. 2027년 중요한 시기 지도"
          teaser="움직이기 좋은 달, 결정 전 점검할 달, 무리하지 않는 달이 한눈에 정리됩니다."
        />
        <LockedChapter
          title="06. 1월~12월 월별 흐름"
          teaser="각 달의 결, 놓치지 말아야 할 포인트, 보내면 좋은 리듬이 이어집니다."
        />
        <LockedChapter
          title="07. 2027년에 기억할 세 가지"
          teaser="한 해를 실제로 움직이는 핵심 조언 세 가지로 마무리됩니다."
        />
      </div>
    </div>
  )
}

export function NewYearForm() {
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
  const [maritalStatus, setMaritalStatus] = useState<'single' | 'married' | 'divorced'>('single')
  const [hasChildren, setHasChildren] = useState(false)
  const [pack, setPack] = useState<PackedReport | null>(null)
  const [paid, setPaid] = useState(false)

  const parsedTime = parseClockTime(hourText, minuteText)

  useEffect(() => {
    if (!pack) return
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pack, paid])

  useEffect(() => {
    if (!pack) return
    try {
      if (window.sessionStorage.getItem(UNLOCK_KEY) === '1') setPaid(true)
    } catch {
      /* ignore */
    }
    void fetchOwnOrders()
      .then((orders) => {
        if (orders.some((order) => order.product_key === NEWYEAR_PRODUCT_KEY)) {
          setPaid(true)
        }
      })
      .catch(() => {})
  }, [pack])

  const resetAnalysis = () => {
    setPack(null)
    setPaid(false)
    try {
      window.sessionStorage.removeItem(UNLOCK_KEY)
    } catch {
      /* ignore */
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTimeError('')
    let hour = -1
    let minute = 0
    if (!hourUnknown) {
      const parsed = parseClockTime(hourText, minuteText)
      if (!parsed) {
        setTimeError(BIRTH_CLOCK_ERROR)
        return
      }
      hour = parsed.hour
      minute = parsed.minute
    }
    if (birthRegion.blockIfInvalid(hourUnknown)) return
    const result = calculateSaju({
      year,
      month,
      day,
      hour,
      minute,
      calendar,
      cityOffsetMin: birthRegion.cityOffsetMin,
      gender,
    })
    const displayName = name.trim() || '무명'
    const options = { maritalStatus, hasChildren }
    const report = generateNewYearReport(displayName, result, options)
    const narrative = buildNewYearNarrative(displayName, result, report, options)
    setPack({ report, narrative, name: displayName })
  }

  if (pack) {
    return (
      <main className="cosmic-bg print-report">
        <section className="mx-auto max-w-4xl px-6 pb-28 pt-4 sm:px-8">
          <div className="cosmic-card cosmic-card-lg cosmic-anim p-6 sm:p-10">
            <header className="mb-8 border-b border-border pb-6 text-center">
              <p className="font-display text-sm font-semibold tracking-[0.35em] text-gradient uppercase">2027 New Year Fortune</p>
              <h2 className="mt-2 break-keep text-2xl font-bold sm:text-3xl">{pack.name}님의 2027 연간 리포트</h2>
              <p className="mt-2 break-keep text-sm text-muted-foreground">한 해의 흐름을 읽고 어떻게 움직일지 알려 주는 개인 맞춤 신년운세</p>
            </header>

            {paid ? (
              <>
                <div className="mb-6 flex items-center justify-center gap-2 rounded-full border border-green-500/40 bg-green-500/10 px-4 py-2 text-center text-sm font-medium text-green-400">
                  전체 리포트가 열렸습니다.
                </div>
                <NewYearFullResult pack={pack} />
                <div className="no-print mt-8 flex flex-col gap-3 sm:flex-row">
                  <button type="button" onClick={printDocument} className="cosmic-btn-secondary">
                    <Download className="size-4" /> PDF로 저장
                  </button>
                  <button type="button" onClick={resetAnalysis} className="cosmic-btn-secondary">
                    <RotateCcw className="size-4" /> 다시 분석하기
                  </button>
                </div>
              </>
            ) : (
              <>
                <NewYearPreview pack={pack} />
                <NewYearPaywall onPay={() => setPaid(true)} onReset={resetAnalysis} />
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
        <span className="cosmic-eyebrow">2027 New Year Fortune</span>
        <h2 className="cosmic-title">2027 정미년 신년운세</h2>
        <p className="cosmic-subtitle">단순한 올해 운세 나열이 아니라 무엇을 잡고 무엇을 조심할지 알려 주는 개인 맞춤 연간 리포트입니다.</p>
        <p className="mt-3 text-sm font-semibold text-primary">{formatWon(NEWYEAR_LISTED_AMOUNT)}</p>
        <div className="cosmic-prose mx-auto mt-5 max-w-xl text-left sm:text-center">
          <p className="break-keep text-sm text-muted-foreground">
            한 해의 핵심 문장, 기회와 주의, 전환점, 재물·커리어·연애·관계·건강 활용법 그리고 시기 지도까지 이어집니다. 생년월일을 입력하면 미리보기를 먼저 보여 드리고 결제가 끝난 뒤에 전체 결과가 열립니다.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="cosmic-card cosmic-anim cosmic-anim-1 p-6 sm:p-8">
        <div className="mb-6">
          <label className={labelClass}><User2 className="size-4" /> 이름</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="이름" className="cosmic-input" />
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

        <div className="mb-6">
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
            idPrefix="newyear-birth"
            hint={hourUnknown ? HOUR_REGION_HINT_UNKNOWN : HOUR_REGION_HINT_KNOWN}
          />
        </div>

        <div className="mb-6">
          <span className={labelClass}>성별</span>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setGender('male')} aria-pressed={gender === 'male'} className="cosmic-toggle" data-active={gender === 'male'}><Mars className="size-4" /> 남성</button>
            <button type="button" onClick={() => setGender('female')} aria-pressed={gender === 'female'} className="cosmic-toggle" data-active={gender === 'female'}><Venus className="size-4" /> 여성</button>
          </div>
        </div>

        <BirthRegionPicker {...birthRegion.pickerProps(parsedTime ? parsedTime.hour : -1, hourUnknown, false, parsedTime?.minute ?? 0)} />

        <div className="mb-6">
          <span className={labelClass}><Heart className="size-4" /> 결혼 상태</span>
          <div className="grid grid-cols-3 gap-2">
            {([['single', '미혼'], ['married', '기혼'], ['divorced', '돌싱']] as const).map(([val, label]) => (
              <button key={val} type="button" onClick={() => setMaritalStatus(val)} aria-pressed={maritalStatus === val}
                className="cosmic-toggle break-keep" data-active={maritalStatus === val}>{label}</button>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <span className={labelClass}><Baby className="size-4" /> 자녀 유무</span>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setHasChildren(true)} aria-pressed={hasChildren}
              className="cosmic-toggle break-keep" data-active={hasChildren}>자녀 있음</button>
            <button type="button" onClick={() => setHasChildren(false)} aria-pressed={!hasChildren}
              className="cosmic-toggle break-keep" data-active={!hasChildren}>자녀 없음</button>
          </div>
        </div>

        <button type="submit" className="cosmic-btn w-full">
          <Sparkles className="size-5 text-primary" /> 미리보기 확인하기
        </button>
      </form>
    </section>
    </main>
  )
}
