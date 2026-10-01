'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { CalendarDays, Check, Sparkles } from 'lucide-react'
import { CosmicGuardian } from '@/components/cosmic-guardian'
import { MonthlyReportPreview } from '@/components/monthly-report-preview'
import { MyPageAuth } from '@/components/mypage-auth'
import { SubscriptionFocusEditor } from '@/components/subscription-focus-editor'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { fetchOwnProfile, saveOwnSubscriptionFocus } from '@/lib/own-saju-profile'
import {
  formatWon,
  SAJU_FULL_LISTED_AMOUNT,
  SUBSCRIPTION_ANNUAL_AMOUNT,
  SUBSCRIPTION_ANNUAL_FIRST_YEAR_VALUE,
  SUBSCRIPTION_ANNUAL_SAVINGS,
  SUBSCRIPTION_MONTHLY_AMOUNT,
  SUBSCRIPTION_MONTHLY_YEARLY_TOTAL,
  THEME_REPORT_LISTED_AMOUNT,
  THEME_SUBSCRIBER_AMOUNT,
  THEME_SUBSCRIBER_DISCOUNT_AMOUNT,
  NEWYEAR_LISTED_AMOUNT,
  type SubscriptionPlan,
} from '@/lib/product-catalog'
import {
  buildMonthlyFocusReport,
  parseInterestKeys,
  parseLifeSituation,
  type InterestKey,
  type LifeSituation,
  type LoveStatus,
} from '@/lib/subscription-focus'
import { activateSubscription, fetchOwnSubscription, isSubscriptionLive } from '@/lib/subscription'

export function SubscriptionPage() {
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured())
  const [plan, setPlan] = useState<SubscriptionPlan>('annual')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [alreadyActive, setAlreadyActive] = useState(false)
  const [done, setDone] = useState(false)
  const [interests, setInterests] = useState<InterestKey[]>(['love'])
  const [situation, setSituation] = useState<LifeSituation | null>('student')
  const [loveStatus, setLoveStatus] = useState<LoveStatus>('solo')

  const report = useMemo(
    () => buildMonthlyFocusReport({ interests, situation, loveStatus }),
    [interests, situation, loveStatus],
  )

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const nextPlan = params.get('plan')
    if (nextPlan === 'monthly' || nextPlan === 'annual') setPlan(nextPlan)
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    const supabase = createClient()
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setAuthReady(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!user) {
      setAlreadyActive(false)
      setInterests(['love'])
      setSituation('student')
      setLoveStatus('solo')
      return
    }
    void fetchOwnSubscription()
      .then((row) => setAlreadyActive(isSubscriptionLive(row)))
      .catch(() => setAlreadyActive(false))
    void fetchOwnProfile()
      .then((row) => {
        if (!row) return
        const saved = parseInterestKeys(row.subscription_interests)
        setInterests(saved)
        setSituation(parseLifeSituation(row.life_situation))
      })
      .catch(() => undefined)
  }, [user])

  const startCheckout = async (nextPlan: SubscriptionPlan = plan) => {
    setError('')
    setPlan(nextPlan)
    if (!user) {
      document.getElementById('subscription-auth')?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    if (alreadyActive) {
      setError('이미 이용 중인 구독이 있습니다. 마이페이지에서 상태를 확인해 주세요.')
      return
    }
    setBusy(true)
    try {
      await saveOwnSubscriptionFocus(interests, situation).catch(() => undefined)
      await activateSubscription(nextPlan)
      setDone(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : '구독을 시작하지 못했습니다.')
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <main className="cosmic-bg">
        <section className="cosmic-section mx-auto max-w-2xl px-5 py-16 text-center sm:px-6">
          <Sparkles className="mx-auto size-10 text-primary" />
          <h1 className="cosmic-title mt-4">구독이 계정에 연결되었습니다</h1>
          <p className="cosmic-prose mt-4 break-keep text-muted-foreground">
            {plan === 'annual'
              ? `${formatWon(THEME_REPORT_LISTED_AMOUNT)} 상당의 테마 심층 리포트 1회 무료 이용권은 지금부터 바로 쓸 수 있어요.`
              : `월간 구독이 시작되었습니다. 테마 심층 리포트 추가 구매 시 구독자 특별가 ${formatWon(THEME_SUBSCRIBER_AMOUNT)}이 자동으로 적용됩니다.`}
          </p>
          <p className="cosmic-prose mt-3 break-keep text-sm text-muted-foreground">
            고른 관심사는 저장해 두었어요. 마이페이지에서 관심사를 다시 고를 수 있습니다.
          </p>
          <p className="mt-6 break-keep text-xs text-muted-foreground/80">
            지금은 테스트 결제입니다. 카드 정기결제가 연결되면 같은 금액으로 이어집니다.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/mypage?tab=subscription" className="cosmic-btn">
              내 구독 보기
            </Link>
            <Link href="/theme/wealth" className="cosmic-btn-secondary">
              테마 운세 이용하기
            </Link>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="cosmic-bg">
      <section className="cosmic-section relative mx-auto max-w-3xl px-5 pt-6 pb-10 sm:px-6 sm:pt-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:gap-4">
          <div className="relative z-10 min-w-0 w-full flex-1">
            <p className="cosmic-eyebrow">UNCIEL SUBSCRIPTION</p>
            <h1 className="cosmic-title mt-3 max-w-xl break-keep text-3xl sm:text-4xl">
              매달 바뀌는 흐름을
              <br />
              내 사주에 맞춰 확인하세요.
            </h1>
            <p className="cosmic-prose mt-5 max-w-xl break-keep text-base text-muted-foreground sm:text-lg">
              모든 사람에게 같은 이야기를 보여주는 것이 아니라 지금 나에게 중요한 관심사를 중심으로 매달 달라지는 흐름을 확인할 수 있습니다.
            </p>
            <p className="cosmic-prose mt-3 max-w-xl break-keep text-muted-foreground">
              나이로 학생이나 직장인을 단정하지 않습니다. 관심사와 현재 상황은 직접 고릅니다.
            </p>
            <button
              type="button"
              onClick={() => document.getElementById('subscription-preview')?.scrollIntoView({ behavior: 'smooth' })}
              className="cosmic-btn mt-8"
            >
              샘플 리포트 미리보기
            </button>
          </div>
          <div className="relative z-0 mx-auto h-[20rem] w-full max-w-sm shrink-0 overflow-visible lg:mx-0 lg:h-auto lg:w-[min(50%,28rem)] lg:max-w-none lg:self-stretch">
            <CosmicGuardian
              id="mars"
              role="intro"
              fillHeight
              spriteClassName="origin-bottom scale-[1.72]"
              bubble="이번 달 나에게 중요한 흐름을 살펴볼까요?"
              bubbleSide="top"
              bubbleLayout="overlay"
              bubbleAlways
              greet
            />
          </div>
        </div>
      </section>

      <section id="subscription-value" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-10 sm:px-6">
        <h2 className="cosmic-title text-2xl">구독하면 매달 무엇을 받나요</h2>
        <p className="cosmic-prose mt-3 break-keep text-muted-foreground">
          구독의 핵심은 재물, 연애, 커리어 그리고 생활을 매번 같은 비중으로 나열하는 일이 아닙니다. 내가 고른 관심사를 앞에 두고 이번 달의 흐름과 타이밍을 살펴봅니다.
        </p>
        <ul className="mt-6 space-y-3">
          {[
            {
              title: '이번 달의 핵심 흐름',
              body: '이번 달을 지나며 놓치지 말아야 할 흐름과 변화의 결을 중심으로 살펴봅니다.',
            },
            {
              title: '나에게 중요한 분야',
              body: '내가 선택한 관심사를 중심으로 이번 달의 흐름이 실제 생활에서 어떻게 나타날 수 있는지 깊이 있게 살펴봅니다.',
            },
            {
              title: '이번 달의 타이밍',
              body: '중요한 일을 앞두고 있다면 언제 움직이고 언제 한 번 더 살펴보면 좋을지 흐름의 타이밍을 짚어 드립니다.',
            },
            {
              title: '이번 달 한 가지 조언',
              body: '이번 달의 흐름을 알고도 무엇을 해야 할지 막막하지 않도록 지금 가장 도움이 될 하나의 방향을 정리합니다.',
            },
          ].map((item) => (
            <li key={item.title} className="cosmic-card px-5 py-4">
              <p className="font-semibold text-foreground">{item.title}</p>
              <p className="cosmic-prose mt-2 break-keep text-sm text-muted-foreground">{item.body}</p>
            </li>
          ))}
        </ul>
        <div className="cosmic-card mt-4 flex gap-3 border-primary/30 p-5">
          <CalendarDays className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <p className="font-semibold text-foreground">중요한 일을 앞둔 날짜 가이드</p>
            <p className="cosmic-prose mt-2 break-keep text-sm text-muted-foreground">
              점수가 아니라 타이밍입니다. 이번 달 언제 움직이고 언제 한 번 더 머무르면 좋은지를 함께 읽어 드립니다.
            </p>
          </div>
        </div>
      </section>

      <section id="subscription-plans" className="relative mx-auto max-w-3xl scroll-mt-24 px-5 py-10 sm:px-6">
        <h2 className="cosmic-title text-2xl">구독 요금</h2>
        <p className="cosmic-prose mt-3 break-keep text-muted-foreground">
          한 달만 먼저 보고 싶다면 월간을 고르면 됩니다. 한 해를 함께 가려면 연간이 더 유리합니다.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <article
            className={`rounded-3xl border p-6 ${plan === 'monthly' ? 'border-primary bg-primary/10' : 'border-border bg-secondary/20'}`}
          >
            <p className="text-sm font-medium text-muted-foreground">월간 구독</p>
            <p className="mt-2 text-2xl font-bold text-foreground">{formatWon(SUBSCRIPTION_MONTHLY_AMOUNT)}</p>
            <p className="mt-2 break-keep text-sm text-muted-foreground">매달 부담 없이 시작할 수 있는 방식</p>
            <ul className="mt-5 space-y-2 text-sm text-foreground/85">
              <li className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                관심사 중심의 매달 맞춤 구성
              </li>
              <li className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                중요한 일을 앞둔 날짜 가이드
              </li>
              <li className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                테마 추가 구매 시 구독자 특별가 {formatWon(THEME_SUBSCRIBER_AMOUNT)}
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setPlan('monthly')}
              className="cosmic-btn-secondary mt-6 w-full"
            >
              월간 구독 선택
            </button>
          </article>

          <article
            className={`relative rounded-3xl border p-6 ${plan === 'annual' ? 'border-primary bg-primary/10' : 'border-primary/40 bg-secondary/20'}`}
          >
            <span className="absolute -top-3 left-5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
              1년 이용 예정이라면 추천
            </span>
            <p className="text-sm font-medium text-muted-foreground">연간 구독</p>
            <p className="mt-2 text-2xl font-bold text-gradient">{formatWon(SUBSCRIPTION_ANNUAL_AMOUNT)}</p>
            <p className="mt-2 break-keep text-sm text-muted-foreground">1년 동안 이용할 예정이라면 더 유리한 방식</p>
            <p className="mt-2 text-xs text-muted-foreground">
              월간으로 12개월 이용하면 {formatWon(SUBSCRIPTION_MONTHLY_YEARLY_TOTAL)}입니다
            </p>
            <div className="mt-5 space-y-3">
              <div className="rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3">
                <p className="text-xs text-muted-foreground">12개월 기준 구독료 절약</p>
                <p className="mt-1 text-lg font-bold text-primary">{formatWon(SUBSCRIPTION_ANNUAL_SAVINGS)}</p>
              </div>
              <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-3">
                <p className="text-xs text-muted-foreground">테마 심층 리포트</p>
                <p className="mt-1 break-keep text-base font-bold text-amber-200">
                  {formatWon(THEME_REPORT_LISTED_AMOUNT)} 상당 1회 무료
                </p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-secondary/25 px-4 py-3">
                <p className="text-xs text-muted-foreground">첫해 기준 상당 혜택</p>
                <p className="mt-1 text-lg font-bold text-foreground">
                  {formatWon(SUBSCRIPTION_ANNUAL_FIRST_YEAR_VALUE)}
                </p>
                <p className="mt-1 break-keep text-xs text-muted-foreground">
                  구독료 절약과 테마 1회 무료를 더한 가치입니다
                </p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-secondary/25 px-4 py-3">
                <p className="text-xs text-muted-foreground">추가 테마 구매</p>
                <p className="mt-1 font-semibold text-foreground">구독자 특별가 {formatWon(THEME_SUBSCRIBER_AMOUNT)}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  정상가 {formatWon(THEME_REPORT_LISTED_AMOUNT)}에서 {formatWon(THEME_SUBSCRIBER_DISCOUNT_AMOUNT)} 할인
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPlan('annual')}
              className="cosmic-btn mt-6 w-full"
            >
              연간 구독 선택
            </button>
          </article>
        </div>
      </section>

      <section id="subscription-preview" className="relative mx-auto max-w-3xl scroll-mt-24 px-5 py-10 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="cosmic-title text-2xl">구독 결과 미리보기</h2>
          <span className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground">
            샘플 미리보기
          </span>
        </div>
        <p className="cosmic-prose mt-3 break-keep text-muted-foreground">
          관심사를 바꾸면 이번 달에 앞에 두는 이야기와 결이 달라집니다. 특정 생년월일로 계산한 개인 결과가 아닙니다.
        </p>
        {!user && (
          <p className="cosmic-prose mt-2 break-keep text-sm text-muted-foreground">
            처음 화면은 학생이고 지금 솔로인 사람이 이번 달 인연을 궁금해하는 예시입니다.
          </p>
        )}

        <div className="cosmic-card mt-6 p-5 sm:p-6">
          <SubscriptionFocusEditor
            interests={interests}
            situation={situation}
            onInterestsChange={setInterests}
            onSituationChange={setSituation}
            loveStatus={loveStatus}
            onLoveStatusChange={setLoveStatus}
          />
          <p className="mt-5 break-keep text-xs text-muted-foreground">
            선택한 조건을 기준으로 미리보기를 보여드립니다.
          </p>
        </div>

        <div className="mt-12 overflow-visible sm:mt-16">
          <MonthlyReportPreview
            report={report}
            guide={
              <CosmicGuardian
                id="mercury"
                role="daily"
                size="preview"
                mobileSize="preview"
                bubble="앞부분만 공개됩니다"
                bubbleSide="top"
                bubbleLayout="stack"
                bubbleAlways
                greet
              />
            }
          />
        </div>
      </section>

      {!user && authReady && (
        <section id="subscription-auth" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-6 sm:px-6">
          <h2 className="cosmic-title mb-4 text-xl">구독 전 로그인</h2>
          <MyPageAuth
            startOnLogin
            nextPath={`/subscription?plan=${plan}`}
            intro="로그인하면 구독 혜택이 바로 이어집니다."
          />
        </section>
      )}

      <section id="subscription-start" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-10 sm:px-6">
        <div className="cosmic-card relative overflow-visible p-5 sm:p-7">
          <h2 className="cosmic-title text-2xl">연간으로 이용하면 더 크게 아껴요</h2>
          <p className="mt-4 text-3xl font-bold text-gradient">{formatWon(SUBSCRIPTION_ANNUAL_AMOUNT)}</p>
          <ul className="mt-5 max-w-md space-y-2 text-sm text-foreground/90">
            <li className="break-keep">12개월 기준 구독료 {formatWon(SUBSCRIPTION_ANNUAL_SAVINGS)} 절약</li>
            <li className="break-keep">{formatWon(THEME_REPORT_LISTED_AMOUNT)} 상당 테마 심층 리포트 1회 무료</li>
            <li className="break-keep">첫해 기준 {formatWon(SUBSCRIPTION_ANNUAL_FIRST_YEAR_VALUE)} 상당 혜택</li>
          </ul>
          <div className="relative z-10 mt-8 max-w-xs">
              <button
                type="button"
                onClick={() => void startCheckout('annual')}
                disabled={busy}
                className="cosmic-btn min-h-12 w-full px-8"
              >
                {user ? '연간 구독 시작하기' : '로그인하고 연간 구독 시작하기'}
              </button>
              <button
                type="button"
                onClick={() => void startCheckout('monthly')}
                disabled={busy}
                className="mt-3 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                월간 구독으로 시작하기
              </button>
            </div>
            <div className="pointer-events-none absolute -bottom-2 -right-4 z-0 w-[16.5rem] sm:-bottom-4 sm:-right-8 sm:w-[24rem]">
              <CosmicGuardian
                id="venus"
                role="love-subscription"
                size="preview"
                mobileSize="preview"
                bubble="1년 동안 함께 살펴볼까요?"
                bubbleSide="bottom"
                bubbleLayout="stack"
                bubbleAlways
                greet
                spriteClassName="origin-bottom scale-[1.65] sm:scale-[1.9]"
              />
            </div>
          {error && <p className="relative z-10 mt-3 text-sm text-rose-400">{error}</p>}
          <p className="relative z-10 mt-4 break-keep text-xs text-muted-foreground/80">
            지금은 테스트 결제입니다.
          </p>
        </div>
      </section>
      <section className="relative mx-auto max-w-3xl px-5 py-12 sm:px-6">
        <h2 className="cosmic-title text-2xl">운시엘 상품 구조</h2>
        <p className="cosmic-prose mt-3 break-keep text-muted-foreground">
          깊이가 다른 다섯 가지입니다. 오늘을 가볍게 보는지 이번 달을 보는지 한 주제를 깊게 보는지 한 해를 보는지 전체를 보는지로 고르시면 됩니다.
        </p>
        <div className="mt-6 space-y-3">
          {[
            {
              label: '무료 운세',
              desc: '오늘의 흐름을 가볍게 확인',
              href: '/daily-fortune',
              price: '무료',
              depth: 1,
            },
            {
              label: '구독',
              desc: '이번 달 전체 흐름과 내가 선택한 관심 분야를 더 깊게 확인',
              href: '/subscription',
              price: `${formatWon(SUBSCRIPTION_MONTHLY_AMOUNT)} / 연간 ${formatWon(SUBSCRIPTION_ANNUAL_AMOUNT)}`,
              depth: 2,
            },
            {
              label: '테마 심층 리포트',
              desc: '하나의 주제를 집중적으로 깊게 분석',
              href: '/theme/wealth',
              price: formatWon(THEME_REPORT_LISTED_AMOUNT),
              depth: 3,
            },
            {
              label: '2027 신년사주',
              desc: '1년 전체 흐름과 월별 흐름을 깊게 분석',
              href: '/newyear-2027',
              price: formatWon(NEWYEAR_LISTED_AMOUNT),
              depth: 4,
            },
            {
              label: '정밀 사주',
              desc: '나의 사주 구조 전체를 종합적으로 분석',
              href: '/checkout',
              price: formatWon(SAJU_FULL_LISTED_AMOUNT),
              depth: 5,
            },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex flex-col gap-2 rounded-2xl border border-border bg-secondary/20 px-5 py-4 transition-colors hover:border-primary/40 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-foreground">{item.label}</p>
                  <span className="flex gap-0.5" aria-hidden>
                    {Array.from({ length: 5 }, (_, i) => (
                      <span
                        key={i}
                        className={`size-1.5 rounded-full ${i < item.depth ? 'bg-primary/80' : 'bg-border'}`}
                      />
                    ))}
                  </span>
                </div>
                <p className="mt-1 break-keep text-sm text-muted-foreground">{item.desc}</p>
              </div>
              <p className="shrink-0 text-sm font-bold text-primary">{item.price}</p>
            </Link>
          ))}
        </div>
        <p className="mt-4 break-keep text-xs text-muted-foreground">
          구독 중이면 테마 심층 리포트는 구독자 특별가 {formatWon(THEME_SUBSCRIBER_AMOUNT)}로 이용할 수 있습니다.
        </p>
      </section>
    </main>
  )
}
