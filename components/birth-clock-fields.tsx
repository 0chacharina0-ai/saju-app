'use client'

import { parseClockTime, formatClockTime, shiChenLabel } from '@/lib/saju'

export const BIRTH_CLOCK_ERROR = '올바른 출생시간을 입력해주세요. (예: 23:49)'

const DARK_INPUT =
  'w-full appearance-none rounded-xl border border-border bg-[#1e293b] px-4 py-3.5 text-center text-base tabular-nums text-white outline-none transition-colors placeholder:text-white/40 focus:border-primary/60 focus:ring-2 focus:ring-ring/40 disabled:opacity-50'

const COSMIC_INPUT = 'cosmic-input text-center tabular-nums disabled:opacity-50'

export function BirthClockFields({
  hourText,
  minuteText,
  onHourText,
  onMinuteText,
  unknown,
  onUnknownChange,
  error,
  disabled = false,
  unknownLabel = '태어난 시간을 모름',
  idPrefix = 'birth',
  variant = 'cosmic',
  hint,
}: {
  hourText: string
  minuteText: string
  onHourText: (value: string) => void
  onMinuteText: (value: string) => void
  unknown: boolean
  onUnknownChange: (next: boolean) => void
  error?: string
  disabled?: boolean
  unknownLabel?: string
  idPrefix?: string
  variant?: 'dark' | 'cosmic'
  hint?: string
}) {
  const parsed = parseClockTime(hourText, minuteText)
  const inputClass = variant === 'dark' ? DARK_INPUT : COSMIC_INPUT
  const hourId = `${idPrefix}-hour`
  const minuteId = `${idPrefix}-minute`

  return (
    <>
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor={hourId}>시</label>
        <input
          id={hourId}
          type="text"
          inputMode="numeric"
          maxLength={2}
          placeholder="23"
          value={hourText}
          disabled={disabled || unknown}
          autoComplete="off"
          aria-invalid={Boolean(error)}
          onChange={(e) => onHourText(e.target.value.replace(/\D/g, '').slice(0, 2))}
          className={inputClass}
        />
        <span className="text-lg font-semibold text-muted-foreground" aria-hidden>:</span>
        <label className="sr-only" htmlFor={minuteId}>분</label>
        <input
          id={minuteId}
          type="text"
          inputMode="numeric"
          maxLength={2}
          placeholder="49"
          value={minuteText}
          disabled={disabled || unknown}
          autoComplete="off"
          aria-invalid={Boolean(error)}
          onChange={(e) => onMinuteText(e.target.value.replace(/\D/g, '').slice(0, 2))}
          className={inputClass}
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">예: 23:49</p>
      {error ? (
        <p className="mt-2 break-keep text-sm text-yellow-200">{error}</p>
      ) : null}
      {!unknown && parsed ? (
        <p className="mt-2 break-keep text-sm text-muted-foreground">
          입력 시각 {formatClockTime(parsed.hour, parsed.minute)} · 시간대 {shiChenLabel(parsed.hour, parsed.minute)}
        </p>
      ) : null}
      <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={unknown}
          disabled={disabled}
          onChange={(e) => onUnknownChange(e.target.checked)}
          className="size-4 accent-[var(--primary)]"
        />
        {unknownLabel}
      </label>
      {hint ? (
        <p className="mt-2 break-keep text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </>
  )
}
