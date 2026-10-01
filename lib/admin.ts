import type { Json } from '@/lib/database.types'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/supabase/env'

export type AdminSession = {
  configured: boolean
  loggedIn: boolean
  isAdmin: boolean
  canClaimFirst: boolean
  schemaMissing: boolean
}

export type AdminOverview = {
  member_count: number
  live_subscription_count: number
  order_count: number
  revenue_amount: number
  test_order_count: number
  coupon_count: number
}

export type AdminMemberListItem = {
  id: string
  display_name: string | null
  email: string | null
  created_at: string
  saju_name: string | null
  birth_year: number | null
  birth_month: number | null
  birth_day: number | null
  calendar_type: string | null
  is_leap_month: boolean | null
  birth_hour: number | null
  birth_minute: number | null
  gender: string | null
  region: string | null
  subscription_plan: string | null
  subscription_status: string | null
  current_period_end: string | null
  subscription_live: boolean
  last_order: { id: string; title: string; amount: number; created_at: string } | null
  coupon_grant_count: number
  coupon_used_count: number
}

export type AdminMemberDetail = {
  id: string
  display_name: string | null
  email: string | null
  provider: string | null
  created_at: string
  saju: {
    name: string
    birth_year: number
    birth_month: number
    birth_day: number
    calendar_type: string
    is_leap_month: boolean
    birth_hour: number
    birth_minute: number
    time_branch: string | null
    gender: string
    region: string
  } | null
  subscription: {
    id: string
    plan: string
    status: string
    live: boolean
    amount_charged: number
    current_period_start: string
    current_period_end: string
    theme_credit_remaining: number
    theme_credit_used: boolean
  } | null
  orders: AdminOrderListItem[]
  coupon_grants: {
    id: string
    coupon_id: string
    name: string
    code: string
    granted_at: string
    is_active: boolean
    starts_at: string | null
    ends_at: string | null
    expired: boolean
    used: boolean
    order_id: string | null
  }[]
}

export type AdminSubscriptionListItem = {
  id: string
  user_id: string
  email: string | null
  display_name: string | null
  plan: string
  status: string
  live: boolean
  amount_charged: number
  current_period_start: string
  current_period_end: string
  theme_credit_remaining: number
  theme_credit_used: boolean
  orders: { id: string; product_key: string; title: string; amount: number; created_at: string }[]
}

export type AdminOrderListItem = {
  id: string
  user_id?: string
  email?: string | null
  display_name?: string | null
  product_key: string
  title: string
  amount: number
  original_amount: number
  discount_amount: number
  status: string
  refunded_at: string | null
  access_source: string
  is_test?: boolean
  coupon_id: string | null
  coupon_code: string | null
  coupon_applied?: boolean
  created_at: string
}

export type AdminCouponListItem = {
  id: string
  name: string
  code: string
  discount_type: string
  discount_value: number
  product_key: string | null
  max_redemptions: number | null
  issued_count: number
  used_count: number
  remaining_count: number | null
  starts_at: string | null
  ends_at: string | null
  is_active: boolean
  expired: boolean
  created_at?: string
}

export type AdminCouponDetail = AdminCouponListItem & {
  grants: {
    user_id: string
    email: string | null
    display_name: string | null
    granted_at: string
    issued: boolean
    used: boolean
    applied_on_order: boolean
    order_id: string | null
    redeemed_at: string | null
    duplicate_use: boolean
    expired: boolean
  }[]
}

function asRecord(value: Json | null): Record<string, Json | undefined> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value
  }
  return {}
}

function asArray<T>(value: Json | null): T[] {
  if (Array.isArray(value)) return value as T[]
  return []
}

async function adminRpc(name: keyof import('@/lib/database.types').Database['public']['Functions'], args?: object) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc(name as never, (args ?? {}) as never)
  if (error) throw new Error(error.message)
  return data as Json
}

export async function fetchAdminSession(): Promise<AdminSession> {
  if (!isSupabaseConfigured()) {
    return { configured: false, loggedIn: false, isAdmin: false, canClaimFirst: false, schemaMissing: false }
  }
  const supabase = await createClient()
  const { data: authData } = await supabase.auth.getUser()
  if (!authData.user) {
    return { configured: true, loggedIn: false, isAdmin: false, canClaimFirst: false, schemaMissing: false }
  }
  const { data, error } = await supabase.rpc('admin_session')
  if (error) {
    const schemaMissing = /admin_session|schema cache|does not exist|PGRST202/i.test(error.message)
    return { configured: true, loggedIn: true, isAdmin: false, canClaimFirst: false, schemaMissing }
  }
  const row = asRecord(data)
  return {
    configured: true,
    loggedIn: Boolean(row.logged_in),
    isAdmin: Boolean(row.is_admin),
    canClaimFirst: Boolean(row.can_claim_first),
    schemaMissing: false,
  }
}

export async function fetchAdminOverview(): Promise<AdminOverview> {
  const row = asRecord(await adminRpc('admin_overview'))
  return {
    member_count: Number(row.member_count ?? 0),
    live_subscription_count: Number(row.live_subscription_count ?? 0),
    order_count: Number(row.order_count ?? 0),
    revenue_amount: Number(row.revenue_amount ?? 0),
    test_order_count: Number(row.test_order_count ?? 0),
    coupon_count: Number(row.coupon_count ?? 0),
  }
}

export async function fetchAdminMembers(): Promise<AdminMemberListItem[]> {
  return asArray<AdminMemberListItem>(await adminRpc('admin_list_members'))
}

export async function fetchAdminMemberDetail(userId: string): Promise<AdminMemberDetail> {
  return (await adminRpc('admin_member_detail', { p_user_id: userId })) as unknown as AdminMemberDetail
}

export async function fetchAdminSubscriptions(): Promise<AdminSubscriptionListItem[]> {
  return asArray<AdminSubscriptionListItem>(await adminRpc('admin_list_subscriptions'))
}

export async function fetchAdminOrders(): Promise<AdminOrderListItem[]> {
  return asArray<AdminOrderListItem>(await adminRpc('admin_list_orders'))
}

export async function fetchAdminCoupons(): Promise<AdminCouponListItem[]> {
  return asArray<AdminCouponListItem>(await adminRpc('admin_list_coupons'))
}

export async function fetchAdminCouponDetail(couponId: string): Promise<AdminCouponDetail> {
  return (await adminRpc('admin_coupon_detail', { p_coupon_id: couponId })) as unknown as AdminCouponDetail
}

export function productTypeLabel(key: string | null | undefined) {
  switch (key) {
    case 'subscription_monthly':
      return '월간 구독'
    case 'subscription_annual':
      return '연간 구독'
    case 'theme_report':
      return '테마 리포트'
    case 'newyear_2027':
      return '2027 신년운세'
    case 'saju_full':
      return '정밀 사주'
    case null:
    case undefined:
    case '':
      return '전체 상품'
    default:
      return key
  }
}

export function calendarLabel(type: string | null | undefined, leap?: boolean | null) {
  if (!type) return '—'
  if (type === 'lunar' && leap) return '음력 윤달'
  if (type === 'lunar') return '음력'
  return '양력'
}

export function genderLabel(value: string | null | undefined) {
  if (value === 'female') return '여성'
  if (value === 'male') return '남성'
  return '—'
}

export function birthTimeLabel(hour: number | null | undefined, minute?: number | null) {
  if (hour == null || hour < 0) return '모름'
  return `${String(hour).padStart(2, '0')}:${String(minute ?? 0).padStart(2, '0')}`
}

export function birthDateLabel(year?: number | null, month?: number | null, day?: number | null) {
  if (!year || !month || !day) return '—'
  return `${year}.${String(month).padStart(2, '0')}.${String(day).padStart(2, '0')}`
}

export function formatAdminDate(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })
}

export function orderStatusLabel(status: string | null | undefined, refundedAt?: string | null) {
  if (refundedAt || status === 'refunded') return '환불'
  if (status === 'pending') return '대기'
  if (status === 'failed') return '실패'
  return '완료'
}

export function accessSourceLabel(source: string | null | undefined) {
  if (source === 'test_checkout') return '테스트 결제'
  if (source === 'annual_credit') return '연간 무료 이용권'
  if (source === 'paid') return '실제 결제'
  return source || '—'
}
