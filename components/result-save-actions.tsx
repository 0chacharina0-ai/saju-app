'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Sparkles, Heart, Users, BookmarkPlus, CheckCircle2, Download, RotateCcw, Share2, UserPlus, LogIn, X } from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import type { AdditionalAnswers } from '@/components/additional-questions'
import type { SajuFormValues } from '@/components/saju-form'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import type { SajuResult } from '@/lib/saju'
import {
  pendingReportFromLive,
  persistSajuReportToAccount,
  writePendingSajuReport,
} from '@/lib/saved-saju-report'

const SAVE_FAIL_MESSAGE = '리포트를 저장하는 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.'

export function ResultSaveActions({
  values,
  result,
  additional,
  onDownload,
  onShare,
  onReset,
}: {
  values: SajuFormValues
  result: SajuResult
  additional: AdditionalAnswers
  onDownload: () => void
  onShare: () => void
  onReset: () => void
}) {
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured())
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [authOpen, setAuthOpen] = useState(false)

  useEffect(() => {
    writePendingSajuReport(pendingReportFromLive(values, result, additional))

    if (!isSupabaseConfigured()) {
      setAuthReady(true)
      return
    }

    const supabase = createClient()
    const load = (next: User | null) => {
      setUser(next)
      setAuthReady(true)
    }
    void supabase.auth.getUser().then(({ data }) => load(data.user))
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        load(null)
        return
      }
      void supabase.auth.getUser().then(({ data }) => load(data.user))
    })
    return () => {
      subscription.subscription.unsubscribe()
    }
  }, [values, result, additional])

  const handleSave = async () => {
    setError('')
    const report = pendingReportFromLive(values, result, additional)
    writePendingSajuReport(report)

    if (!user) {
      setAuthOpen(true)
      return
    }

    setBusy(true)
    try {
      const id = await persistSajuReportToAccount(report)
      if (!id) {
        console.error('[unciel] save_saju_report returned empty id')
        setError(SAVE_FAIL_MESSAGE)
        return
      }
      setSaved(true)
    } catch (saveError) {
      console.error('[unciel] report save failed', saveError)
      setError(SAVE_FAIL_MESSAGE)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="no-print mt-8 space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={onDownload}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-foreground bg-primary px-6 py-4 text-base font-bold text-primary-foreground shadow-[6px_6px_0_0_var(--accent)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[9px_9px_0_0_var(--accent)] active:translate-x-1 active:translate-y-1 active:shadow-[2px_2px_0_0_var(--accent)]">
          <Download className="size-5" /> PDF 다운로드
        </button>
        <button type="button" onClick={onShare}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-green-500 bg-green-500/10 px-6 py-4 text-base font-bold text-green-500 transition-all hover:bg-green-500/20">
          <Share2 className="size-5" /> 카카오톡 결과 공유하기
        </button>
      </div>
      <p className="text-center text-xs text-muted-foreground">
        PDF 다운로드는 이 기기에 파일로 보관하는 기능입니다.
      </p>

      {authReady && (
        <div className="rounded-2xl border border-primary/40 bg-primary/10 px-5 py-5 text-center">
          {saved ? (
            <>
              <p className="flex items-center justify-center gap-2 text-base font-semibold text-emerald-400">
                <CheckCircle2 className="size-5" /> 리포트가 마이페이지에 저장되었습니다.
              </p>
              <Link href="/mypage?tab=reports" className="cosmic-btn mt-4 inline-flex">
                마이페이지에서 보기
              </Link>
            </>
          ) : (
            <>
              <p className="break-keep text-sm text-muted-foreground">
                {user
                  ? '운시엘 계정에 저장하면 다른 기기에서도 이 리포트를 다시 볼 수 있어요.'
                  : '회원가입하면 지금 확인한 리포트를 마이페이지에서 다시 볼 수 있습니다. 다시 결제할 필요는 없습니다.'}
              </p>
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={busy}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/50 bg-primary/15 px-6 py-3.5 text-base font-semibold text-foreground transition-colors hover:bg-primary/25 disabled:opacity-50 sm:w-auto"
              >
                <BookmarkPlus className="size-5 text-primary" />
                {busy ? '저장하는 중...' : '마이페이지에 리포트 저장하기'}
              </button>
            </>
          )}
        </div>
      )}

      {error && <p className="text-center text-sm text-rose-400">{error}</p>}

      {authOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="save-auth-title">
          <div className="w-full max-w-md rounded-3xl border border-primary/40 bg-[#16161f] px-5 py-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <h4 id="save-auth-title" className="break-keep font-serif text-lg font-bold text-foreground">
                리포트를 저장하려면 회원가입 또는 로그인이 필요합니다.
              </h4>
              <button type="button" onClick={() => setAuthOpen(false)} className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary/40" aria-label="닫기">
                <X className="size-5" />
              </button>
            </div>
            <p className="cosmic-prose break-keep text-sm leading-relaxed text-muted-foreground">
              회원가입하면 지금 확인한 리포트를 마이페이지에서 다시 볼 수 있습니다. 이미 받은 결과를 다시 결제할 필요는 없습니다.
            </p>
            <div className="mt-5 grid gap-2">
              <Link
                href="/mypage?intent=save-report"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-primary/50 bg-primary/20 px-5 py-3 text-base font-semibold text-foreground"
              >
                <UserPlus className="size-5 text-primary" />
                회원가입하기
              </Link>
              <Link
                href="/mypage?intent=login&tab=reports"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-secondary/30 px-5 py-3 text-base font-semibold text-foreground"
              >
                <LogIn className="size-5" />
                로그인하기
              </Link>
              <button
                type="button"
                onClick={() => setAuthOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm text-muted-foreground hover:text-foreground"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      <button type="button" onClick={onReset}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border bg-secondary/30 px-6 py-3 text-base font-semibold text-foreground transition-all hover:border-primary hover:text-primary">
        <RotateCcw className="size-4" /> 새로운 분석 시작
      </button>

      <div>
        <p className="mb-3 text-center text-xs font-medium tracking-wide text-muted-foreground/80">
          다른 주제로 이어서 보기
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <a href="/theme/wealth" className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border/70 bg-background/30 px-4 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:border-primary hover:text-primary break-keep">
            <Sparkles className="size-4" /> 재물운 리포트
          </a>
          <a href="/theme/love" className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border/70 bg-background/30 px-4 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:border-primary hover:text-primary break-keep">
            <Heart className="size-4" /> 연애·결혼운 리포트
          </a>
          <a href="/compatibility" className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border/70 bg-background/30 px-4 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:border-primary hover:text-primary break-keep">
            <Users className="size-4" /> 궁합 분석하기
          </a>
        </div>
      </div>
    </div>
  )
}
