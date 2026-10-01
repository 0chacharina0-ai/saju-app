'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { claimPendingReportsForCurrentUser } from '@/lib/saved-saju-report'
import { safeAuthNextPath } from '@/lib/supabase/redirect'

export default function AuthCallbackPage() {
  const router = useRouter()
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true

    const url = new URL(window.location.href)
    const goNext = () => {
      router.replace(safeAuthNextPath(url.searchParams.get('next')))
    }

    if (!isSupabaseConfigured()) {
      goNext()
      return
    }

    const supabase = createClient()
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const code = url.searchParams.get('code')
    const tokenHash = url.searchParams.get('token_hash') ?? hash.get('token_hash')
    const type = (url.searchParams.get('type') ?? hash.get('type')) as EmailOtpType | null

    void (async () => {
      try {
        if (code) {
          await supabase.auth.exchangeCodeForSession(code)
        } else if (tokenHash && type) {
          await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
        } else {
          await supabase.auth.getSession()
        }
        await claimPendingReportsForCurrentUser()
      } catch {
        // 세션이 이미 있으면 다음 화면으로 보낸다.
      }

      if (type === 'recovery') {
        router.replace('/auth/update-password')
        return
      }

      goNext()
    })()
  }, [router])

  return (
    <main className="relative min-h-screen">
      <p className="px-6 py-20 text-center text-sm text-muted-foreground">로그인 상태를 확인하고 있습니다.</p>
    </main>
  )
}
