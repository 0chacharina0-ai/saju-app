const THEME_PREFIX = 'unciel.theme-draft.'
const HOME_KEY = 'unciel.home-saju-draft'
const CHECKOUT_KEY = 'unciel.checkout-saju-draft'

function canUseStorage() {
  return typeof window !== 'undefined'
}

function readJson<T>(key: string): T | null {
  if (!canUseStorage()) return null
  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function writeJson(key: string, value: unknown) {
  if (!canUseStorage()) return
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // private mode or quota
  }
}

function removeKey(key: string) {
  if (!canUseStorage()) return
  try {
    window.sessionStorage.removeItem(key)
  } catch {
    // ignore
  }
}

export type ThemeDraft = {
  v: 1
  name: string
  year: number
  month: number
  day: number
  hourText: string
  minuteText: string
  hourUnknown: boolean
  calendar: 'solar' | 'lunar' | 'lunar-leap'
  gender: 'male' | 'female'
  regionName: string
  cityOffsetMin: number
  timeStandard?: 'kst' | 'lmt'
  mbti: string
  loveFocus: string
  unlocked: boolean
  part: number
}

export type SajuFlowDraft = {
  v: 1
  values: {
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
  step: string
  timeCorrection: 'local' | 'standard'
  additional: {
    concernAreas: string[]
    loveStatus: string
    freeQuestion: string
    currentConcern: string
  } | null
  fromFreePreview?: boolean
}

function isThemeDraft(value: unknown): value is ThemeDraft {
  if (!value || typeof value !== 'object') return false
  const item = value as ThemeDraft
  return (
    item.v === 1 &&
    typeof item.year === 'number' &&
    typeof item.month === 'number' &&
    typeof item.day === 'number' &&
    typeof item.hourUnknown === 'boolean' &&
    (item.calendar === 'solar' || item.calendar === 'lunar' || item.calendar === 'lunar-leap') &&
    (item.gender === 'male' || item.gender === 'female')
  )
}

function isSajuFlowDraft(value: unknown): value is SajuFlowDraft {
  if (!value || typeof value !== 'object') return false
  const item = value as SajuFlowDraft
  const values = item.values
  return (
    item.v === 1 &&
    !!values &&
    typeof values.year === 'number' &&
    typeof values.month === 'number' &&
    typeof values.day === 'number' &&
    typeof values.hour === 'number' &&
    typeof item.step === 'string'
  )
}

export function readThemeDraft(themeKey: string): ThemeDraft | null {
  const parsed = readJson<ThemeDraft>(`${THEME_PREFIX}${themeKey}`)
  return isThemeDraft(parsed) ? parsed : null
}

export function writeThemeDraft(themeKey: string, draft: ThemeDraft) {
  writeJson(`${THEME_PREFIX}${themeKey}`, draft)
}

export function clearThemeDraft(themeKey: string) {
  removeKey(`${THEME_PREFIX}${themeKey}`)
}

export function readHomeSajuDraft(): SajuFlowDraft | null {
  const parsed = readJson<SajuFlowDraft>(HOME_KEY)
  return isSajuFlowDraft(parsed) ? parsed : null
}

export function writeHomeSajuDraft(draft: SajuFlowDraft) {
  writeJson(HOME_KEY, draft)
}

export function clearHomeSajuDraft() {
  removeKey(HOME_KEY)
}

export function readCheckoutSajuDraft(): SajuFlowDraft | null {
  const parsed = readJson<SajuFlowDraft>(CHECKOUT_KEY)
  return isSajuFlowDraft(parsed) ? parsed : null
}

export function writeCheckoutSajuDraft(draft: SajuFlowDraft) {
  writeJson(CHECKOUT_KEY, draft)
}

export function clearCheckoutSajuDraft() {
  removeKey(CHECKOUT_KEY)
}
