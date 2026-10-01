'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Calendar, Clock, User as User2, Venus, Mars } from 'lucide-react'
import {
  clockTextsFromSaved,
  emptySavedSajuInput,
  resolveTimeBranch,
  savedBirthTimeLabel,
  type SavedSajuInput,
} from '@/lib/user-saju-profile'
import { parseClockTime } from '@/lib/saju'
import { saveOwnSajuProfile } from '@/lib/own-saju-profile'
import { BirthClockFields, BIRTH_CLOCK_ERROR } from '@/components/birth-clock-fields'
import { BirthRegionPicker } from '@/components/birth-region-picker'
import {
  HOUR_REGION_HINT_KNOWN,
  HOUR_REGION_HINT_UNKNOWN,
  useBirthRegionInput,
} from '@/components/use-birth-region-input'

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 100 }, (_, i) => CURRENT_YEAR - i)
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)

const selectClass =
  'w-full appearance-none rounded-xl border border-border bg-[#1e293b] px-4 py-3.5 text-base text-white outline-none transition-colors focus:border-primary/60 focus:ring-2 focus:ring-ring/40'

function applySavedToClock(input: SavedSajuInput) {
  return {
    unknownHour: input.hour < 0,
    ...clockTextsFromSaved(input),
  }
}

export function SavedSajuEditor({
  initial,
  onSaved,
}: {
  initial: SavedSajuInput | null
  onSaved: (saved: SavedSajuInput) => void
}) {
  const [form, setForm] = useState<SavedSajuInput>(initial ?? emptySavedSajuInput())
  const [unknownHour, setUnknownHour] = useState(initial ? initial.hour < 0 : false)
  const [hourText, setHourText] = useState(initial ? clockTextsFromSaved(initial).hourText : '')
  const [minuteText, setMinuteText] = useState(initial ? clockTextsFromSaved(initial).minuteText : '')
  const [timeError, setTimeError] = useState('')
  const [editing, setEditing] = useState(!initial)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const birthRegion = useBirthRegionInput('birth-region-search-mypage')

  useEffect(() => {
    if (!initial) {
      birthRegion.hydrate('', 0)
      return
    }
    setForm(initial)
    const clock = applySavedToClock(initial)
    setUnknownHour(clock.unknownHour)
    setHourText(clock.hourText)
    setMinuteText(clock.minuteText)
    setTimeError('')
    setEditing(false)
    birthRegion.hydrate(initial.region, initial.cityOffsetMin)
    // hydrate는 저장된 프로필이 바뀔 때만 맞춘다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial])

  const parsedTime = parseClockTime(hourText, minuteText)
  const pickerHour = unknownHour ? -1 : (parsedTime?.hour ?? (form.hour >= 0 ? form.hour : -1))
  const pickerMinute = unknownHour ? 0 : (parsedTime?.minute ?? (form.hour >= 0 ? form.minute : 0))
  const display = savedBirthTimeLabel(form)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setTimeError('')

    let hour = form.hour
    let minute = form.minute
    if (unknownHour) {
      hour = -1
      minute = 0
    } else {
      const parsed = parseClockTime(hourText, minuteText)
      if (!parsed) {
        setTimeError(BIRTH_CLOCK_ERROR)
        return
      }
      hour = parsed.hour
      minute = parsed.minute
    }

    if (birthRegion.blockIfInvalid(unknownHour)) return
    setBusy(true)
    const nextInput: SavedSajuInput = {
      ...form,
      hour,
      minute,
      timeBranch: resolveTimeBranch(hour, minute),
      region: birthRegion.regionName,
      cityOffsetMin: birthRegion.cityOffsetMin,
    }

    void saveOwnSajuProfile(nextInput)
      .then((saved) => {
        onSaved(saved)
        setForm(saved)
        const clock = applySavedToClock(saved)
        setUnknownHour(clock.unknownHour)
        setHourText(clock.hourText)
        setMinuteText(clock.minuteText)
        setEditing(false)
        setMessage('내 사주 정보를 저장했습니다.')
      })
      .catch((saveError) => {
        setError(saveError instanceof Error ? saveError.message : '저장하지 못했습니다.')
      })
      .finally(() => {
        setBusy(false)
      })
  }

  return (
    <div className="rounded-2xl border border-border bg-secondary/20 p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-base font-bold">
          <User2 className="size-5 text-primary" /> 내 사주 정보
        </h3>
        {initial && (
          <button
            type="button"
            onClick={() => {
              setEditing(!editing)
              setMessage('')
              setError('')
              setTimeError('')
              if (initial) {
                setForm(initial)
                const clock = applySavedToClock(initial)
                setUnknownHour(clock.unknownHour)
                setHourText(clock.hourText)
                setMinuteText(clock.minuteText)
                birthRegion.hydrate(initial.region, initial.cityOffsetMin)
              }
            }}
            className="rounded-full border border-primary/50 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
          >
            {editing ? '취소' : '수정'}
          </button>
        )}
      </div>

      <p className="mb-4 text-sm text-muted-foreground">
        회원 본인의 사주 정보만 계정에 저장합니다. 이름, 생년월일, 양력/음력, 태어난 시간, 성별, 지역만 보관하며 계산 결과나 다른 사람의 정보는 저장하지 않습니다.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <User2 className="size-3.5" /> 이름
          </label>
          <input
            disabled={!editing}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-border bg-[#1e1e2e] px-3 py-2 text-sm text-white outline-none focus:border-primary/60 disabled:opacity-60"
          />
        </div>

        <div>
          <span className="mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="size-3.5" /> 생년월일
          </span>
          <div className="grid grid-cols-3 gap-2">
            <select disabled={!editing} aria-label="연도" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} className={selectClass}>
              {YEARS.map((y) => <option key={y} value={y}>{y}년</option>)}
            </select>
            <select disabled={!editing} aria-label="월" value={form.month} onChange={(e) => setForm({ ...form, month: Number(e.target.value) })} className={selectClass}>
              {MONTHS.map((m) => <option key={m} value={m}>{m}월</option>)}
            </select>
            <select disabled={!editing} aria-label="일" value={form.day} onChange={(e) => setForm({ ...form, day: Number(e.target.value) })} className={selectClass}>
              {DAYS.map((d) => <option key={d} value={d}>{d}일</option>)}
            </select>
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-xs text-muted-foreground">달력</span>
          <div className="grid grid-cols-3 gap-2">
            {([
              ['solar', '양력'],
              ['lunar', '음력'],
              ['lunar-leap', '음력 윤달'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                disabled={!editing}
                onClick={() => setForm({ ...form, calendar: value })}
                aria-pressed={form.calendar === value}
                className={`rounded-lg border px-2 py-2 text-sm transition-colors ${form.calendar === value ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'} disabled:opacity-60`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5" /> 출생 시간
          </span>
          {!editing ? (
            <div className="space-y-1 text-sm text-foreground">
              <p>출생시간: {display.clock === '모름' ? '모름' : display.clock}</p>
              <p>시간대: {form.hour < 0 ? '없음' : display.branch}</p>
            </div>
          ) : (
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
              unknownLabel="태어난 시간을 모름"
              idPrefix="mypage-birth"
              variant="dark"
              hint={unknownHour ? HOUR_REGION_HINT_UNKNOWN : HOUR_REGION_HINT_KNOWN}
            />
          )}
        </div>

        <div>
          <span className="mb-1.5 block text-xs text-muted-foreground">성별</span>
          <div className="flex gap-2">
            <button type="button" disabled={!editing} onClick={() => setForm({ ...form, gender: 'male' })} aria-pressed={form.gender === 'male'}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-sm transition-colors ${form.gender === 'male' ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'} disabled:opacity-60`}>
              <Mars className="size-4" /> 남
            </button>
            <button type="button" disabled={!editing} onClick={() => setForm({ ...form, gender: 'female' })} aria-pressed={form.gender === 'female'}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-sm transition-colors ${form.gender === 'female' ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'} disabled:opacity-60`}>
              <Venus className="size-4" /> 여
            </button>
          </div>
        </div>

        <BirthRegionPicker {...birthRegion.pickerProps(pickerHour < 0 ? 12 : pickerHour, unknownHour, !editing, pickerMinute)} />

        {editing && (
          <button type="submit" disabled={busy} className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/80 disabled:opacity-50">
            저장하기
          </button>
        )}
      </form>

      {message && <p className="mt-3 text-sm text-emerald-400">{message}</p>}
      {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}
    </div>
  )
}
