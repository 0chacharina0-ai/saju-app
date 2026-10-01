import type { ThemeQuote, UserOrderRow, UserSubscriptionRow } from '@/lib/database.types'
import {
  THEME_REPORT_LISTED_AMOUNT,
  type SubscriptionPlan,
} from '@/lib/product-catalog'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/supabase/env'

export function isSubscriptionLive(row: UserSubscriptionRow | null) {
  if (!row) return false
  if (row.status !== 'active') return false
  return new Date(row.current_period_end).getTime() > Date.now()
}

export async function fetchOwnSubscription(): Promise<UserSubscriptionRow | null> {
  if (!isSupabaseConfigured()) return null
  const supabase = createClient()
  const { data: authData } = await supabase.auth.getUser()
  if (!authData.user) return null
  const { data, error } = await supabase
    .from('user_subscriptions')
    .select('*')
    .eq('user_id', authData.user.id)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function fetchOwnOrders(): Promise<UserOrderRow[]> {
  if (!isSupabaseConfigured()) return []
  const supabase = createClient()
  const { data: authData } = await supabase.auth.getUser()
  if (!authData.user) return []
  const { data, error } = await supabase
    .from('user_orders')
    .select('*')
    .eq('user_id', authData.user.id)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function quoteThemeReport(): Promise<ThemeQuote> {
  const guest: ThemeQuote = {
    logged_in: false,
    amount: THEME_REPORT_LISTED_AMOUNT,
    original_amount: THEME_REPORT_LISTED_AMOUNT,
    use_credit: false,
    subscriber_discount: false,
    theme_credit_remaining: 0,
  }
  if (!isSupabaseConfigured()) return guest
  const supabase = createClient()
  const { data: authData } = await supabase.auth.getUser()
  if (!authData.user) return guest
  const { data, error } = await supabase.rpc('quote_theme_report', {})
  if (error) throw error
  const quote = data as ThemeQuote
  return {
    logged_in: Boolean(quote.logged_in),
    amount: Number(quote.amount),
    original_amount: Number(quote.original_amount),
    use_credit: Boolean(quote.use_credit),
    subscriber_discount: Boolean(quote.subscriber_discount),
    theme_credit_remaining: Number(quote.theme_credit_remaining ?? 0),
  }
}

export async function activateSubscription(plan: SubscriptionPlan) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase 환경 변수가 아직 설정되지 않았습니다.')
  }
  const supabase = createClient()
  const { data: authData } = await supabase.auth.getUser()
  if (!authData.user) {
    throw new Error('로그인 후 구독을 시작할 수 있습니다.')
  }
  const { data, error } = await supabase.rpc('activate_subscription', { p_plan: plan })
  if (error) {
    if (error.message.includes('already subscribed')) {
      throw new Error('이미 이용 중인 구독이 있습니다.')
    }
    throw new Error(error.message)
  }
  return data
}

export async function unlockThemeReportForAccount() {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase 환경 변수가 아직 설정되지 않았습니다.')
  }
  const supabase = createClient()
  const { data: authData } = await supabase.auth.getUser()
  if (!authData.user) {
    return { guest: true as const, amount: THEME_REPORT_LISTED_AMOUNT }
  }
  const { data, error } = await supabase.rpc('unlock_theme_report', {})
  if (error) {
    if (error.message.includes('credit unavailable')) {
      throw new Error('무료 이용권을 지금 사용할 수 없습니다. 잠시 후 다시 시도해 주세요.')
    }
    throw new Error(error.message)
  }
  const result = data as { ok?: boolean; amount?: number; use_credit?: boolean }
  return {
    guest: false as const,
    amount: Number(result.amount),
    use_credit: Boolean(result.use_credit),
  }
}
