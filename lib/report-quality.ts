import {
  CLICHE_PHRASES,
  GLOSS_CONNECTIVES,
  POETIC_OPENERS,
  PROPHECY_COMPOUNDS,
  TECHNICAL_TERMS,
} from '@/lib/counsel-voice'
import type { ThemeKey, ThemeReport } from '@/lib/theme-report'
import type { ThemeDeepPage, ThemeDeepReport } from '@/lib/theme-wealth-pages'

export type QualitySeverity = 'fail' | 'review'

export type CommonRuleId = 'TERM_UNEXPLAINED' | 'PROPHECY' | 'CLICHE' | 'POETIC' | 'REPEAT_PARAGRAPH'

export type QualityFinding = {
  path: string
  snippet: string
  ruleId: string
  reason: string
  severity: QualitySeverity
  scope: 'common' | 'theme'
  themeKey?: string
}

export type QualityUnit = {
  path: string
  text: string
}

export type QualityDocument = {
  themeKey?: ThemeKey | string
  units: QualityUnit[]
}

export type ThemeQualityCheck = {
  themeKey: string
  run: (document: QualityDocument) => QualityFinding[]
}

export type QualityResult = {
  ok: boolean
  reviewNeeded: boolean
  findings: QualityFinding[]
}

const MIN_REPEAT_LEN = 36

function isShortLabel(text: string) {
  const trimmed = text.trim()
  if (trimmed.length > 24) return false
  if (trimmed.includes('.') || /[다요음]$/.test(trimmed)) return false
  return true
}

function snippetOf(text: string, at = 0, width = 80) {
  const start = Math.max(0, at - 12)
  return text.slice(start, start + width).replace(/\s+/g, ' ').trim()
}

function normalizeParagraph(text: string) {
  return text.replace(/\s+/g, ' ').trim()
}

export function unitsFromDeepPage(page: ThemeDeepPage, prefix = ''): QualityUnit[] {
  const base = prefix ? `${prefix}/page-${page.page}` : `page-${page.page}`
  const units: QualityUnit[] = [
    { path: `${base}/title`, text: page.title },
    { path: `${base}/summary`, text: page.summary },
    ...page.body.map((text, index) => ({ path: `${base}/body[${index}]`, text })),
  ]
  if (page.highlights) {
    page.highlights.forEach((text, index) => {
      units.push({ path: `${base}/highlights[${index}]`, text })
    })
  }
  if (page.actions) {
    page.actions.forEach((text, index) => {
      units.push({ path: `${base}/actions[${index}]`, text })
    })
  }
  if (page.visual?.kind === 'facts') {
    page.visual.items.forEach((item, index) => {
      units.push({ path: `${base}/visual.facts[${index}]`, text: `${item.label} ${item.value}` })
    })
  }
  if (page.visual?.kind === 'portrait') {
    units.push({ path: `${base}/visual.caption`, text: page.visual.caption })
  }
  return units.filter((unit) => unit.text.trim().length > 0)
}

export function unitsFromDeepReport(report: ThemeDeepReport): QualityUnit[] {
  const units = report.pages.flatMap((page) => unitsFromDeepPage(page))
  if (report.classic) units.push(...unitsFromClassicReport(report.classic, 'classic'))
  return units
}

export function unitsFromClassicReport(report: ThemeReport, prefix = 'classic'): QualityUnit[] {
  const units: QualityUnit[] = [{ path: `${prefix}/closing`, text: report.closing }]
  report.sections.forEach((section, s) => {
    units.push({ path: `${prefix}/sections[${s}]/title`, text: section.title })
    section.paragraphs.forEach((text, p) => {
      units.push({ path: `${prefix}/sections[${s}]/paragraphs[${p}]`, text })
    })
    units.push({ path: `${prefix}/sections[${s}]/closing`, text: section.closing })
  })
  return units.filter((unit) => unit.text.trim().length > 0)
}

export function documentFromDeepReport(report: ThemeDeepReport): QualityDocument {
  return { themeKey: report.themeKey, units: unitsFromDeepReport(report) }
}

function paragraphHasGloss(text: string, glossHints: string[]) {
  if (glossHints.some((hint) => text.includes(hint))) return true
  return GLOSS_CONNECTIVES.some((cue) => text.includes(cue))
}

function findTermHits(text: string): QualityFinding[] {
  const findings: QualityFinding[] = []
  for (const item of TECHNICAL_TERMS) {
    let from = 0
    while (from < text.length) {
      const at = text.indexOf(item.term, from)
      if (at < 0) break
      const explained = paragraphHasGloss(text, item.glossHints)
      if (!explained) {
        const isolated = isShortLabel(text)
        findings.push({
          path: '',
          snippet: snippetOf(text, at),
          ruleId: 'TERM_UNEXPLAINED',
          reason: isolated
            ? `「${item.term}」가 짧은 칸에 이름만 있고 풀이가 없습니다`
            : `「${item.term}」가 쓰였으나 같은 문단에 풀이 힌트가 없습니다. 문맥 확인이 필요합니다`,
          severity: isolated ? 'fail' : 'review',
          scope: 'common',
        })
      }
      from = at + item.term.length
    }
  }
  return findings
}

function findProphecy(text: string): QualityFinding[] {
  return PROPHECY_COMPOUNDS.flatMap((rule) => {
    const match = rule.test.exec(text)
    if (!match) return []
    return [
      {
        path: '',
        snippet: snippetOf(text, match.index ?? 0),
        ruleId: 'PROPHECY',
        reason: rule.reason,
        severity: 'fail' as const,
        scope: 'common' as const,
      },
    ]
  })
}

function hasConcreteScene(text: string) {
  return /(사람|상대|일하|직장|약속|돈|수입|시간|하루|대화|연락|거절|역할|마감)/.test(text)
}

function findCliches(text: string): QualityFinding[] {
  const findings: QualityFinding[] = []
  for (const phrase of CLICHE_PHRASES) {
    const at = text.indexOf(phrase)
    if (at < 0) continue
    const thin = text.trim().length < 70 || !hasConcreteScene(text)
    findings.push({
      path: '',
      snippet: snippetOf(text, at),
      ruleId: 'CLICHE',
      reason: thin
        ? `「${phrase}」가 구체 장면 없이 쓰였습니다`
        : `「${phrase}」가 있으나 장면이 있어 문맥 확인이 필요합니다`,
      severity: 'review',
      scope: 'common',
    })
  }
  return findings
}

function findPoetic(text: string): QualityFinding[] {
  return POETIC_OPENERS.flatMap((rule) => {
    const match = rule.test.exec(text)
    if (!match) return []
    return [
      {
        path: '',
        snippet: snippetOf(text, match.index ?? 0),
        ruleId: 'POETIC',
        reason: rule.reason,
        severity: 'review' as const,
        scope: 'common' as const,
      },
    ]
  })
}

function findRepeats(units: QualityUnit[]): QualityFinding[] {
  const seen = new Map<string, string>()
  const findings: QualityFinding[] = []
  for (const unit of units) {
    const key = normalizeParagraph(unit.text)
    if (key.length < MIN_REPEAT_LEN) continue
    const prev = seen.get(key)
    if (prev) {
      findings.push({
        path: unit.path,
        snippet: snippetOf(key),
        ruleId: 'REPEAT_PARAGRAPH',
        reason: `같은 문단이 ${prev}와 이 위치에 반복됩니다`,
        severity: 'fail',
        scope: 'common',
      })
    } else {
      seen.set(key, unit.path)
    }
  }
  return findings
}

function attachPath(path: string, findings: QualityFinding[]): QualityFinding[] {
  return findings.map((item) => ({ ...item, path: item.path || path }))
}

function isCompactPath(path: string) {
  return /\/visual\.|\/highlights/.test(path)
}

function softenCompactTermFails(findings: QualityFinding[]): QualityFinding[] {
  return findings.map((item) => {
    if (item.ruleId !== 'TERM_UNEXPLAINED' || item.severity !== 'fail') return item
    if (!isCompactPath(item.path)) return item
    return {
      ...item,
      severity: 'review' as const,
      reason: `${item.reason}. 표나 짧은 칸의 이름은 본문 문맥을 확인합니다`,
    }
  })
}

function deniedNearby(text: string) {
  return /(뜻은 아닙니다|단정하지|읽지 않습니다|보지 않습니다|확정하지|확정되지|예언하지|만들지 않습니다)/.test(text)
}

function runWealthChecks(document: QualityDocument): QualityFinding[] {
  const findings: QualityFinding[] = []
  for (const unit of document.units) {
    const text = unit.text
    if (!deniedNearby(text) && /반드시\s*(월급|부업)|월급이\s*있고|부업이\s*있습니다/.test(text)) {
      findings.push({
        path: unit.path,
        snippet: snippetOf(text),
        ruleId: 'WEALTH_INCOME_CERTAIN',
        reason: '정재·편재 유무만으로 월급이나 부업을 사실처럼 단정한 문장으로 읽힙니다',
        severity: 'fail',
        scope: 'theme',
        themeKey: 'wealth',
      })
    }
    if (!deniedNearby(text) && /일을\s*하면\s*반드시|일한\s*만큼\s*(바로\s*)?(입금|돈이 들어)/.test(text)) {
      findings.push({
        path: unit.path,
        snippet: snippetOf(text),
        ruleId: 'WEALTH_WORK_PAYS',
        reason: '식상과 재가 같은 자리에 있다는 사실만으로 일을 하면 돈이 들어온다고 단정한 문장으로 읽힙니다',
        severity: 'fail',
        scope: 'theme',
        themeKey: 'wealth',
      })
    }
    if (!deniedNearby(text) && /(재산\s*분쟁이\s*(생깁|일어)|금전\s*손실이\s*(확정|생깁|일어))/.test(text)) {
      findings.push({
        path: unit.path,
        snippet: snippetOf(text),
        ruleId: 'WEALTH_LOSS_CERTAIN',
        reason: '비겁과 재의 동주만으로 손실이나 분쟁을 사실처럼 단정한 문장으로 읽힙니다',
        severity: 'fail',
        scope: 'theme',
        themeKey: 'wealth',
      })
    }
  }
  return findings
}

export const WEALTH_QUALITY_CHECK: ThemeQualityCheck = {
  themeKey: 'wealth',
  run: runWealthChecks,
}

function runCommonChecks(document: QualityDocument): QualityFinding[] {
  const findings: QualityFinding[] = []
  for (const unit of document.units) {
    findings.push(
      ...attachPath(unit.path, findTermHits(unit.text)),
      ...attachPath(unit.path, findProphecy(unit.text)),
      ...attachPath(unit.path, findCliches(unit.text)),
      ...attachPath(unit.path, findPoetic(unit.text)),
    )
  }
  findings.push(...findRepeats(document.units))
  return findings
}

/**
 * 보고서를 읽기만 한다. units 배열과 원문 문자열을 수정하거나 삭제하지 않는다.
 * extraChecks는 document.themeKey와 같은 테마만 실행한다. 재물 규칙을 연애에 넣지 않는다.
 */
export function checkReport(
  document: QualityDocument,
  options?: { extraChecks?: ThemeQualityCheck[] },
): QualityResult {
  const findings = runCommonChecks(document)
  const themeKey = document.themeKey
  if (themeKey && options?.extraChecks) {
    for (const check of options.extraChecks) {
      if (check.themeKey !== themeKey) continue
      findings.push(
        ...check.run(document).map((item) => ({
          ...item,
          scope: 'theme' as const,
          themeKey: check.themeKey,
        })),
      )
    }
  }
  const ranked = softenCompactTermFails(findings)
  const fails = ranked.filter((item) => item.severity === 'fail')
  return {
    ok: fails.length === 0,
    reviewNeeded: ranked.some((item) => item.severity === 'review'),
    findings: ranked,
  }
}

export function checkDeepReport(report: ThemeDeepReport, extraChecks?: ThemeQualityCheck[]): QualityResult {
  return checkReport(documentFromDeepReport(report), { extraChecks })
}

export function formatQualityResult(result: QualityResult) {
  const lines = [
    result.ok ? '검사 통과 (명백한 실패 없음)' : '검사 실패 (명백한 실패 있음)',
    result.reviewNeeded ? '검토 필요 항목이 있습니다' : '검토 필요 항목 없음',
    `건수 ${result.findings.length}`,
  ]
  for (const item of result.findings) {
    lines.push(
      `[${item.severity}] ${item.scope}/${item.ruleId} @ ${item.path}`,
      `  이유: ${item.reason}`,
      `  문장: ${item.snippet}`,
    )
  }
  return lines.join('\n')
}
