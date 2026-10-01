import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/lib/database.types'
import { getSupabaseEnv } from '@/lib/supabase/env'

export async function createClient() {
  const env = getSupabaseEnv()
  if (!env) {
    throw new Error('Supabase 환경 변수가 설정되지 않았습니다.')
  }

  const cookieStore = await cookies()

  return createServerClient<Database>(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        } catch {
          // Server Component에서 세션 갱신 시 set이 실패할 수 있다. middleware가 갱신한다.
        }
      },
    },
  })
}
