import type { SajuFormValues } from '@/components/saju-form'
import type { UserSajuProfileRow } from '@/lib/database.types'
import { formatClockTime, shiChenLabel } from '@/lib/saju'

export type SavedSajuInput = {
  name: string
  year: number
  month: number
  day: number
  calendar: SajuFormValues['calendar']
  /** 실제 시 0~23. 모르면 -1 */
  hour: number
  /** 실제 분 0~59. 모르면 0 */
  minute: number
  /** 시진. 모르면 null */
  timeBranch: string | null
  gender: SajuFormValues['gender']
  region: string
  cityOffsetMin: number
}

export function clockTextsFromSaved(input: SavedSajuInput): { hourText: string; minuteText: string } {
  if (input.hour < 0) return { hourText: '', minuteText: '' }
  return {
    hourText: String(input.hour).padStart(2, '0'),
    minuteText: String(input.minute).padStart(2, '0'),
  }
}

export function resolveTimeBranch(hour: number, minute: number): string | null {
  if (hour < 0) return null
  return shiChenLabel(hour, minute)
}

export function savedBirthTimeLabel(input: SavedSajuInput): { clock: string; branch: string } {
  if (input.hour < 0) {
    return { clock: '모름', branch: '없음' }
  }
  return {
    clock: formatClockTime(input.hour, input.minute),
    branch: input.timeBranch ?? shiChenLabel(input.hour, input.minute),
  }
}

export function toSavedSajuInput(row: UserSajuProfileRow): SavedSajuInput {
  const calendar: SajuFormValues['calendar'] =
    row.calendar_type === 'solar'
      ? 'solar'
      : row.is_leap_month
        ? 'lunar-leap'
        : 'lunar'

  const hour = row.birth_hour
  const minute = typeof row.birth_minute === 'number' && Number.isInteger(row.birth_minute)
    ? Math.min(59, Math.max(0, row.birth_minute))
    : 0
  const timeBranch =
    hour < 0
      ? null
      : row.time_branch ?? shiChenLabel(hour, minute)

  return {
    name: row.name,
    year: row.birth_year,
    month: row.birth_month,
    day: row.birth_day,
    calendar,
    hour,
    minute,
    timeBranch,
    gender: row.gender,
    region: row.region,
    cityOffsetMin: row.city_offset_min,
  }
}

export function toUserSajuProfilePayload(input: SavedSajuInput) {
  const calendar_type = input.calendar === 'solar' ? 'solar' : 'lunar'
  const is_leap_month = input.calendar === 'lunar-leap'
  const hour = input.hour
  const minute = hour < 0 ? 0 : Math.min(59, Math.max(0, input.minute))
  const time_branch = resolveTimeBranch(hour, minute)

  return {
    name: input.name.trim() || '무명',
    birth_year: input.year,
    birth_month: input.month,
    birth_day: input.day,
    calendar_type: calendar_type as 'solar' | 'lunar',
    is_leap_month,
    birth_hour: hour,
    birth_minute: minute,
    time_branch,
    gender: input.gender,
    region: input.region,
    city_offset_min: input.cityOffsetMin,
  }
}

export const emptySavedSajuInput = (): SavedSajuInput => ({
  name: '',
  year: 1995,
  month: 1,
  day: 1,
  calendar: 'solar',
  hour: 12,
  minute: 0,
  timeBranch: null,
  gender: 'male',
  region: '',
  cityOffsetMin: 0,
})
