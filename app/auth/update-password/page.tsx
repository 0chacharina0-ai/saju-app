'use client'

import { useState, type FormEvent } from 'react'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/supabase/env'

export default function UpdatePasswordPage() {
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!isSupabaseConfigured()) {
      setError('Supabase 환경 변수가 아직 설정되지 않았습니다.')
      return
    }
    setBusy(true)
    const supabase = createClient()
    void supabase.auth.updateUser({ password }).then(({ error: updateError }) => {
      setBusy(false)
      if (updateError) {
        setError(updateError.message)
        return
      }
      setMessage('비밀번호를 변경했습니다. 마이페이지에서 다시 로그인할 수 있습니다.')
    })
  }

  return (
    <main className="relative min-h-screen">
      <section className="mx-auto max-w-md px-6 py-20">
        <h1 className="mb-2 text-2xl font-bold">비밀번호 재설정</h1>
        <p className="mb-6 text-sm text-muted-foreground">새 비밀번호를 입력해 주세요.</p>
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border bg-secondary/20 p-5">
          <div>
            <label className="mb-1.5 block text-xs text-muted-foreground">새 비밀번호</label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-border bg-[#1e1e2e] px-3 py-2 text-sm text-white outline-none focus:border-primary/60"
            />
          </div>
          <button type="submit" disabled={busy} className="cosmic-btn w-full disabled:opacity-50">
            비밀번호 변경
          </button>
        </form>
        {message && <p className="mt-4 text-sm text-emerald-400">{message}</p>}
        {error && <p className="mt-4 text-sm text-rose-400">{error}</p>}
      </section>
    </main>
  )
}
