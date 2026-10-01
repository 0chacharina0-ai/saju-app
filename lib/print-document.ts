/** 브라우저 인쇄(PDF 저장). 결과 화면과 같은 우주 배경이 CSS로 인쇄되게 한다. */
export function printDocument() {
  if (typeof window === 'undefined') return

  const html = document.documentElement
  const schemeMeta = document.querySelector('meta[name="color-scheme"]')
  const previousScheme = schemeMeta?.getAttribute('content') ?? ''

  html.classList.add('is-printing', 'dark')
  html.style.setProperty('color-scheme', 'dark', 'important')
  schemeMeta?.setAttribute('content', 'dark')

  const restore = () => {
    html.classList.remove('is-printing')
    html.style.removeProperty('color-scheme')
    if (schemeMeta) {
      if (previousScheme) schemeMeta.setAttribute('content', previousScheme)
      else schemeMeta.setAttribute('content', 'dark')
    }
    window.removeEventListener('afterprint', restore)
  }

  window.addEventListener('afterprint', restore)
  window.setTimeout(() => {
    window.print()
  }, 50)
}
