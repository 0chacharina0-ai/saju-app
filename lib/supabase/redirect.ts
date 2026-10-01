export function getAuthCallbackUrl(nextPath?: string) {
  const url = new URL('/auth/callback', window.location.origin)
  if (nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')) {
    url.searchParams.set('next', nextPath)
  }
  return url.toString()
}

export function safeAuthNextPath(raw: string | null | undefined) {
  if (!raw) return '/mypage'
  if (!raw.startsWith('/')) return '/mypage'
  if (raw.startsWith('//')) return '/mypage'
  if (raw.includes('://')) return '/mypage'
  return raw
}
