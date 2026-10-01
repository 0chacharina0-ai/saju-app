import type { SajuResult, ElementKey } from './saju'
import { buildFieldChapters, type NewYearFieldChapter } from './newyear-field-chapters'

export type { NewYearFieldChapter } from './newyear-field-chapters'

// ============================================================
// Types
// ============================================================

export interface NewYearMonthlyItem {
  month: number
  energy: string
  tip: string
  avoid: string
}

export interface NewYearHalfYearItem {
  label: string
  score: number
}

export interface NewYearOpportunity {
  title: string
  desc: string
}

export interface NewYearRisk {
  title: string
  desc: string
}

export interface NewYearOptions {
  maritalStatus: 'single' | 'married' | 'divorced'
  hasChildren: boolean
}

export interface NewYearReport {
  totalScore: number
  keywords: string[]
  closing: string
  halfYearGraph: NewYearHalfYearItem[]
  monthly: NewYearMonthlyItem[]
  opportunities: NewYearOpportunity[]
  risks: NewYearRisk[]
  familySection: string
}

// ============================================================
// Internal data
// ============================================================

const ELEMENT_KR: Record<ElementKey, string> = {
  wood: '목(木)',
  fire: '화(火)',
  earth: '토(土)',
  metal: '금(金)',
  water: '수(水)',
}

// 2027 정미년(丁未) — 일간과의 관계에 따른 신년 흐름
// 정(丁)은 화(火) 음간, 미(未)는 토(土) 지지
const YEAR_STEM_ELEMENT: ElementKey = 'fire' // 丁
const YEAR_BRANCH_ELEMENT: ElementKey = 'earth' // 未

// 상생/상극 맵
const SHENG: Record<ElementKey, ElementKey> = {
  wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood',
}
const KE: Record<ElementKey, ElementKey> = {
  wood: 'earth', fire: 'metal', earth: 'water', metal: 'wood', water: 'fire',
}

// 월별 정미년 유월(流月) 간지 에너지 (단순화된 월별 오행 흐름)
const MONTHLY_ENERGY: { month: number; stem: ElementKey; branch: ElementKey; label: string }[] = [
  { month: 1, stem: 'water', branch: 'water', label: '임인(壬寅)월 — 새 출발과 인연의 물꼬' },
  { month: 2, stem: 'wood', branch: 'wood', label: '계묘(癸卯)월 — 유연한 성장과 인맥 확장' },
  { month: 3, stem: 'wood', branch: 'earth', label: '갑진(甲辰)월 — 기반 정비와 내실 다지기' },
  { month: 4, stem: 'fire', branch: 'fire', label: '을사(乙巳)월 — 열정 확산과 속도 증가' },
  { month: 5, stem: 'fire', branch: 'fire', label: '병오(丙午)월 — 강렬한 에너지와 주의 필요' },
  { month: 6, stem: 'earth', branch: 'earth', label: '정미(丁未)월 — 안정과 축적의 달' },
  { month: 7, stem: 'earth', branch: 'metal', label: '무신(戊申)월 — 추진력과 성과 가시화' },
  { month: 8, stem: 'metal', branch: 'metal', label: '기유(己酉)월 — 정리와 결실의 시기' },
  { month: 9, stem: 'metal', branch: 'earth', label: '경술(庚戌)월 — 권위 확보와 명예 기회' },
  { month: 10, stem: 'water', branch: 'water', label: '신해(辛亥)월 — 유동성과 이동의 달' },
  { month: 11, stem: 'water', branch: 'wood', label: '임자(壬子)월 — 내면 성찰과 휴식 필요' },
  { month: 12, stem: 'wood', branch: 'earth', label: '계축(癸丑)월 — 마무리와 내년 준비' },
]

// ============================================================
// Helpers
// ============================================================

function clamp(n: number, min = 45, max = 96): number {
  return Math.max(min, Math.min(max, Math.round(n)))
}

function elementRelation(a: ElementKey, b: ElementKey): 'same' | 'sheng' | 'sheng-rev' | 'ke' | 'ke-rev' | 'neutral' {
  if (a === b) return 'same'
  if (SHENG[a] === b) return 'sheng'
  if (SHENG[b] === a) return 'sheng-rev'
  if (KE[a] === b) return 'ke'
  if (KE[b] === a) return 'ke-rev'
  return 'neutral'
}

/** 2027 정미년과 일간의 관계로 기본 신년 점수 산출 */
function yearBaseScore(result: SajuResult): number {
  const dm = result.dayMaster.key
  const stemRel = elementRelation(dm, YEAR_STEM_ELEMENT)
  const branchRel = elementRelation(dm, YEAR_BRANCH_ELEMENT)
  let score = 68
  switch (stemRel) {
    case 'same': score += 6; break
    case 'sheng': score += 9; break
    case 'sheng-rev': score += 7; break
    case 'ke': score -= 5; break
    case 'ke-rev': score -= 3; break
    default: score += 2
  }
  switch (branchRel) {
    case 'same': score += 4; break
    case 'sheng': score += 7; break
    case 'sheng-rev': score += 5; break
    case 'ke': score -= 6; break
    case 'ke-rev': score -= 4; break
    default: score += 1
  }
  // 대운과의 조화
  if (result.currentDaYunIndex >= 0 && result.daYun[result.currentDaYunIndex]) {
    const dy = result.daYun[result.currentDaYunIndex]
    const dyRel = elementRelation(dm, dy.ganElement.key)
    if (dyRel === 'sheng' || dyRel === 'sheng-rev') score += 5
    if (dyRel === 'ke' || dyRel === 'ke-rev') score -= 4
  }
  return clamp(score)
}

/** 월별 점수 산출 */
function monthlyScore(result: SajuResult, monthEnergy: { stem: ElementKey; branch: ElementKey }): number {
  const dm = result.dayMaster.key
  const stemRel = elementRelation(dm, monthEnergy.stem)
  const branchRel = elementRelation(dm, monthEnergy.branch)
  let score = 65
  if (stemRel === 'sheng' || stemRel === 'sheng-rev' || stemRel === 'same') score += 12
  if (stemRel === 'ke' || stemRel === 'ke-rev') score -= 8
  if (branchRel === 'sheng' || branchRel === 'sheng-rev' || branchRel === 'same') score += 10
  if (branchRel === 'ke' || branchRel === 'ke-rev') score -= 7
  return clamp(score, 40, 95)
}

// ============================================================
// Keyword generation
// ============================================================

function buildKeywords(result: SajuResult): string[] {
  const dm = result.dayMaster.key
  const stemRel = elementRelation(dm, YEAR_STEM_ELEMENT)
  const keywords: string[] = []
  keywords.push(ELEMENT_KR[dm])
  if (stemRel === 'sheng' || stemRel === 'sheng-rev') {
    keywords.push('상생의 해', '성장')
  } else if (stemRel === 'ke' || stemRel === 'ke-rev') {
    keywords.push('변화의 해', '주의')
  } else if (stemRel === 'same') {
    keywords.push('안정의 해', '축적')
  } else {
    keywords.push('유연한 해', '적응')
  }
  // 대운 키워드
  if (result.currentDaYunIndex >= 0 && result.daYun[result.currentDaYunIndex]) {
    const dy = result.daYun[result.currentDaYunIndex]
    keywords.push(`${dy.ganZhi} 대운`)
  }
  return keywords.slice(0, 5)
}

// ============================================================
// Monthly timeline
// ============================================================

function buildMonthly(result: SajuResult): NewYearMonthlyItem[] {
  return MONTHLY_ENERGY.map((me) => {
    const score = monthlyScore(result, me)
    const isGood = score >= 70
    const isRisky = score < 55
    const tip = isGood
      ? `${me.label} — ${ELEMENT_KR[result.dayMaster.key]} 일간에게 유리한 달로, 새 일을 시작하거나 인맥을 넓히기 좋습니다.`
      : isRisky
        ? `${me.label} — ${ELEMENT_KR[result.dayMaster.key]} 일간에게 마찰이 큰 달로, 무리한 확장보다 현상 유지와 휴식이 안전합니다.`
        : `${me.label} — ${ELEMENT_KR[result.dayMaster.key]} 일간에게 보통 흐름으로, 계획을 점검하고 내실을 다지는 것이 유리합니다.`
    const avoid = isRisky
      ? '큰 결정, 이동, 투자 확대를 피하고 감정 소모 줄이기'
      : isGood
        ? '과도한 일정 몰아넣기와 자만 피하기'
        : '급한 판단과 충동적 소비 피하기'
    return { month: me.month, energy: me.label, tip, avoid }
  })
}

// ============================================================
// Half-year graph
// ============================================================

function buildHalfYearGraph(result: SajuResult, monthly: NewYearMonthlyItem[]): NewYearHalfYearItem[] {
  const firstHalf = monthly.slice(0, 6).map(m => monthlyScore(result, MONTHLY_ENERGY[m.month - 1]))
  const secondHalf = monthly.slice(6).map(m => monthlyScore(result, MONTHLY_ENERGY[m.month - 1]))
  const avgFirst = Math.round(firstHalf.reduce((s, v) => s + v, 0) / firstHalf.length)
  const avgSecond = Math.round(secondHalf.reduce((s, v) => s + v, 0) / secondHalf.length)
  return [
    { label: '2027년 상반기 (1~6월)', score: clamp(avgFirst) },
    { label: '2027년 하반기 (7~12월)', score: clamp(avgSecond) },
  ]
}

// ============================================================
// Opportunities & risks
// ============================================================

function buildOpportunities(result: SajuResult, monthly: NewYearMonthlyItem[]): NewYearOpportunity[] {
  const dm = result.dayMaster.key
  const bestMonths = [...monthly]
    .map((m, i) => ({ m, score: monthlyScore(result, MONTHLY_ENERGY[i]) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  return [
    {
      title: `${bestMonths[0]?.m.month ?? 1}월 — 가장 유리한 타이밍`,
      desc: `${bestMonths[0]?.m.energy ?? ''} 흐름으로, ${ELEMENT_KR[dm]} 일간에게 에너지가 가장 잘 받는 달입니다. 새 프로젝트 시작, 인맥 확장, 중요한 제안을 이 시기에 배치하세요.`,
    },
    {
      title: '정미(丁未)년의 토(土) 기운을 활용한 안정 축적',
      desc: `올해 지지 미(未)는 토(土) 기운으로, 기반을 다지고 자산·관계를 축적하기 좋은 해입니다. ${ELEMENT_KR[dm]} 일간은 토 기운과의 관계를 이해해 안정을 설계하세요.`,
    },
    {
      title: `${bestMonths[1]?.m.month ?? 7}월 — 두 번째 기회의 달`,
      desc: `${bestMonths[1]?.m.energy ?? ''} 흐름으로, 상반기의 성과를 확장하거나 하반기 준비를 시작하기 좋은 시기입니다. 이때 만난 인연과 정보는 연말까지 영향을 줍니다.`,
    },
  ]
}

function buildRisks(result: SajuResult, monthly: NewYearMonthlyItem[]): NewYearRisk[] {
  const dm = result.dayMaster.key
  const worstMonths = [...monthly]
    .map((m, i) => ({ m, score: monthlyScore(result, MONTHLY_ENERGY[i]) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)

  return [
    {
      title: `${worstMonths[0]?.m.month ?? 11}월 — 마찰이 가장 큰 달`,
      desc: `${worstMonths[0]?.m.energy ?? ''} 흐름으로, ${ELEMENT_KR[dm]} 일간에게 기운 충돌이 큰 시기입니다. 큰 결정·이동·갈등을 피하고, 정기 검진과 휴식을 우선하세요.`,
    },
    {
      title: '과도한 확장 욕심과 속도 조절 실패',
      desc: `정미년 상반기 화(火) 기운이 강해지면 추진력이 높아지지만, ${ELEMENT_KR[dm]} 일간이 화와 상극이면 과도한 속도가 화를 부릅니다. 한 번에 하나씩, 검증 후 확장하세요.`,
    },
    {
      title: `${worstMonths[1]?.m.month ?? 5}월 — 두 번째 주의 시기`,
      desc: `${worstMonths[1]?.m.energy ?? ''} 흐름으로, 감정 소모와 커뮤니케이션 마찰이 생기기 쉽습니다. 중요한 대화는 시기를 미루고, 건강 관리에 신경 쓰세요.`,
    },
  ]
}

// ============================================================
// Family section
// ============================================================

function buildFamilySection(result: SajuResult, name: string, options: NewYearOptions): string {
  const dm = result.dayMaster.key
  const branchRel = elementRelation(dm, YEAR_BRANCH_ELEMENT) // 토(土)와의 관계
  const lines: string[] = []

  lines.push(`${name}님의 ${ELEMENT_KR[dm]} 일간은 2027 정미년 미(未)토 기운과 ${branchRel === 'sheng' || branchRel === 'sheng-rev' ? '상생하여 가족·가정의 안정이 강화되는 해' : branchRel === 'ke' || branchRel === 'ke-rev' ? '상극하여 가정 내 변화와 조율이 필요한 해' : '무관계로 노력으로 가족관계를 다져야 하는 해'}입니다.`)

  switch (options.maritalStatus) {
    case 'single':
      lines.push('미혼 상태이시므로 인연운이 강한 달(상생 유월)에 만남 자리에 나가고 상극 유월에는 섣부른 결정을 피하세요. 올해는 관계의 깊이보다 인연의 질을 따지는 것이 유리합니다.')
      break
    case 'married':
      lines.push('기혼이시므로 부부 갈등이 생기기 쉬운 달에는 거리를 두고 대화 시기를 조절하세요. 미(未)토 기운이 가정의 기반을 다지는 데 도움이 되므로 공동 목표(자산·주거·자녀)를 재정립하기 좋은 해입니다.')
      break
    case 'divorced':
      lines.push('돌싱이시므로 새 인연을 찾기보다 자신의 오행 균형을 먼저 회복하는 데 집중하세요. 올해 상생 유월에 만나는 인연은 진지한 관계로 발전할 가능성이 높습니다.')
      break
  }

  if (options.hasChildren) {
    lines.push('자녀가 있으시므로 자녀의 건강과 학업이 변동하는 시기(상극 유월)에는 세심한 관심이 필요합니다. 부모의 오행 안정이 자녀의 안정으로 이어지는 해입니다.')
  } else {
    lines.push('자녀가 없으시므로 올해는 자신의 성장과 내면 안정에 에너지를 집중하기 좋은 시기입니다. 향후 가계(家計) 확장을 고민한다면 상생 유월이 유리합니다.')
  }

  return lines.join('\n')
}

// ============================================================
// Main generator
// ============================================================

export function generateNewYearReport(
  name: string,
  result: SajuResult,
  options: NewYearOptions,
): NewYearReport {
  const totalScore = yearBaseScore(result)
  const keywords = buildKeywords(result)
  const monthly = buildMonthly(result)
  const halfYearGraph = buildHalfYearGraph(result, monthly)
  const opportunities = buildOpportunities(result, monthly)
  const risks = buildRisks(result, monthly)
  const familySection = buildFamilySection(result, name, options)

  const dm = result.dayMaster.key
  const stemRel = elementRelation(dm, YEAR_STEM_ELEMENT)
  const closingParts: string[] = []
  if (stemRel === 'sheng' || stemRel === 'sheng-rev') {
    closingParts.push(`2027 정미년은 ${name}님에게 상생의 해로, 흐름을 타면 성장이 가속되는 한 해입니다.`)
  } else if (stemRel === 'ke' || stemRel === 'ke-rev') {
    closingParts.push(`2027 정미년은 ${name}님에게 변화의 해로, 마찰을 다루는 지혜가 결과를 가릅니다.`)
  } else if (stemRel === 'same') {
    closingParts.push(`2027 정미년은 ${name}님에게 안정의 해로, 기반을 다지고 축적하는 것이 유리한 한 해입니다.`)
  } else {
    closingParts.push(`2027 정미년은 ${name}님에게 유연함이 필요한 해로, 적응력이 흐름을 결정하는 한 해입니다.`)
  }
  closingParts.push('신년운세는 경향의 지도이며 어떻게 살아갈지는 선택의 몫입니다.')
  const closing = closingParts.join(' ')

  return {
    totalScore,
    keywords,
    closing,
    halfYearGraph,
    monthly,
    opportunities,
    risks,
    familySection,
  }
}

// ============================================================
// Presentation layer — 기존 점수/월운 계산을 바꾸지 않고 표현만 재구성
// ============================================================

type StemRel = ReturnType<typeof elementRelation>

export type NewYearFlowKind = 'opportunity' | 'caution' | 'timing'
export type NewYearMonthLane = 'move' | 'check' | 'rest'
export type NewYearFieldKey = 'wealth' | 'career' | 'love' | 'people' | 'health'

export interface NewYearFlow {
  kind: NewYearFlowKind
  title: string
  what: string
  why: string
  how: string
}

export interface NewYearMonthMapLane {
  lane: NewYearMonthLane
  title: string
  months: number[]
  note: string
}

export interface NewYearMonthChapter {
  month: number
  grain: string
  point: string
  how: string
  lane: NewYearMonthLane
}

export interface NewYearTurningPoint {
  when: string
  flow: string
  feel: string
  use: string
}

export interface NewYearNarrative {
  yearSentence: string
  threeFlows: NewYearFlow[]
  turningPoint: NewYearTurningPoint
  fields: NewYearFieldChapter[]
  map: NewYearMonthMapLane[]
  months: NewYearMonthChapter[]
  remember: string[]
}

function monthPlainLabel(label: string): string {
  const parts = label.split(' — ')
  return parts[1] ?? label
}

function monthLane(score: number): NewYearMonthLane {
  if (score >= 70) return 'move'
  if (score < 55) return 'rest'
  return 'check'
}

function formatMonthList(months: number[]): string {
  if (!months.length) return ''
  if (months.length === 1) return `${months[0]}월`
  if (months.length === 2) return `${months[0]}월과 ${months[1]}월`
  return `${months.slice(0, -1).map((m) => `${m}월`).join(' ')} 그리고 ${months[months.length - 1]}월`
}

function composeYearSentence(name: string, stemRel: StemRel, branchRel: StemRel): string {
  if (stemRel === 'sheng' && (branchRel === 'ke' || branchRel === 'ke-rev')) {
    return `${name}님의 2027년은 드러난 기회를 바로 키우기보다 기반이 흔들리지 않는지 먼저 확인하는 해입니다.`
  }
  if ((stemRel === 'ke' || stemRel === 'ke-rev') && (branchRel === 'sheng' || branchRel === 'sheng-rev')) {
    return `${name}님의 2027년은 겉으로 속도를 내기보다 안에서 자리를 쌓아 가는 해입니다.`
  }
  switch (stemRel) {
    case 'sheng':
      return `${name}님의 2027년은 새로운 것을 많이 벌이기보다 지금 가진 기회를 제대로 키우는 해입니다.`
    case 'sheng-rev':
      return `${name}님의 2027년은 혼자 밀어붙이기보다 들어오는 도움을 받아 자리를 키우는 해입니다.`
    case 'ke':
      return `${name}님의 2027년은 속도를 올리기보다 마찰을 먼저 정리해야 길이 열리는 해입니다.`
    case 'ke-rev':
      return `${name}님의 2027년은 버티기보다 방향을 조금 틀어 부담을 나눠 가는 해입니다.`
    case 'same':
      return `${name}님의 2027년은 판을 넓히기보다 지금 가진 자리를 단단히 쌓는 해입니다.`
    default:
      return `${name}님의 2027년은 한 방향을 오래 붙잡기보다 길을 바꿔 가며 맞춰 가는 해입니다.`
  }
}

export function buildNewYearNarrative(
  name: string,
  result: SajuResult,
  report: NewYearReport,
  options: NewYearOptions,
): NewYearNarrative {
  const dm = result.dayMaster.key
  const stemRel = elementRelation(dm, YEAR_STEM_ELEMENT)
  const branchRel = elementRelation(dm, YEAR_BRANCH_ELEMENT)

  const scored = MONTHLY_ENERGY.map((me) => ({
    month: me.month,
    score: monthlyScore(result, me),
    energy: monthPlainLabel(me.label),
  }))

  const ranked = [...scored].sort((a, b) => b.score - a.score)
  const peak = ranked[0]
  const second = ranked[1]
  const dip = ranked[ranked.length - 1]

  let turn = scored[0]
  let turnDelta = 0
  for (let i = 1; i < scored.length; i += 1) {
    const delta = scored[i].score - scored[i - 1].score
    if (Math.abs(delta) > Math.abs(turnDelta)) {
      turn = scored[i]
      turnDelta = delta
    }
  }
  if (Math.abs(turnDelta) < 8) {
    turn = peak
    turnDelta = 0
  }

  const moveMonths = scored.filter((m) => monthLane(m.score) === 'move').map((m) => m.month)
  const checkMonths = scored.filter((m) => monthLane(m.score) === 'check').map((m) => m.month)
  const restMonths = scored.filter((m) => monthLane(m.score) === 'rest').map((m) => m.month)

  const firstHalf = report.halfYearGraph[0]
  const secondHalf = report.halfYearGraph[1]
  const laterStronger = (secondHalf?.score ?? 0) >= (firstHalf?.score ?? 0)

  const threeFlows: NewYearFlow[] = [
    {
      kind: 'opportunity',
      title: '올해 들어오는 가장 중요한 기회',
      what: `${peak.month}월 무렵에 움직임이 잘 맞는 흐름이 들어올 수 있습니다.`,
      why: `이 달은 ${peak.energy} 결이 강해지고 올해 세운과도 잘 맞물리는 시기로 나타납니다.`,
      how: '미뤄 둔 제안, 오래 준비한 일의 다음 단계 그리고 사람을 한 명 더 만나는 장면으로 체감될 수 있습니다.',
    },
    {
      kind: 'caution',
      title: '올해 특히 조심해야 할 흐름',
      what: `${dip.month}월 무렵에는 속도보다 마찰이 먼저 느껴질 수 있습니다.`,
      why: `이 달은 ${dip.energy} 결이 강해지며 무리한 확장과 겹치기 쉬운 시기입니다.`,
      how: '일정 충돌, 감정 소모 그리고 조건을 확인하기 전에 답을 주는 장면으로 나타날 수 있습니다.',
    },
    {
      kind: 'timing',
      title: '올해 놓치지 말아야 할 시기 또는 변화',
      what: laterStronger
        ? `상반기에 씨앗을 둔 일이 ${second.month}월을 지나며 형태가 드러날 수 있습니다.`
        : `${second.month}월 무렵에 상반기의 흐름을 한 번 정리하고 방향을 좁히는 변화가 올 수 있습니다.`,
      why: `이 달은 ${second.energy} 결이 두 번째로 잘 맞물리는 시기로 계산됩니다.`,
      how: '작은 성과를 확장할지 아니면 하나를 내려놓을지 선택지가 선명해지는 장면으로 체감될 수 있습니다.',
    },
  ]

  const turningRising = turnDelta >= 0
  const turningPoint: NewYearTurningPoint = {
    when: turnDelta === 0
      ? `${turn.month}월이 2027년 흐름이 가장 또렷해지는 시기로 나타납니다.`
      : `${turn.month}월 전후로 한 해의 리듬이 바뀌기 쉬운 전환점이 열립니다.`,
    flow: turningRising
      ? `${turn.energy} 결이 강해지며 움직임과 선택이 함께 빨라질 수 있습니다.`
      : `${turn.energy} 결이 강해지며 속도를 줄이고 점검해야 하는 흐름이 커질 수 있습니다.`,
    feel: turningRising
      ? '중요한 제안이 들어오거나 미뤄 둔 일이 다시 움직이는 장면으로 체감될 수 있습니다.'
      : '바쁜 일정과 감정이 한꺼번에 몰리는 장면으로 체감될 수 있습니다.',
    use: turningRising
      ? '이 시기에는 기회를 미루지 말고 조건만 확인한 뒤 한 걸음 움직이는 것이 좋습니다.'
      : '이 시기에는 큰 결정을 미루고 건강과 관계의 여유부터 되찾는 것이 좋습니다.',
  }

  const months: NewYearMonthChapter[] = scored.map((m) => {
    const lane = monthLane(m.score)
    if (lane === 'move') {
      return {
        month: m.month,
        grain: `${m.month}월은 ${m.energy} 결이 잘 맞는 달입니다.`,
        point: '미뤄 둔 연락과 작은 실행을 이 달에 두는 편이 좋습니다.',
        how: '중요한 일정은 넣되 자만해서 판을 한꺼번에 넓히지 않는 것이 좋습니다.',
        lane,
      }
    }
    if (lane === 'rest') {
      return {
        month: m.month,
        grain: `${m.month}월은 ${m.energy} 결이 무겁게 느껴지기 쉬운 달입니다.`,
        point: '큰 결정과 이동은 다음 흐름이 열리는 달로 미루는 편이 안전합니다.',
        how: '현상 유지와 휴식 그리고 말수를 줄이는 쪽이 소모를 덜 수 있습니다.',
        lane,
      }
    }
    return {
      month: m.month,
      grain: `${m.month}월은 ${m.energy} 결 안에서 속도를 조절하는 달입니다.`,
      point: '세운 계획의 조건을 다시 적어 보고 빠진 구멍을 메우는 달이 됩니다.',
      how: '급한 판단과 충동적 소비를 피하고 한 가지씩 정리하며 보내는 것이 좋습니다.',
      lane,
    }
  })

  const map: NewYearMonthMapLane[] = [
    {
      lane: 'move',
      title: '움직이기 좋은 시기',
      months: moveMonths,
      note: moveMonths.length
        ? `${formatMonthList(moveMonths)}은 실행과 제안이 잘 맞는 달로 계산됩니다.`
        : '올해는 크게 밀어붙이는 달보다 점검하는 달이 더 길게 나타납니다.',
    },
    {
      lane: 'check',
      title: '결정 전에 점검할 시기',
      months: checkMonths,
      note: checkMonths.length
        ? `${formatMonthList(checkMonths)}은 방향을 바꾸기보다 조건을 다시 보는 달이 됩니다.`
        : '올해는 중간 달보다 움직임과 휴식이 더 분명하게 갈립니다.',
    },
    {
      lane: 'rest',
      title: '무리하지 않는 것이 좋은 시기',
      months: restMonths,
      note: restMonths.length
        ? `${formatMonthList(restMonths)}은 확장보다 회복이 이득인 달로 나타납니다.`
        : '올해는 완전히 멈춰야 하는 달보다 움직임과 점검이 이어지는 해에 가깝습니다.',
    },
  ]

  const remember = [
    peak.month === dip.month
      ? '기회가 와도 바로 넓히기보다 조건을 확인하기'
      : `${peak.month}월처럼 흐름이 열리는 달에는 미루지 않고 한 걸음 움직이기`,
    '사람의 말보다 실제 행동과 후속을 보기',
    restMonths.length
      ? `${formatMonthList(restMonths.slice(0, 2))}에는 규모를 키우지 않고 리듬을 지키기`
      : '바쁜 주를 몰아넣지 말고 쉬는 날을 미리 비워 두기',
  ]

  return {
    yearSentence: composeYearSentence(name, stemRel, branchRel),
    threeFlows,
    turningPoint,
    fields: buildFieldChapters({
      name,
      result,
      options,
      stemRel,
      branchRel,
      peak,
      second,
      dip,
      moveMonths,
      checkMonths,
      restMonths,
      laterStronger,
    }),
    map,
    months,
    remember,
  }
}
