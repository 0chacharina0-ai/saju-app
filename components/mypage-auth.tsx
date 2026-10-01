'use client'

import { useState, type FormEvent } from 'react'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { getAuthCallbackUrl } from '@/lib/supabase/redirect'

type EmailMode = 'login' | 'signup' | 'reset'

export function MyPageAuth({
  saveHint = false,
  startOnLogin = false,
  nextPath,
  intro,
}: {
  saveHint?: boolean
  startOnLogin?: boolean
  nextPath?: string
  intro?: string
}) {
  const [emailMode, setEmailMode] = useState<EmailMode | null>(startOnLogin ? 'login' : saveHint ? 'signup' : null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const configured = isSupabaseConfigured()

  const run = async (fn: () => Promise<void>) => {
    setError('')
    setMessage('')
    if (!configured) {
      setError('Supabase 환경 변수가 아직 설정되지 않았습니다.')
      return
    }
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : '요청을 처리하지 못했습니다.')
    } finally {
      setBusy(false)
    }
  }

  const handleKakao = () =>
    run(async () => {
      const supabase = createClient()
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'kakao',
        options: { redirectTo: getAuthCallbackUrl(nextPath) },
      })
      if (oauthError) throw oauthError
    })

  const handleEmailSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!emailMode) return
    run(async () => {
      const supabase = createClient()
      if (emailMode === 'reset') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/auth/update-password`,
        })
        if (resetError) throw resetError
        setMessage('비밀번호 재설정 메일을 보냈습니다. 메일함에서 링크를 확인해 주세요.')
        return
      }
      if (emailMode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() || undefined },
            emailRedirectTo: getAuthCallbackUrl(nextPath),
          },
        })
        if (signUpError) throw signUpError
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          throw new Error('이미 가입된 이메일입니다. 로그인해 주세요.')
        }
        if (!data.session) {
          const { error: signInError } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          })
          if (signInError) throw signInError
        }
        return
      }
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (signInError) throw signInError
    })
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="rounded-2xl border border-border bg-secondary/20 p-6 text-center">
        <p className="cosmic-prose text-sm text-muted-foreground">
          {intro
            ? intro
            : saveHint
            ? '회원가입하면 지금 받은 리포트를 마이페이지에 안전하게 저장할 수 있어요. 다시 결제할 필요는 없어요.'
            : startOnLogin
              ? '로그인하면 이 기기에서 열어 둔 리포트가 계정에 연결됩니다. 다시 결제할 필요는 없습니다.'
              : '로그인하지 않아도 만세력과 무료 운세는 그대로 이용할 수 있습니다. 로그인하면 내 사주 정보를 계정에 저장하고 다음에 다시 불러올 수 있습니다.'}
        </p>
      </div>

      {!configured && (
        <p className="text-center text-sm text-amber-400">
          환경 변수 NEXT_PUBLIC_SUPABASE_URL 과 NEXT_PUBLIC_SUPABASE_ANON_KEY 를 설정하면 로그인을 사용할 수 있습니다.
        </p>
      )}

      <button
        type="button"
        onClick={handleKakao}
        disabled={busy || !configured}
        className="w-full rounded-full bg-[#FEE500] px-6 py-3 text-sm font-bold text-[#191919] transition-opacity disabled:opacity-50"
      >
        카카오로 계속하기
      </button>

      {emailMode === null ? (
        <button
          type="button"
          onClick={() => setEmailMode('login')}
          className="cosmic-btn w-full"
        >
          이메일로 계속하기
        </button>
      ) : (
        <form onSubmit={handleEmailSubmit} className="rounded-2xl border border-border bg-secondary/20 p-5 space-y-3">
          <div className="flex gap-2 text-sm">
            <button type="button" onClick={() => setEmailMode('login')} className={emailMode === 'login' ? 'text-primary font-semibold' : 'text-muted-foreground'}>
              로그인
            </button>
            <span className="text-border">|</span>
            <button type="button" onClick={() => setEmailMode('signup')} className={emailMode === 'signup' ? 'text-primary font-semibold' : 'text-muted-foreground'}>
              회원가입
            </button>
            <span className="text-border">|</span>
            <button type="button" onClick={() => setEmailMode('reset')} className={emailMode === 'reset' ? 'text-primary font-semibold' : 'text-muted-foreground'}>
              비밀번호 찾기
            </button>
          </div>

          {emailMode === 'signup' && (
            <div>
              <label className="mb-1.5 block text-xs text-muted-foreground">표시 이름 (선택)</label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-lg border border-border bg-[#1e1e2e] px-3 py-2 text-sm text-white outline-none focus:border-primary/60"
                placeholder="닉네임"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs text-muted-foreground">이메일</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-border bg-[#1e1e2e] px-3 py-2 text-sm text-white outline-none focus:border-primary/60"
            />
          </div>

          {emailMode !== 'reset' && (
            <div>
              <label className="mb-1.5 block text-xs text-muted-foreground">비밀번호</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={emailMode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-border bg-[#1e1e2e] px-3 py-2 pr-16 text-sm text-white outline-none focus:border-primary/60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((open) => !open)}
                  className="absolute right-2 top-1/2 min-h-11 -translate-y-1/2 px-2 text-xs text-muted-foreground"
                  aria-pressed={showPassword}
                >
                  {showPassword ? '숨기기' : '표시'}
                </button>
              </div>
            </div>
          )}

          <button type="submit" disabled={busy} className="cosmic-btn w-full disabled:opacity-50">
            {emailMode === 'signup' ? '회원가입' : emailMode === 'reset' ? '재설정 메일 보내기' : '로그인'}
          </button>
        </form>
      )}

      {message && <p className="text-center text-sm text-emerald-400">{message}</p>}
      {error && <p className="text-center text-sm text-rose-400">{error}</p>}
    </div>
  )
}
