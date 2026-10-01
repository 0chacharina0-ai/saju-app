function cleanEnvValue(value: string | undefined) {
  if (!value) return ''
  return value.trim().replace(/^['"]|['"]$/g, '')
}

/** Settings → API의 Project URL만 사용한다. /rest/v1 같은 엔드포인트가 붙으면 Auth 경로가 깨진다. */
export function normalizeSupabaseUrl(raw: string): string | null {
  const cleaned = cleanEnvValue(raw)
  if (!cleaned) return null
  try {
    const parsed = new URL(cleaned)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    return parsed.origin
  } catch {
    return null
  }
}

export function getSupabaseEnv() {
  const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '')
  const anonKey = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  if (!url || !anonKey) return null
  return { url, anonKey }
}

export function isSupabaseConfigured() {
  return getSupabaseEnv() !== null
}
