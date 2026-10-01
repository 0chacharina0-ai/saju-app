'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { createClient } from '@/lib/supabase/client'

export function SaveSajuHint() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setShow(true)
      return
    }
    const supabase = createClient()
    void supabase.auth.getUser().then(({ data }) => {
      setShow(!data.user)
    })
  }, [])

  if (!show) return null

  return (
    <div className="mb-6 rounded-2xl border border-primary/30 bg-primary/10 px-5 py-4 text-center">
      <p className="text-sm text-foreground">로그인하면 내 사주 정보를 저장할 수 있어요.</p>
      <Link
        href="/mypage"
        className="mt-2 inline-block text-sm font-semibold text-primary transition-colors hover:text-primary/80"
      >
        마이페이지에서 로그인하기
      </Link>
    </div>
  )
}
