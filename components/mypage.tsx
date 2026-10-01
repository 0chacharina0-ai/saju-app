'use client'

import { useEffect, useState } from 'react'
import { User as User2, FileText, Receipt, Calendar, ChevronRight, BookOpen, Sparkles } from 'lucide-react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { MyPageAuth } from '@/components/mypage-auth'
import { SavedSajuEditor } from '@/components/saved-saju-editor'
import { EmailVerificationStatus } from '@/components/email-verification-status'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { fetchOwnProfile, fetchOwnSajuProfile, saveOwnSubscriptionFocus } from '@/lib/own-saju-profile'
import type { AuthProvider, ProfileRow, UserOrderRow, UserSavedReportListItem, UserSubscriptionRow } from '@/lib/database.types'
import type { SavedSajuInput } from '@/lib/user-saju-profile'
import { claimPendingReportsForCurrentUser, fetchOwnSavedReports } from '@/lib/saved-saju-report'
import { fetchOwnOrders, fetchOwnSubscription, isSubscriptionLive } from '@/lib/subscription'
import { formatWon, THEME_SUBSCRIBER_AMOUNT } from '@/lib/product-catalog'
import { SubscriptionFocusEditor } from '@/components/subscription-focus-editor'
import {
  parseInterestKeys,
  parseLifeSituation,
  type InterestKey,
  type LifeSituation,
} from '@/lib/subscription-focus'

function formatDateDot(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10).replace(/-/g, '.')
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}.${m}.${day}`
}

function planLabel(plan: string) {
  return plan === 'annual' ? '운시엘 연간 구독' : '운시엘 월간 구독'
}

function providerLabel(provider: AuthProvider | string) {
  return provider === 'kakao' ? '카카오' : '이메일'
}

export function MyPage() {
  const [tab, setTab] = useState<'profile' | 'reports' | 'payments' | 'subscription'>('profile')
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured())
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<ProfileRow | null>(null)
  const [savedSaju, setSavedSaju] = useState<SavedSajuInput | null>(null)
  const [reports, setReports] = useState<UserSavedReportListItem[]>([])
  const [subscription, setSubscription] = useState<UserSubscriptionRow | null>(null)
  const [orders, setOrders] = useState<UserOrderRow[]>([])
  const [saveHint, setSaveHint] = useState(false)
  const [loginHint, setLoginHint] = useState(false)
  const [focusInterests, setFocusInterests] = useState<InterestKey[]>([])
  const [lifeSituation, setLifeSituation] = useState<LifeSituation | null>(null)
  const [focusSaving, setFocusSaving] = useState(false)
  const [focusNote, setFocusNote] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('tab') === 'reports' || params.get('intent') === 'save-report') {
      setTab('reports')
    }
    if (params.get('tab') === 'subscription') {
      setTab('subscription')
    }
    if (params.get('tab') === 'payments') {
      setTab('payments')
    }
    setSaveHint(params.get('intent') === 'save-report')
    setLoginHint(params.get('intent') === 'login')
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured()) return

    let cancelled = false
    let resolved = false
    const supabase = createClient()

    const loadAccountData = async () => {
      try {
        await claimPendingReportsForCurrentUser().catch(() => undefined)
        const [profileRow, saju, savedReports, subRow, orderRows] = await Promise.all([
          fetchOwnProfile().catch(() => null),
          fetchOwnSajuProfile().catch(() => null),
          fetchOwnSavedReports().catch(() => [] as UserSavedReportListItem[]),
          fetchOwnSubscription().catch(() => null),
          fetchOwnOrders().catch(() => [] as UserOrderRow[]),
        ])
        if (cancelled) return
        setProfile(profileRow)
        setSavedSaju(saju)
        setReports(savedReports)
        setSubscription(subRow)
        setOrders(orderRows)
        if (profileRow) {
          setFocusInterests(parseInterestKeys(profileRow.subscription_interests))
          setLifeSituation(parseLifeSituation(profileRow.life_situation))
        }
      } catch {
        if (!cancelled) {
          setProfile(null)
          setSavedSaju(null)
          setReports([])
          setSubscription(null)
          setOrders([])
        }
      }
    }

    const applyUser = (nextUser: User | null) => {
      if (cancelled) return
      resolved = true
      setUser(nextUser)
      setAuthReady(true)
      if (!nextUser) {
        setProfile(null)
        setSavedSaju(null)
        setReports([])
        setSubscription(null)
        setOrders([])
        setFocusInterests([])
        setLifeSituation(null)
        return
      }
      void loadAccountData()
    }

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      applyUser(session?.user ?? null)
    })

    const timeoutId = window.setTimeout(() => {
      if (!cancelled && !resolved) applyUser(null)
    }, 8000)

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
      authSub.subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch {
      setUser(null)
      setProfile(null)
      setSavedSaju(null)
      setReports([])
      setSubscription(null)
      setOrders([])
      setAuthReady(true)
    }
  }

  const displayName =
    profile?.display_name ||
    (user?.user_metadata?.display_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email ||
    '회원'

  return (
    <main className="relative min-h-screen">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-20 opacity-40 [background:radial-gradient(ellipse_at_top_left,var(--primary)_0%,transparent_45%),radial-gradient(ellipse_at_bottom_right,var(--accent)_0%,transparent_50%)]" />

      <section className="mx-auto max-w-4xl scroll-mt-20 px-6 py-20 pt-4">
        <div className="mb-8 text-center">
          <User2 className="mx-auto size-10 text-primary" />
          <p className="mt-2 font-display text-xs font-semibold tracking-[0.35em] text-primary uppercase">My Page</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">마이페이지</h2>
        </div>

        {!authReady && (
          <p className="text-center text-sm text-muted-foreground">로그인 상태를 확인하고 있습니다.</p>
        )}

        {authReady && !user && <MyPageAuth saveHint={saveHint} startOnLogin={loginHint} />}

        {authReady && user && (
          <>
            <div className="mb-6 rounded-2xl border border-border bg-secondary/20 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-base font-bold text-foreground">{displayName}</p>
                  {user.email && <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">
                    로그인 방식: {providerLabel(profile?.provider ?? 'email')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="rounded-full border border-border bg-secondary/40 px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                >
                  로그아웃
                </button>
              </div>
            </div>

            <EmailVerificationStatus user={user} />

            <div className="mb-6 flex flex-wrap gap-2">
              {([
                ['profile', '내 프로필 / 사주 정보', User2],
                ['subscription', '내 구독', Sparkles],
                ['reports', '나의 사주 리포트', FileText],
                ['payments', '결제 내역', Receipt],
              ] as const).map(([key, label, Icon]) => (
                <button key={key} type="button" onClick={() => setTab(key)} aria-pressed={tab === key}
                  className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${tab === key ? 'border-primary bg-primary/15 text-primary' : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'}`}>
                  <Icon className="size-4" /> {label}
                </button>
              ))}
            </div>

            {tab === 'profile' && (
              <>
                {isSubscriptionLive(subscription) && subscription && (
                  <div className="mb-4 rounded-2xl border border-primary/30 bg-primary/8 p-4">
                    <p className="text-xs font-semibold tracking-wider text-primary uppercase">내 구독</p>
                    <p className="mt-1 text-sm font-bold text-foreground">{planLabel(subscription.plan)} · 활성</p>
                    <p className="mt-1 text-xs text-muted-foreground">다음 결제일 {formatDateDot(subscription.current_period_end)}</p>
                    {subscription.plan === 'annual' && (
                      <p className="mt-1 text-xs text-foreground/85">테마 운세 무료 이용권 {subscription.theme_credit_remaining}회 남음</p>
                    )}
                    <button type="button" onClick={() => setTab('subscription')} className="mt-3 text-sm font-semibold text-primary">
                      구독 상세 보기
                    </button>
                  </div>
                )}
                <SavedSajuEditor
                  initial={savedSaju}
                  onSaved={setSavedSaju}
                />
              </>
            )}

            {tab === 'reports' && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">계정에 저장한 정통사주 리포트입니다. PDF 파일과는 별개로 여기서 다시 열 수 있어요.</p>
                {reports.length === 0 ? (
                  <p className="rounded-2xl border border-border bg-secondary/20 p-6 text-center text-sm text-muted-foreground">
                    아직 저장된 리포트가 없습니다. 결제한 결과를 연 뒤 마이페이지에 리포트 저장을 눌러 주세요.
                  </p>
                ) : (
                  reports.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-border bg-secondary/20 p-5 transition-colors hover:border-primary/30">
                      <div className="flex items-start gap-4">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
                          <BookOpen className="size-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="mb-1 flex items-center gap-2">
                            <span className="shrink-0 rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-400">정통사주</span>
                            <span className="text-xs text-muted-foreground">{formatDateDot(r.created_at)}</span>
                          </div>
                          <h3 className="break-keep text-sm font-bold text-foreground">{r.title}</h3>
                          <p className="mt-1 text-xs text-muted-foreground">{formatWon(r.listed_amount)} 상품 기준</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Link href={`/mypage/report/${r.id}`} className="flex items-center gap-1.5 rounded-full border border-primary/50 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20">
                              <ChevronRight className="size-3.5" /> 다시 보기
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'subscription' && (
              <div className="space-y-4">
                {isSubscriptionLive(subscription) && subscription ? (
                  <div className="rounded-2xl border border-primary/30 bg-primary/8 p-5">
                    <p className="text-xs font-semibold tracking-wider text-primary uppercase">내 구독</p>
                    <h3 className="mt-2 text-lg font-bold text-foreground">{planLabel(subscription.plan)}</h3>
                    <p className="mt-2 text-sm font-medium text-emerald-400">활성</p>
                    <p className="mt-3 text-sm text-muted-foreground">
                      이용 만료일: {formatDateDot(subscription.current_period_end)}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      다음 결제일: {formatDateDot(subscription.current_period_end)}
                    </p>
                    <p className="mt-3 break-keep text-xs text-muted-foreground">
                      카드 정기결제는 아직 연동 전입니다. 지금은 테스트 결제로 이 날짜까지 이용 권한이 계정에 남아 있습니다.
                    </p>
                    {subscription.plan === 'annual' && (
                      <p className="mt-4 rounded-xl border border-border bg-secondary/30 px-4 py-3 text-sm text-foreground">
                        테마 운세 무료 이용권 {subscription.theme_credit_remaining}회 남음
                      </p>
                    )}
                    <p className="mt-4 text-sm text-foreground/85">
                      테마 운세는 구독자 특별가 {formatWon(THEME_SUBSCRIBER_AMOUNT)}가 자동으로 적용됩니다. 쿠폰을 따로 받을 필요는 없습니다.
                    </p>
                    <Link href="/theme/wealth" className="cosmic-btn mt-5 inline-flex">
                      테마 운세 이용하기
                    </Link>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-border bg-secondary/20 p-6">
                    <p className="text-sm text-muted-foreground">이용 중인 구독이 없습니다.</p>
                    <Link href="/subscription" className="cosmic-btn mt-4 inline-flex">
                      구독 알아보기
                    </Link>
                  </div>
                )}
                <div className="rounded-2xl border border-border bg-secondary/20 p-5">
                  <h3 className="text-base font-bold text-foreground">월간 리포트 관심사</h3>
                  <p className="mt-2 break-keep text-sm text-muted-foreground">
                    나이로 직업을 추측하지 않습니다. 관심사와 현재 상황은 직접 고릅니다. 월간 개인 맞춤 리포트 본문은 준비 중이며 고른 값은 계정에 먼저 저장됩니다.
                  </p>
                  <div className="mt-4">
                    <SubscriptionFocusEditor
                      interests={focusInterests}
                      situation={lifeSituation}
                      onInterestsChange={setFocusInterests}
                      onSituationChange={setLifeSituation}
                      onSave={() => {
                        setFocusNote('')
                        setFocusSaving(true)
                        void saveOwnSubscriptionFocus(focusInterests, lifeSituation)
                          .then(() => {
                            setProfile((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    subscription_interests: focusInterests,
                                    life_situation: lifeSituation,
                                  }
                                : prev,
                            )
                            setFocusNote('저장했습니다.')
                          })
                          .catch((e) => {
                            setFocusNote(e instanceof Error ? e.message : '저장하지 못했습니다.')
                          })
                          .finally(() => setFocusSaving(false))
                      }}
                      saving={focusSaving}
                      saveLabel="관심사 저장하기"
                    />
                  </div>
                  {focusNote && <p className="mt-3 text-sm text-foreground/85">{focusNote}</p>}
                </div>
              </div>
            )}

            {tab === 'payments' && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  금액은 상품 표시가이며 결제사 검증 금액이 아닙니다. 구독과 테마 이용권은 테스트 결제 기록입니다.
                </p>
                {orders.length === 0 && reports.length === 0 ? (
                  <p className="rounded-2xl border border-border bg-secondary/20 p-6 text-center text-sm text-muted-foreground">
                    연결된 결제 흐름 기록이 아직 없습니다.
                  </p>
                ) : (
                  <>
                    {orders.map((p) => (
                      <div key={p.id} className="flex items-center gap-4 rounded-2xl border border-border bg-secondary/20 p-5">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
                          <Receipt className="size-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="break-keep text-sm font-bold text-foreground">{p.title}</p>
                          <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{p.id.slice(0, 8)}</span>
                            <span className="flex items-center gap-1"><Calendar className="size-3" /> {formatDateDot(p.created_at)}</span>
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-bold text-primary">{formatWon(p.amount)}</p>
                      </div>
                    ))}
                    {orders.length === 0 && reports.map((p) => (
                      <div key={p.id} className="flex items-center gap-4 rounded-2xl border border-border bg-secondary/20 p-5">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
                          <Receipt className="size-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="break-keep text-sm font-bold text-foreground">{p.title}</p>
                          <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{p.id.slice(0, 8)}</span>
                            <span className="flex items-center gap-1"><Calendar className="size-3" /> {formatDateDot(p.created_at)}</span>
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-bold text-primary">{formatWon(p.listed_amount)}</p>
                      </div>
                    ))}
                  </>
                )}
                <div className="mt-6 flex justify-center gap-4 text-sm text-muted-foreground">
                  <Link href="/terms" className="transition-colors hover:text-foreground">이용약관</Link>
                  <span className="text-border">|</span>
                  <Link href="/privacy" className="transition-colors hover:text-foreground">개인정보처리방침</Link>
                  <span className="text-border">|</span>
                  <Link href="/refund" className="transition-colors hover:text-foreground">환불규정</Link>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  )
}
