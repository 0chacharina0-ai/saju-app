'use client'

import { useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { getAuthCallbackUrl } from '@/lib/supabase/redirect'

export function EmailVerificationStatus({ user }: { user: User }) {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!user.email) return null

  const verified = Boolean(user.email_confirmed_at)

  const handleResend = async () => {
    setMessage('')
    setError('')
    setBusy(true)
    try {
      const supabase = createClient()
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: user.email!,
        options: { emailRedirectTo: getAuthCallbackUrl() },
      })
      if (resendError) throw resendError
      setMessage('인증 메일을 다시 보냈습니다. 메일함의 링크를 눌러 주세요.')
    } catch (e) {
      setError(e instanceof Error ? e.message : '인증 메일을 보내지 못했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mb-6 rounded-2xl border border-border bg-secondary/20 p-5">
      {verified ? (
        <p className="text-sm text-emerald-400">이메일 인증 완료</p>
      ) : (
        <>
          <p className="text-sm text-foreground">이메일 인증이 필요합니다</p>
          <p className="mt-1 text-sm text-muted-foreground">
            인증하지 않아도 마이페이지와 사주 저장은 이용할 수 있습니다. 메일함의 인증 링크를 누르면 인증이 완료됩니다.
          </p>
          <button
            type="button"
            onClick={() => void handleResend()}
            disabled={busy}
            className="mt-3 rounded-full border border-primary/50 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20 disabled:opacity-50"
          >
            인증 메일 다시 받기
          </button>
        </>
      )}
      {message && <p className="mt-2 text-sm text-emerald-400">{message}</p>}
      {error && <p className="mt-2 text-sm text-rose-400">{error}</p>}
    </div>
  )
}
