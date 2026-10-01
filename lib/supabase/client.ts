import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/lib/database.types'
import { getSupabaseEnv } from '@/lib/supabase/env'

export function createClient() {
  const env = getSupabaseEnv()
  if (!env) {
    throw new Error('Supabase 환경 변수가 설정되지 않았습니다.')
  }
  return createBrowserClient<Database>(env.url, env.anonKey, {
    auth: {
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  })
}
