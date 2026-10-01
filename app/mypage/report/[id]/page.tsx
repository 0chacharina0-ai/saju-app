'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { SajuResultView } from '@/components/saju-result'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { createClient } from '@/lib/supabase/client'
import { fetchOwnSavedReport, parseSavedReportPayload, type PendingSajuReport } from '@/lib/saved-saju-report'

export default function SavedReportPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [report, setReport] = useState<PendingSajuReport | null>(null)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const id = params.id
    if (!id) return

    void (async () => {
      if (!isSupabaseConfigured()) {
        setError('로그인이 필요합니다.')
        setReady(true)
        return
      }
      const supabase = createClient()
      const { data } = await supabase.auth.getUser()
      if (!data.user) {
        router.replace('/mypage')
        return
      }
      try {
        const row = await fetchOwnSavedReport(id)
        const parsed = row ? parseSavedReportPayload(row) : null
        if (!parsed) {
          setError('리포트를 찾지 못했습니다.')
        } else {
          setReport(parsed)
        }
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : '리포트를 불러오지 못했습니다.')
      } finally {
        setReady(true)
      }
    })()
  }, [params.id, router])

  if (!ready) {
    return (
      <main className="px-6 py-20">
        <p className="text-center text-sm text-muted-foreground">리포트를 불러오는 중입니다.</p>
      </main>
    )
  }

  if (error || !report) {
    return (
      <main className="px-6 py-20 text-center">
        <p className="text-sm text-rose-400">{error || '리포트를 찾지 못했습니다.'}</p>
        <Link href="/mypage?tab=reports" className="mt-4 inline-block text-sm text-primary">마이페이지로 돌아가기</Link>
      </main>
    )
  }

  return (
    <SajuResultView
      values={report.values}
      result={report.result}
      additional={report.additional}
      onReset={() => router.push('/mypage?tab=reports')}
    />
  )
}
