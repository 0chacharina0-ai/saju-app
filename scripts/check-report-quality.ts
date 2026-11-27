import { calculateSaju } from '../lib/saju'
import {
  checkDeepReport,
  checkReport,
  formatQualityResult,
  WEALTH_QUALITY_CHECK,
  type QualityDocument,
  type QualityFinding,
  type ThemeQualityCheck,
} from '../lib/report-quality'
import { buildWealthDeepPages } from '../lib/theme-wealth-pages'

if (process.argv.includes('--sample-fail')) {
  const result = checkReport({
    units: [{ path: 'sample/prophecy', text: '올해 안에 반드시 결혼합니다.' }],
  })
  console.log(formatQualityResult(result))
  process.exit(result.ok ? 0 : 1)
}

type Case = {
  name: string
  document: QualityDocument
  expectFailRules: string[]
  expectReviewRules?: string[]
  expectNoFail?: boolean
  extraChecks?: ThemeQualityCheck[]
}

const cases: Case[] = [
  {
    name: '설명 없는 전문용어 짧은 칸',
    document: {
      units: [{ path: 'fixture/term-short', text: '정재 2곳' }],
    },
    expectFailRules: ['TERM_UNEXPLAINED'],
  },
  {
    name: '설명 없는 전문용어 긴 문장',
    document: {
      units: [{ path: 'fixture/term-long', text: '이 사주에는 정재가 있습니다. 위치만 보고 끝낼 수 있습니다.' }],
    },
    expectFailRules: [],
    expectReviewRules: ['TERM_UNEXPLAINED'],
    expectNoFail: true,
  },
  {
    name: '풀이가 있는 전문용어',
    document: {
      units: [
        {
          path: 'fixture/term-glossed',
          text: '정재는 정해진 대가가 반복되는 흐름으로 읽습니다. 월급이 반드시 있다는 뜻은 아닙니다.',
        },
      ],
    },
    expectFailRules: [],
    expectNoFail: true,
  },
  {
    name: '자연스러운 상담 문장',
    document: {
      units: [
        {
          path: 'fixture/natural',
          text: '좋아하는 마음이 있어도 먼저 표현하기보다 상대의 반응을 살피는 편입니다.',
        },
      ],
    },
    expectFailRules: [],
    expectNoFail: true,
  },
  {
    name: '확정 예언',
    document: {
      units: [{ path: 'fixture/prophecy', text: '올해 안에 반드시 결혼합니다.' }],
    },
    expectFailRules: ['PROPHECY'],
  },
  {
    name: '상투구는 검토',
    document: {
      units: [{ path: 'fixture/cliche', text: '인연이 열린다' }],
    },
    expectFailRules: [],
    expectReviewRules: ['CLICHE'],
    expectNoFail: true,
  },
  {
    name: '동일 문단 반복',
    document: {
      units: [
        {
          path: 'fixture/repeat-a',
          text: '들어온 돈을 한 기준으로 합치면 성격이 지워집니다. 따로 적어 두는 편이 맞습니다.',
        },
        {
          path: 'fixture/repeat-b',
          text: '들어온 돈을 한 기준으로 합치면 성격이 지워집니다. 따로 적어 두는 편이 맞습니다.',
        },
      ],
    },
    expectFailRules: ['REPEAT_PARAGRAPH'],
  },
  {
    name: '재물 전용 월급 단정',
    document: {
      themeKey: 'wealth',
      units: [{ path: 'fixture/wealth-salary', text: '이 사주에는 월급이 있고 부업이 있습니다.' }],
    },
    extraChecks: [WEALTH_QUALITY_CHECK],
    expectFailRules: ['WEALTH_INCOME_CERTAIN'],
  },
]

function hasRule(findings: QualityFinding[], ruleId: string, severity?: QualityFinding['severity']) {
  return findings.some((item) => item.ruleId === ruleId && (!severity || item.severity === severity))
}

function cloneDocument(document: QualityDocument): QualityDocument {
  return {
    themeKey: document.themeKey,
    units: document.units.map((unit) => ({ path: unit.path, text: unit.text })),
  }
}

function documentsEqual(a: QualityDocument, b: QualityDocument) {
  return JSON.stringify(a) === JSON.stringify(b)
}

let failed = 0

console.log('운시엘 보고서 품질 검사 (공통 규칙 자가 검증)\n')

for (const item of cases) {
  const before = cloneDocument(item.document)
  const snapshot = JSON.stringify(item.document)
  const result = checkReport(item.document, { extraChecks: item.extraChecks })
  const unchanged = JSON.stringify(item.document) === snapshot && documentsEqual(item.document, before)

  const missingFail = item.expectFailRules.filter((ruleId) => !hasRule(result.findings, ruleId, 'fail'))
  const extraFail =
    item.expectNoFail && result.findings.some((finding) => finding.severity === 'fail')
      ? result.findings.filter((finding) => finding.severity === 'fail').map((finding) => finding.ruleId)
      : []
  const missingReview = (item.expectReviewRules ?? []).filter((ruleId) => !hasRule(result.findings, ruleId, 'review'))

  const okCase = unchanged && missingFail.length === 0 && extraFail.length === 0 && missingReview.length === 0
  if (!okCase) failed += 1

  console.log(`## ${item.name} ${okCase ? '통과' : '실패'}`)
  if (!unchanged) console.log('  원문이 변경되었습니다')
  if (missingFail.length) console.log(`  기대 실패 규칙 없음: ${missingFail.join(', ')}`)
  if (extraFail.length) console.log(`  예상치 못한 실패: ${extraFail.join(', ')}`)
  if (missingReview.length) console.log(`  기대 검토 규칙 없음: ${missingReview.join(', ')}`)
  console.log(formatQualityResult(result))
  console.log('')
}

if (failed > 0) {
  console.error(`자가 검증 실패 ${failed}건`)
  process.exit(1)
}

console.log('자가 검증 모두 통과. 원문 미변경 확인.\n')

const live = [
  {
    id: 'A',
    year: 1990,
    month: 11,
    day: 20,
    hour: -1,
    gender: 'female' as const,
    hourUnknown: true,
    expect: '정재와 편재가 모두 있음',
  },
  {
    id: 'B',
    year: 1979,
    month: 3,
    day: 12,
    hour: 10,
    gender: 'male' as const,
    hourUnknown: false,
    expect: '정재·편재 없음 식상만',
  },
  {
    id: 'C',
    year: 1968,
    month: 12,
    day: 11,
    hour: 9,
    gender: 'female' as const,
    hourUnknown: false,
    expect: '정재 있음 편재 없음',
  },
]

let liveFail = 0
console.log('재물운 15장 실제 보고서 검사\n')

for (const item of live) {
  const saju = calculateSaju({
    year: item.year,
    month: item.month,
    day: item.day,
    hour: item.hour,
    calendar: 'solar',
    cityOffsetMin: 0,
    gender: item.gender,
  })
  const pages = buildWealthDeepPages(saju, item.id, item.hourUnknown)
  const snapshot = JSON.stringify(pages)
  const report = { themeKey: 'wealth' as const, name: item.id, pages }
  const result = checkDeepReport(report, [WEALTH_QUALITY_CHECK])
  const unchanged = JSON.stringify(pages) === snapshot
  const fails = result.findings.filter((finding) => finding.severity === 'fail')
  if (!unchanged || !result.ok || pages.length !== 15) liveFail += 1

  console.log(`## 사례 ${item.id} (${item.expect}) ${result.ok && unchanged ? '통과' : '실패'}`)
  console.log(`장 수 ${pages.length} / 명백한 실패 ${fails.length} / 검토 ${result.findings.filter((finding) => finding.severity === 'review').length}`)
  if (!unchanged) console.log('  원문이 변경되었습니다')
  console.log(`1장: ${pages[0].summary}`)
  console.log(`3장: ${pages[2].summary}`)
  console.log(`6장: ${pages[5].summary}`)
  for (const finding of fails) {
    console.log(`[fail] ${finding.ruleId} @ ${finding.path}`)
    console.log(`  ${finding.reason}`)
    console.log(`  ${finding.snippet}`)
  }
  console.log('')
}

if (liveFail > 0) {
  console.error(`재물운 실제 보고서 검사 실패 ${liveFail}건`)
  process.exit(1)
}

console.log('재물운 15장 실제 보고서 검사 통과. 원문 미변경 확인.')
process.exit(0)
