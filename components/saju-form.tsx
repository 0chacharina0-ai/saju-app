'use client'

import { useState, type FormEvent } from 'react'
import { Calendar, Clock, User as User2, Venus, Mars, Sparkles, TriangleAlert as AlertTriangle } from 'lucide-react'
import { isNearHourBoundary, parseClockTime } from '@/lib/saju'
import { BirthClockFields, BIRTH_CLOCK_ERROR } from '@/components/birth-clock-fields'
import { BirthRegionPicker } from '@/components/birth-region-picker'
import {
  HOUR_REGION_HINT_KNOWN,
  HOUR_REGION_HINT_UNKNOWN,
  useBirthRegionInput,
} from '@/components/use-birth-region-input'

export type SajuFormValues = {
  name: string
  year: number
  month: number
  day: number
  calendar: 'solar' | 'lunar' | 'lunar-leap'
  hour: number
  minute: number
  gender: 'male' | 'female'
  region: string
  cityOffsetMin: number
  currentConcern: string
}

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 100 }, (_, i) => CURRENT_YEAR - i)
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)

const selectClass =
  'w-full appearance-none rounded-xl border border-border bg-[#1e293b] px-4 py-3.5 text-base text-white outline-none transition-colors focus:border-primary/60 focus:ring-2 focus:ring-ring/40'

const labelClass =
  'mb-2 flex items-center gap-1.5 text-sm font-medium text-muted-foreground'

export function SajuForm({
  onSubmit,
}: {
  onSubmit: (values: SajuFormValues) => void
}) {
  const [name, setName] = useState('')
  const [year, setYear] = useState(1995)
  const [month, setMonth] = useState(1)
  const [day, setDay] = useState(1)
  const [calendar, setCalendar] = useState<'solar' | 'lunar' | 'lunar-leap'>('solar')
  const [hourText, setHourText] = useState('')
  const [minuteText, setMinuteText] = useState('')
  const [timeError, setTimeError] = useState('')
  const [unknownHour, setUnknownHour] = useState(false)
  const [gender, setGender] = useState<'male' | 'female'>('male')
  const [currentConcern] = useState('')
  const birthRegion = useBirthRegionInput()

  const parsedTime = parseClockTime(hourText, minuteText)
  const nearBoundary = Boolean(
    !unknownHour && parsedTime && isNearHourBoundary(parsedTime.hour, birthRegion.cityOffsetMin, parsedTime.minute),
  )

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (unknownHour) {
      setTimeError('')
      if (birthRegion.blockIfInvalid(true)) return
      onSubmit({
        name: name.trim() || '무명',
        year,
        month,
        day,
        calendar,
        hour: -1,
        minute: 0,
        gender,
        region: birthRegion.regionName,
        cityOffsetMin: birthRegion.cityOffsetMin,
        currentConcern,
      })
      return
    }

    const parsed = parseClockTime(hourText, minuteText)
    if (!parsed) {
      setTimeError(BIRTH_CLOCK_ERROR)
      return
    }
    setTimeError('')
    if (birthRegion.blockIfInvalid(false)) return
    onSubmit({
      name: name.trim() || '무명',
      year,
      month,
      day,
      calendar,
      hour: parsed.hour,
      minute: parsed.minute,
      gender,
      region: birthRegion.regionName,
      cityOffsetMin: birthRegion.cityOffsetMin,
      currentConcern,
    })
  }

  return (
    <section id="saju-form" className="relative scroll-mt-20 bg-[#030307] px-5 py-20 sm:px-8 sm:py-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#030307] via-[#030307]/80 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(94,234,212,0.06),transparent_55%)]" />
      <div className="relative mx-auto max-w-2xl">
      <div className="mb-8 text-center">
        <p className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs tracking-[0.25em] text-teal-200/80 uppercase backdrop-blur-md">
          Arrival Coordinates
        </p>
        <h2 className="mt-5 text-2xl font-bold text-white sm:text-3xl">지구 도착 시각 (탄생 좌표) 입력</h2>
        <p className="mt-3 text-sm font-light text-white/70">
          지구의 인공적인 표준시(GMT+9)로 왜곡되었던 당신의 진짜 우주 궤도를 찾아드립니다.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass rounded-3xl p-6 sm:p-8">
        {/* 이름 */}
        <div className="mb-6">
          <label htmlFor="name" className={labelClass}>
            <User2 className="size-4" /> 이름 (탐사대원 명칭)
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="이름을 입력하세요"
            className="w-full rounded-xl border border-border bg-[#1e1e2e] px-4 py-3.5 text-base text-white outline-none transition-colors placeholder:text-white/40 focus:border-primary/60 focus:ring-2 focus:ring-ring/40"
          />
        </div>

        {/* 생년월일 */}
        <div className="mb-6">
          <span className={labelClass}>
            <Calendar className="size-4" /> 생년월일
          </span>
          <div className="grid grid-cols-3 gap-3">
            <select aria-label="출생 연도" value={year} onChange={(e) => setYear(Number(e.target.value))} className={selectClass}>
              {YEARS.map((y) => (<option key={y} value={y}>{y}년</option>))}
            </select>
            <select aria-label="출생 월" value={month} onChange={(e) => setMonth(Number(e.target.value))} className={selectClass}>
              {MONTHS.map((m) => (<option key={m} value={m}>{m}월</option>))}
            </select>
            <select aria-label="출생 일" value={day} onChange={(e) => setDay(Number(e.target.value))} className={selectClass}>
              {DAYS.map((d) => (<option key={d} value={d}>{d}일</option>))}
            </select>
          </div>
        </div>

        {/* 양력 / 음력 / 음력(윤달) */}
        <div className="mb-6">
          <span className={labelClass}>달력 기준</span>
          <div className="grid grid-cols-3 gap-2">
            {(['solar', 'lunar', 'lunar-leap'] as const).map((c) => (
              <button key={c} type="button" onClick={() => setCalendar(c)} aria-pressed={calendar === c}
                className={`rounded-lg border px-2 py-2.5 text-sm font-medium transition-colors ${calendar === c ? 'border-primary bg-primary/15 text-primary' : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'}`}>
                {c === 'solar' ? '양력' : c === 'lunar' ? '음력' : '음력(윤달)'}
              </button>
            ))}
          </div>
          {calendar === 'lunar-leap' && (
            <p className="mt-2 break-keep rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-xs text-accent/90">
              윤월(윤달) 출생자의 경우 해당 월의 기운이 평월과 다르게 작용할 수 있어 추가 보정 계산이 적용됩니다.
            </p>
          )}
        </div>

        {/* 출생 시간 */}
        <div className="mb-6">
          <span className={labelClass}>
            <Clock className="size-4" /> 출생시간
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
              if (checked) birthRegion.clearTriedSubmit()
            }}
            error={timeError}
            unknownLabel="출생 시간을 모릅니다"
            variant="dark"
            hint={unknownHour ? HOUR_REGION_HINT_UNKNOWN : HOUR_REGION_HINT_KNOWN}
          />
        </div>

        <BirthRegionPicker {...birthRegion.pickerProps(parsedTime ? parsedTime.hour : -1, unknownHour, false, parsedTime?.minute ?? 0)} />

        {/* 시(時) 경계 경고 */}
        {nearBoundary && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-4">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-yellow-500" />
            <div>
              <p className="text-sm font-medium text-yellow-100">시(時) 경계 시간대 안내</p>
              <p className="mt-1 text-xs text-yellow-100/80">
                보정 후 출생 시간이 사주의 시(時)가 바뀌는 경계 부근에 있습니다. 다음 단계의 생체 자전 궤도 질문을 통해 지방시/표준시 중 더 정확한 시간을 판별해 드립니다.
              </p>
            </div>
          </div>
        )}

        {/* 성별 */}
        <div className="mb-8">
          <span className={labelClass}>성별 (대운 순역행 및 관성·재성 해석 반영)</span>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setGender('male')} aria-pressed={gender === 'male'}
              className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3.5 text-base font-medium transition-colors ${gender === 'male' ? 'border-primary bg-primary/15 text-primary' : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'}`}>
              <Mars className="size-4" /> 남성
            </button>
            <button type="button" onClick={() => setGender('female')} aria-pressed={gender === 'female'}
              className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3.5 text-base font-medium transition-colors ${gender === 'female' ? 'border-primary bg-primary/15 text-primary' : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'}`}>
              <Venus className="size-4" /> 여성
            </button>
          </div>
        </div>

        <button type="submit"
          className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full border border-primary/60 bg-primary/10 px-6 py-4 text-base font-bold text-foreground transition-all hover:border-primary hover:bg-primary/20 hover:neon-glow focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none">
          나의 코스믹 스타맵 시작하기
          <Sparkles className="size-5 text-primary" />
        </button>
      </form>
      </div>
    </section>
  )
}
