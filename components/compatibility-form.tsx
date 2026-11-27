'use client'

import { useState, type FormEvent } from 'react'
import { User as User2, Calendar, Clock, Venus, Mars, Heart, Sparkles } from 'lucide-react'
import { calculateSaju, parseClockTime, type SajuResult } from '@/lib/saju'
import { BirthClockFields, BIRTH_CLOCK_ERROR } from '@/components/birth-clock-fields'
import { BirthRegionPicker } from '@/components/birth-region-picker'
import {
  HOUR_REGION_HINT_KNOWN,
  HOUR_REGION_HINT_UNKNOWN,
  useBirthRegionInput,
} from '@/components/use-birth-region-input'

type PersonForm = {
  name: string
  year: number
  month: number
  day: number
  hourText: string
  minuteText: string
  hourUnknown: boolean
  timeError: string
  calendar: 'solar' | 'lunar' | 'lunar-leap'
  gender: 'male' | 'female'
}

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 100 }, (_, i) => CURRENT_YEAR - i)
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)

const selectClass = 'cosmic-select'
const labelClass = 'cosmic-label'

function PersonInput({
  label,
  idPrefix,
  person,
  onChange,
  region,
}: {
  label: string
  idPrefix: string
  person: PersonForm
  onChange: (p: PersonForm) => void
  region: ReturnType<typeof useBirthRegionInput>
}) {
  const parsed = person.hourUnknown ? null : parseClockTime(person.hourText, person.minuteText)
  return (
    <div className="cosmic-card p-5">
      <p className="mb-4 flex items-center gap-2 text-sm font-bold text-primary">
        <Heart className="size-4" /> {label}
      </p>

      <div className="mb-4">
        <label className={labelClass}><User2 className="size-4" /> 이름</label>
        <input
          type="text"
          value={person.name}
          onChange={(e) => onChange({ ...person, name: e.target.value })}
          placeholder="이름"
          className="cosmic-input"
        />
      </div>

      <div className="mb-4">
        <span className={labelClass}><Calendar className="size-4" /> 생년월일</span>
        <div className="mb-3 grid grid-cols-3 gap-2">
          {([
            ['solar', '양력'],
            ['lunar', '음력'],
            ['lunar-leap', '음력 윤달'],
          ] as const).map(([value, calLabel]) => (
            <button
              key={value}
              type="button"
              onClick={() => onChange({ ...person, calendar: value })}
              aria-pressed={person.calendar === value}
              className={`rounded-lg border px-2 py-2 text-sm transition-colors ${person.calendar === value ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'}`}
            >
              {calLabel}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          <select aria-label="연도" value={person.year} onChange={(e) => onChange({ ...person, year: Number(e.target.value) })} className={selectClass}>
            {YEARS.map((y) => <option key={y} value={y}>{y}년</option>)}
          </select>
          <select aria-label="월" value={person.month} onChange={(e) => onChange({ ...person, month: Number(e.target.value) })} className={selectClass}>
            {MONTHS.map((m) => <option key={m} value={m}>{m}월</option>)}
          </select>
          <select aria-label="일" value={person.day} onChange={(e) => onChange({ ...person, day: Number(e.target.value) })} className={selectClass}>
            {DAYS.map((d) => <option key={d} value={d}>{d}일</option>)}
          </select>
        </div>
      </div>

      <div className="mb-4">
        <span className={labelClass}><Clock className="size-4" /> 출생 시간</span>
        <BirthClockFields
          hourText={person.hourText}
          minuteText={person.minuteText}
          onHourText={(value) => onChange({ ...person, hourText: value, timeError: '' })}
          onMinuteText={(value) => onChange({ ...person, minuteText: value, timeError: '' })}
          unknown={person.hourUnknown}
          onUnknownChange={(checked) => {
            onChange({ ...person, hourUnknown: checked, timeError: '' })
            if (checked) region.clearTriedSubmit()
          }}
          error={person.timeError}
          idPrefix={idPrefix}
          hint={person.hourUnknown ? HOUR_REGION_HINT_UNKNOWN : HOUR_REGION_HINT_KNOWN}
        />
      </div>

      <div className="mb-4">
        <span className={labelClass}>성별</span>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => onChange({ ...person, gender: 'male' })} aria-pressed={person.gender === 'male'} data-active={person.gender === 'male'}
            className="cosmic-toggle">
            <Mars className="size-4" /> 남성
          </button>
          <button type="button" onClick={() => onChange({ ...person, gender: 'female' })} aria-pressed={person.gender === 'female'} data-active={person.gender === 'female'}
            className="cosmic-toggle">
            <Venus className="size-4" /> 여성
          </button>
        </div>
      </div>

      <BirthRegionPicker {...region.pickerProps(
        parsed?.hour ?? -1,
        person.hourUnknown,
        false,
        parsed?.minute ?? 0,
      )} />
    </div>
  )
}

export function CompatibilityForm({
  onSubmit,
}: {
  onSubmit: (
    a: { name: string; result: SajuResult; hourUnknown: boolean },
    b: { name: string; result: SajuResult; hourUnknown: boolean },
  ) => void
}) {
  const regionA = useBirthRegionInput('birth-region-search-a')
  const regionB = useBirthRegionInput('birth-region-search-b')
  const [personA, setPersonA] = useState<PersonForm>({
    name: '', year: 1995, month: 1, day: 1, hourText: '', minuteText: '', hourUnknown: false, timeError: '', calendar: 'solar', gender: 'male',
  })
  const [personB, setPersonB] = useState<PersonForm>({
    name: '', year: 1995, month: 6, day: 15, hourText: '', minuteText: '', hourUnknown: false, timeError: '', calendar: 'solar', gender: 'female',
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    let nextA = { ...personA, timeError: '' }
    let nextB = { ...personB, timeError: '' }
    let hourA = -1
    let minuteA = 0
    let hourB = -1
    let minuteB = 0

    if (!personA.hourUnknown) {
      const parsed = parseClockTime(personA.hourText, personA.minuteText)
      if (!parsed) nextA = { ...nextA, timeError: BIRTH_CLOCK_ERROR }
      else {
        hourA = parsed.hour
        minuteA = parsed.minute
      }
    }
    if (!personB.hourUnknown) {
      const parsed = parseClockTime(personB.hourText, personB.minuteText)
      if (!parsed) nextB = { ...nextB, timeError: BIRTH_CLOCK_ERROR }
      else {
        hourB = parsed.hour
        minuteB = parsed.minute
      }
    }
    if (nextA.timeError || nextB.timeError) {
      setPersonA(nextA)
      setPersonB(nextB)
      return
    }
    if (regionA.blockIfInvalid(personA.hourUnknown)) return
    if (regionB.blockIfInvalid(personB.hourUnknown)) return
    const resultA = calculateSaju({
      year: personA.year,
      month: personA.month,
      day: personA.day,
      hour: hourA,
      minute: minuteA,
      calendar: personA.calendar,
      cityOffsetMin: regionA.cityOffsetMin,
      gender: personA.gender,
    })
    const resultB = calculateSaju({
      year: personB.year,
      month: personB.month,
      day: personB.day,
      hour: hourB,
      minute: minuteB,
      calendar: personB.calendar,
      cityOffsetMin: regionB.cityOffsetMin,
      gender: personB.gender,
    })
    onSubmit(
      { name: personA.name.trim() || 'A', result: resultA, hourUnknown: personA.hourUnknown },
      { name: personB.name.trim() || 'B', result: resultB, hourUnknown: personB.hourUnknown },
    )
  }

  return (
    <main className="cosmic-bg">
      <section className="cosmic-section mx-auto max-w-3xl scroll-mt-20">
        <div className="cosmic-header cosmic-anim mb-12">
          <span className="cosmic-eyebrow">Compatibility Analysis</span>
          <h2 className="cosmic-title">1:1 심층 궁합 보고서</h2>
          <p className="cosmic-subtitle">두 사람의 태어난 시공간을 교차하여 오행의 조화와 충·합의 흐름으로 궁합의 깊이를 풀이합니다.</p>
        </div>

        <form onSubmit={handleSubmit} className="cosmic-card cosmic-anim cosmic-anim-1 p-6 sm:p-8">
          <div className="grid gap-6 sm:grid-cols-2">
            <PersonInput label="첫 번째 사람" idPrefix="compat-a" person={personA} onChange={setPersonA} region={regionA} />
            <PersonInput label="두 번째 사람" idPrefix="compat-b" person={personB} onChange={setPersonB} region={regionB} />
          </div>

          <button type="submit" className="cosmic-btn w-full">
            <Sparkles className="size-5 text-primary" />
            궁합 분석하기
          </button>
        </form>
      </section>
    </main>
  )
}
