import type { AdditionalAnswers } from '@/components/additional-questions'
import type { SajuFormValues } from '@/components/saju-form'
import type { Json, UserSavedReportListItem, UserSavedReportRow } from '@/lib/database.types'
import { SAJU_FULL_LISTED_AMOUNT, SAJU_FULL_PRODUCT_KEY } from '@/lib/product-catalog'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import type { SajuResult } from '@/lib/saju'

export { SAJU_FULL_LISTED_AMOUNT, SAJU_FULL_PRODUCT_KEY }
export const SAJU_FULL_TITLE = '1:1 맞춤 정통사주 (평생 대운 & 우주 궤도)'

const CLAIM_TOKEN_KEY = 'unciel-saju-claim-token'
const PENDING_REPORT_KEY = 'unciel-pending-saju-report'

export type PendingSajuReport = {
  claimToken: string
  title: string
  productKey: typeof SAJU_FULL_PRODUCT_KEY
  values: SajuFormValues
  additional: AdditionalAnswers
  result: SajuResult
  createdAt: string
}

export function getOrCreateClaimToken(): string {
  if (typeof window === 'undefined') return ''
  let token = localStorage.getItem(CLAIM_TOKEN_KEY)
  if (!token) {
    token = crypto.randomUUID()
    localStorage.setItem(CLAIM_TOKEN_KEY, token)
  }
  return token
}

export function readPendingSajuReport(): PendingSajuReport | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(PENDING_REPORT_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as PendingSajuReport
    if (!parsed?.claimToken || !parsed.values || !parsed.result || !parsed.additional) return null
    return parsed
  } catch {
    return null
  }
}

export function writePendingSajuReport(report: PendingSajuReport) {
  localStorage.setItem(PENDING_REPORT_KEY, JSON.stringify(report))
  localStorage.setItem(CLAIM_TOKEN_KEY, report.claimToken)
}

export function pendingReportFromLive(
  values: SajuFormValues,
  result: SajuResult,
  additional: AdditionalAnswers,
): PendingSajuReport {
  return {
    claimToken: getOrCreateClaimToken(),
    title: SAJU_FULL_TITLE,
    productKey: SAJU_FULL_PRODUCT_KEY,
    values,
    additional,
    result,
    createdAt: new Date().toISOString(),
  }
}

function toJson(value: unknown): Json {
  return JSON.parse(JSON.stringify(value)) as Json
}

export async function persistSajuReportToAccount(report: PendingSajuReport): Promise<string | null> {
  writePendingSajuReport(report)
  if (!isSupabaseConfigured()) return null

  const supabase = createClient()
  const { data: authData } = await supabase.auth.getUser()
  if (!authData.user) return null

  const { data, error } = await supabase.rpc('save_saju_report', {
    p_claim_token: report.claimToken,
    p_title: report.title,
    p_form_values: toJson(report.values),
    p_additional: toJson(report.additional),
    p_saju_result: toJson(report.result),
  })
  if (error) {
    console.error('[unciel] save_saju_report failed', error)
    throw new Error('SAVE_FAILED')
  }
  return data
}

export async function claimPendingReportsForCurrentUser(): Promise<number> {
  if (!isSupabaseConfigured()) return 0
  const pending = readPendingSajuReport()
  const token = typeof window !== 'undefined' ? localStorage.getItem(CLAIM_TOKEN_KEY) : null
  const tokens = [pending?.claimToken, token].filter((item): item is string => Boolean(item))
  if (tokens.length === 0) return 0

  const unique = Array.from(new Set(tokens))
  const supabase = createClient()

  if (pending) {
    try {
      await persistSajuReportToAccount(pending)
    } catch {
      // 토큰 연결만 시도한다.
    }
  }

  const { data, error } = await supabase.rpc('claim_saved_reports', { p_tokens: unique })
  if (error) throw error
  return data ?? 0
}

export async function fetchOwnSavedReports(): Promise<UserSavedReportListItem[]> {
  if (!isSupabaseConfigured()) return []
  const supabase = createClient()
  const { data, error } = await supabase
    .from('user_saved_reports')
    .select('id, title, listed_amount, product_key, created_at')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as UserSavedReportListItem[]
}

export async function fetchOwnSavedReport(id: string): Promise<UserSavedReportRow | null> {
  if (!isSupabaseConfigured()) return null
  const supabase = createClient()
  const { data, error } = await supabase
    .from('user_saved_reports')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data as UserSavedReportRow | null
}

export function parseSavedReportPayload(row: UserSavedReportRow): PendingSajuReport | null {
  const values = row.form_values as unknown as SajuFormValues
  const additional = row.additional_answers as unknown as AdditionalAnswers
  const result = row.saju_result as unknown as SajuResult
  if (!values || !additional || !result) return null
  return {
    claimToken: row.claim_token,
    title: row.title,
    productKey: SAJU_FULL_PRODUCT_KEY,
    values,
    additional,
    result,
    createdAt: row.created_at,
  }
}
