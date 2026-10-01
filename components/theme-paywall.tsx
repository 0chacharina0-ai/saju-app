'use client'

import { useEffect, useState } from 'react'
import { Rocket, RotateCcw, Timer } from 'lucide-react'
import type { ThemeQuote } from '@/lib/database.types'
import { formatWon, THEME_REPORT_LISTED_AMOUNT, THEME_SUBSCRIBER_DISCOUNT_AMOUNT } from '@/lib/product-catalog'
import { quoteThemeReport, unlockThemeReportForAccount } from '@/lib/subscription'

function ThemeCountdownTimer() {
  const [seconds, setSeconds] = useState(599)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 599))
    }, 1000)
    return () => window.clearInterval(interval)
  }, [])
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return (
    <div className="flex items-center gap-1.5 text-sm font-bold text-yellow-400">
      <Timer className="size-4" />
      <span className="tabular-nums text-yellow-300">
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </span>
    </div>
  )
}

export function ThemePaywall({
  headline,
  title,
  description,
  onPay,
  showReset,
  onReset,
}: {
  headline: string
  title?: string
  description?: string
  onPay: () => void
  showReset?: boolean
  onReset?: () => void
}) {
  const [quote, setQuote] = useState<ThemeQuote | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    void quoteThemeReport()
      .then((next) => {
        if (!cancelled) setQuote(next)
      })
      .catch(() => {
        if (!cancelled) {
          setQuote({
            logged_in: false,
            amount: THEME_REPORT_LISTED_AMOUNT,
            original_amount: THEME_REPORT_LISTED_AMOUNT,
            use_credit: false,
            subscriber_discount: false,
            theme_credit_remaining: 0,
          })
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const amount = quote?.amount ?? THEME_REPORT_LISTED_AMOUNT
  const original = quote?.original_amount ?? THEME_REPORT_LISTED_AMOUNT

  const handlePay = async () => {
    setError('')
    setBusy(true)
    try {
      await unlockThemeReportForAccount()
      onPay()
    } catch (e) {
      setError(e instanceof Error ? e.message : '결제를 완료하지 못했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cosmic-paywall no-print">
      {title && (
        <h3 className="cosmic-title mb-3 break-keep text-xl sm:text-2xl">{title}</h3>
      )}
      {description && (
        <div className="cosmic-prose mx-auto mb-6 text-left sm:text-center">
          <p className="break-keep text-muted-foreground">{description}</p>
        </div>
      )}

      {quote?.use_credit ? (
        <>
          <p className="mb-1 text-sm text-muted-foreground/70 line-through">{formatWon(original)}</p>
          <p className="mb-1 text-3xl font-bold text-gradient">무료 이용권</p>
          <p className="mb-4 text-sm font-medium text-primary">연간 구독 테마 운세 1회를 바로 사용합니다.</p>
        </>
      ) : quote?.subscriber_discount ? (
        <>
          <div className="mb-2 flex items-center justify-center gap-3">
            <span className="text-lg text-muted-foreground/50 line-through">{formatWon(original)}</span>
            <span className="rounded-full border border-primary/30 bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary">
              구독자 특별가
            </span>
          </div>
          <p className="mb-1 text-3xl font-bold text-gradient">{formatWon(amount)}</p>
          <p className="mb-4 text-xs font-medium text-primary">
            테마 리포트 추가 구매 시 {formatWon(THEME_SUBSCRIBER_DISCOUNT_AMOUNT)} 할인. 활성 구독 계정에 자동으로 적용됩니다.
          </p>
        </>
      ) : (
        <>
          <p className="mb-1 text-3xl font-bold text-gradient">{formatWon(THEME_REPORT_LISTED_AMOUNT)}</p>
          <p className="mb-4 text-xs font-medium text-primary">테마 운세 심층 리포트 일반가입니다.</p>
        </>
      )}

      <p className="mb-1 text-xs text-muted-foreground">{headline} 심층 리포트 · 전체 풀이 열람</p>
      <p className="mb-4 text-xs text-muted-foreground">상세 풀이 + 실천 솔루션 + 연도별 흐름 포함</p>
      <div className="mb-4 flex items-center justify-center">
        <ThemeCountdownTimer />
      </div>
      <button type="button" onClick={() => void handlePay()} disabled={busy} className="cosmic-btn w-full sm:w-auto">
        <Rocket className="size-5" />
        {quote?.use_credit
          ? '무료 이용권으로 전체 리포트 열기'
          : `${formatWon(amount)}으로 전체 리포트 보기`}
      </button>
      {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground/70">
        <span>테스트 결제</span>
        <span>즉시 열람</span>
        <span>환불 가능</span>
      </div>
      {showReset && onReset && (
        <button type="button" onClick={onReset} className="cosmic-btn-secondary mt-5 w-full">
          <RotateCcw className="size-4" /> 다시 분석하기
        </button>
      )}
    </div>
  )
}
