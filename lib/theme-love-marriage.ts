import {
  branchHanjaToElement,
  branchRelations,
  stemHanjaToElement,
  stemRelation,
  type BranchRelationKind,
  type DaYunEntry,
  type ElementKey,
  type Pillar,
  type SajuResult,
  type StemRelationKind,
} from '@/lib/saju'

export type TenKind = 'peer' | 'resource' | 'output' | 'officer' | 'wealth'

export type MarriageFact = {
  code: string
  label: string
}

export type SpouseStarPlace = {
  pillar: Pillar['key']
  layer: 'stem' | 'branch' | 'hidden'
  hanja: string
  revealed: boolean
}

export type LuckLink = {
  type: StemRelationKind | BranchRelationKind
  target: '일간' | '배우자궁' | '월지' | '연지' | '시지' | '대운천간' | '대운지지'
  a: string
  b: string
}

export type YearMarriageScores = {
  year: number
  age: number
  ganZhi: string
  stemKind: TenKind | null
  branchKind: TenKind | null
  dating: number
  develop: number
  consider: number
  consummate: number
  reasons: {
    dating: MarriageFact[]
    develop: MarriageFact[]
    consider: MarriageFact[]
    consummate: MarriageFact[]
  }
  links: LuckLink[]
  spouseStarOnStem: boolean
  spouseStarHiddenInBranch: boolean
}

export type YearScoreKey = 'dating' | 'develop' | 'consider' | 'consummate'

export type YearCluster = {
  key: YearScoreKey
  startYear: number
  startAge: number
  endYear: number
  endAge: number
  peakScore: number
}

export type NatalMarriageMap = {
  dayStem: string
  dayBranch: string
  monthBranch: string
  yearBranch: string
  hourBranch: string | null
  stemElements: ElementKey[]
  branchElements: ElementKey[]
  spouseStar: 'officer' | 'wealth'
  spousePalaceKinds: TenKind[]
  spouseStarPlaces: SpouseStarPlace[]
  revealed: boolean
  hiddenOnly: boolean
  starInHidden: boolean
  palaceHe: boolean
  palaceChong: boolean
  palaceXing: boolean
  palaceHai: boolean
  spousePalaceLinks: LuckLink[]
  bondConditions: MarriageFact[]
}

export type LovePhase = 'begin' | 'deepen' | 'maintain' | 'decide' | 'marry'

export type DaYunMarriageMap = {
  ganZhi: string
  startYear: number
  endYear: number
  startAge: number
  endAge: number
  stemKind: TenKind | null
  branchKind: TenKind | null
  spouseStarOnStem: boolean
  links: LuckLink[]
  facts: MarriageFact[]
}

export type LoveMarriageScan = {
  natal: NatalMarriageMap
  daYun: DaYunMarriageMap | null
  nextDaYun: DaYunMarriageMap | null
  years: YearMarriageScores[]
  datingClusters: YearCluster[]
  developClusters: YearCluster[]
  considerClusters: YearCluster[]
  consummateClusters: YearCluster[]
  strongestConsummate: YearCluster | null
  goodToMarry: YearCluster | null
  timingGap: {
    present: boolean
    facts: MarriageFact[]
  }
}

const SHENG_FROM: Record<ElementKey, ElementKey> = {
  wood: 'water',
  fire: 'wood',
  earth: 'fire',
  metal: 'earth',
  water: 'metal',
}

const KE_TO: Record<ElementKey, ElementKey> = {
  wood: 'earth',
  earth: 'water',
  water: 'fire',
  fire: 'metal',
  metal: 'wood',
}

function clamp(n: number) {
  return Math.max(0, Math.min(8, n))
}

function elToDayKind(el: ElementKey, dayEl: ElementKey): TenKind {
  if (el === dayEl) return 'peer'
  if (SHENG_FROM[dayEl] === el) return 'resource'
  if (SHENG_FROM[el] === dayEl) return 'output'
  if (KE_TO[el] === dayEl) return 'officer'
  if (KE_TO[dayEl] === el) return 'wealth'
  return 'peer'
}

function kindOfStem(hanja: string, dayEl: ElementKey): TenKind | null {
  const el = stemHanjaToElement(hanja)
  return el ? elToDayKind(el, dayEl) : null
}

function kindOfBranch(hanja: string, dayEl: ElementKey): TenKind | null {
  const el = branchHanjaToElement(hanja)
  return el ? elToDayKind(el, dayEl) : null
}

function isSpouseStar(kind: TenKind | null, gender: 'male' | 'female') {
  if (!kind) return false
  return gender === 'female' ? kind === 'officer' : kind === 'wealth'
}

function isDatingKind(kind: TenKind | null, gender: 'male' | 'female') {
  if (!kind) return false
  if (kind === 'resource' || kind === 'output') return true
  if (gender === 'female') return kind === 'wealth'
  return kind === 'officer'
}

function addFact(list: MarriageFact[], code: string, label: string) {
  if (list.some((item) => item.code === code)) return
  list.push({ code, label })
}

function pushLink(links: LuckLink[], type: LuckLink['type'], target: LuckLink['target'], a: string, b: string) {
  links.push({ type, target, a, b })
}

function collectStarPlaces(pillars: Pillar[], dayEl: ElementKey, gender: 'male' | 'female', skipHour: boolean) {
  const places: SpouseStarPlace[] = []
  pillars.forEach((pillar) => {
    if (skipHour && pillar.key === 'hour') return
    const stemKind = kindOfStem(pillar.stemHanja, dayEl)
    if (isSpouseStar(stemKind, gender)) {
      places.push({ pillar: pillar.key, layer: 'stem', hanja: pillar.stemHanja, revealed: true })
    }
    const branchKind = kindOfBranch(pillar.branchHanja, dayEl)
    if (isSpouseStar(branchKind, gender)) {
      places.push({ pillar: pillar.key, layer: 'branch', hanja: pillar.branchHanja, revealed: false })
    }
    pillar.hideGan.forEach((hanja) => {
      const hiddenKind = kindOfStem(hanja, dayEl)
      if (isSpouseStar(hiddenKind, gender)) {
        places.push({ pillar: pillar.key, layer: 'hidden', hanja, revealed: false })
      }
    })
  })
  return places
}

function natalSpouseLinks(pillars: Pillar[], spouseBranch: string, skipHour: boolean) {
  const links: LuckLink[] = []
  const mapTarget = (key: string): LuckLink['target'] | null => {
    if (key === 'year') return '연지'
    if (key === 'month') return '월지'
    if (key === 'hour') return '시지'
    return null
  }
  pillars.forEach((pillar) => {
    if (pillar.key === 'day') return
    if (skipHour && pillar.key === 'hour') return
    const target = mapTarget(pillar.key)
    if (!target) return
    branchRelations(pillar.branchHanja, spouseBranch).forEach((type) => {
      pushLink(links, type, '배우자궁', pillar.branchHanja, spouseBranch)
      pushLink(links, type, target, pillar.branchHanja, spouseBranch)
    })
    const day = pillars.find((item) => item.key === 'day')
    if (day) {
      const stemRel = stemRelation(pillar.stemHanja, day.stemHanja)
      if (stemRel) pushLink(links, stemRel, '일간', pillar.stemHanja, day.stemHanja)
    }
  })
  return links
}

function mapDaYun(
  d: DaYunEntry,
  natal: NatalMarriageMap,
  dayEl: ElementKey,
  gender: 'male' | 'female',
  dayStem: string,
): DaYunMarriageMap {
  const stemKind = kindOfStem(d.gan, dayEl)
  const branchKind = kindOfBranch(d.zhi, dayEl)
  const links: LuckLink[] = []
  const facts: MarriageFact[] = []
  const stemRel = stemRelation(d.gan, dayStem)
  if (stemRel) {
    pushLink(links, stemRel, '일간', d.gan, dayStem)
    addFact(facts, `dayun-stem-${stemRel}`, stemRel === 'he' ? '대운 천간이 일간과 합' : '대운 천간이 일간과 충')
  }
  branchRelations(d.zhi, natal.dayBranch).forEach((type) => {
    pushLink(links, type, '배우자궁', d.zhi, natal.dayBranch)
    addFact(facts, `dayun-spouse-${type}`, `대운 지지가 배우자궁과 ${type}`)
  })
  branchRelations(d.zhi, natal.monthBranch).forEach((type) => {
    pushLink(links, type, '월지', d.zhi, natal.monthBranch)
    addFact(facts, `dayun-month-${type}`, `대운 지지가 월지와 ${type}`)
  })
  const spouseStarOnStem = isSpouseStar(stemKind, gender)
  if (spouseStarOnStem) addFact(facts, 'dayun-star-stem', '대운 천간에 배우자 기운이 드러남')
  if (isSpouseStar(branchKind, gender)) addFact(facts, 'dayun-star-branch', '대운 지지에 배우자 기운이 있음')
  if (isDatingKind(stemKind, gender)) addFact(facts, 'dayun-dating-stem', '대운 천간이 만남·감정 쪽 기운')
  return {
    ganZhi: d.ganZhi,
    startYear: d.startYear,
    endYear: d.endYear,
    startAge: d.startAge,
    endAge: d.endAge,
    stemKind,
    branchKind,
    spouseStarOnStem,
    links,
    facts,
  }
}

function scoreYear(args: {
  year: number
  age: number
  ganZhi: string
  natal: NatalMarriageMap
  daYun: DaYunMarriageMap | null
  dayEl: ElementKey
  dayStem: string
  gender: 'male' | 'female'
  skipHour: boolean
  hourBranch: string | null
}): YearMarriageScores {
  const stem = args.ganZhi[0] ?? ''
  const branch = args.ganZhi[1] ?? ''
  const stemKind = kindOfStem(stem, args.dayEl)
  const branchKind = kindOfBranch(branch, args.dayEl)
  const links: LuckLink[] = []
  const reasons = {
    dating: [] as MarriageFact[],
    develop: [] as MarriageFact[],
    consider: [] as MarriageFact[],
    consummate: [] as MarriageFact[],
  }
  let dating = 0
  let develop = 0
  let consider = 0
  let consummate = 0

  const stemRel = stemRelation(stem, args.dayStem)
  if (stemRel) {
    pushLink(links, stemRel, '일간', stem, args.dayStem)
    if (stemRel === 'he') {
      dating += 1
      develop += 2
      addFact(reasons.dating, 'stem-he', '세운 천간이 일간과 합')
      addFact(reasons.develop, 'stem-he', '세운 천간이 일간과 합')
    } else {
      dating += 1
      addFact(reasons.dating, 'stem-chong', '세운 천간이 일간과 충으로 움직임이 큼')
    }
  }

  const attachBranch = (other: string, target: LuckLink['target']) => {
    branchRelations(branch, other).forEach((type) => {
      pushLink(links, type, target, branch, other)
      if (type === 'he') {
        dating += 1
        develop += 3
        consider += 2
        addFact(reasons.dating, `${target}-he`, `세운 지지가 ${target}과 육합`)
        addFact(reasons.develop, `${target}-he`, `세운 지지가 ${target}과 육합`)
        addFact(reasons.consider, `${target}-he`, `세운 지지가 ${target}과 육합`)
      } else if (type === 'sanhe') {
        dating += 1
        develop += 2
        consider += 2
        addFact(reasons.dating, `${target}-sanhe`, `세운 지지가 ${target}과 삼합`)
        addFact(reasons.develop, `${target}-sanhe`, `세운 지지가 ${target}과 삼합`)
        addFact(reasons.consider, `${target}-sanhe`, `세운 지지가 ${target}과 삼합`)
      } else if (type === 'chong') {
        dating += 2
        develop -= 1
        consummate -= 1
        addFact(reasons.dating, `${target}-chong`, `세운 지지가 ${target}과 충`)
        addFact(reasons.develop, `${target}-chong`, `세운 지지가 ${target}과 충`)
        addFact(reasons.consummate, `${target}-chong`, `세운 지지가 ${target}과 충`)
      } else if (type === 'xing' || type === 'hai' || type === 'yuanzhen') {
        develop -= 1
        addFact(reasons.develop, `${target}-${type}`, `세운 지지가 ${target}과 ${type}`)
      }
    })
  }

  attachBranch(args.natal.dayBranch, '배우자궁')
  attachBranch(args.natal.monthBranch, '월지')
  attachBranch(args.natal.yearBranch, '연지')
  if (!args.skipHour && args.hourBranch) attachBranch(args.hourBranch, '시지')

  if (args.daYun) {
    branchRelations(branch, args.daYun.ganZhi[1] ?? '').forEach((type) => {
      pushLink(links, type, '대운지지', branch, args.daYun!.ganZhi[1] ?? '')
      if (type === 'he' || type === 'sanhe') {
        develop += 1
        consider += 1
        addFact(reasons.develop, `dayun-${type}`, `세운이 대운 지지와 ${type}`)
        addFact(reasons.consider, `dayun-${type}`, `세운이 대운 지지와 ${type}`)
      }
    })
    const daStemRel = stemRelation(stem, args.daYun.ganZhi[0] ?? '')
    if (daStemRel) pushLink(links, daStemRel, '대운천간', stem, args.daYun.ganZhi[0] ?? '')
  }

  if (isDatingKind(stemKind, args.gender)) {
    dating += 2
    addFact(reasons.dating, 'stem-dating', '세운 천간이 만남·감정 움직임 쪽')
    if (stemKind === 'resource') {
      develop += 2
      addFact(reasons.develop, 'stem-resource', '세운 천간이 인성으로 관계가 깊어지기 쉬움')
    }
    if (stemKind === 'output') {
      dating += 1
      addFact(reasons.dating, 'stem-output', '세운 천간이 식상으로 밖으로 표현이 늘기 쉬움')
    }
  }

  if (stemKind === 'peer') {
    consider += 1
    addFact(reasons.consider, 'stem-peer', '세운 천간이 비겁으로 관계를 가늠하기 쉬움')
  }

  const spouseStarOnStem = isSpouseStar(stemKind, args.gender)
  const spouseStarHiddenInBranch = isSpouseStar(branchKind, args.gender)
  if (spouseStarHiddenInBranch && !spouseStarOnStem) {
    consider += 2
    consummate += 1
    addFact(reasons.consider, 'branch-star-hidden', '세운 지지에 배우자 기운이 있음')
    addFact(reasons.consummate, 'branch-star-hidden', '세운 지지에 배우자 기운이 있음')
  }

  if (spouseStarOnStem) {
    consider += 2
    consummate += 2
    addFact(reasons.consider, 'stem-star', '세운 천간에 배우자 기운이 드러남')
    addFact(reasons.consummate, 'stem-star', '세운 천간에 배우자 기운이 드러남')
    const supportHe = links.some((item) => (item.type === 'he' || item.type === 'sanhe') && (item.target === '배우자궁' || item.target === '월지'))
    const daYunHelp = Boolean(args.daYun?.spouseStarOnStem || args.daYun?.links.some((item) => item.target === '배우자궁' && (item.type === 'he' || item.type === 'sanhe')))
    const clashSpouse = links.some((item) => item.target === '배우자궁' && item.type === 'chong')
    if (supportHe) {
      develop += 1
      consider += 1
      consummate += 2
      addFact(reasons.consummate, 'star-plus-he', '배우자 기운이 드러난 해에 합이 함께 있음')
    }
    if (daYunHelp) {
      consider += 1
      consummate += 1
      addFact(reasons.consummate, 'star-plus-dayun', '대운이 배우자 자리와 맞물린 위에서 배우자 기운이 드러남')
    }
    if (clashSpouse && !supportHe) {
      consummate -= 1
      addFact(reasons.consummate, 'star-with-chong', '배우자 기운은 드러났으나 배우자궁 충이 함께 있음')
    }
  }

  if (args.daYun?.links.some((item) => item.target === '배우자궁' && (item.type === 'he' || item.type === 'sanhe'))) {
    consider += 1
    addFact(reasons.consider, 'dayun-spouse-support', '대운이 배우자궁과 합·삼합 배경')
  }

  return {
    year: args.year,
    age: args.age,
    ganZhi: args.ganZhi,
    stemKind,
    branchKind,
    dating: clamp(dating),
    develop: clamp(develop),
    consider: clamp(consider),
    consummate: clamp(consummate),
    reasons,
    links,
    spouseStarOnStem,
    spouseStarHiddenInBranch,
  }
}

function clusterScore(years: YearMarriageScores[], key: YearScoreKey, min: number): YearCluster[] {
  const clusters: YearCluster[] = []
  years.forEach((row) => {
    if (row[key] < min) return
    const last = clusters[clusters.length - 1]
    if (last && row.year === last.endYear + 1) {
      last.endYear = row.year
      last.endAge = row.age
      last.peakScore = Math.max(last.peakScore, row[key])
    } else {
      clusters.push({
        key,
        startYear: row.year,
        startAge: row.age,
        endYear: row.year,
        endAge: row.age,
        peakScore: row[key],
      })
    }
  })
  return clusters
}

function pickStrongest(clusters: YearCluster[]) {
  if (!clusters.length) return null
  return [...clusters].sort((a, b) => b.peakScore - a.peakScore || a.startYear - b.startYear)[0]
}

export function daYunCounselPhase(map: DaYunMarriageMap | null): {
  phase: LovePhase
  codes: string[]
  line: string
} {
  if (!map) {
    return {
      phase: 'maintain',
      codes: ['dayun-unknown'],
      line: '지금 십 년을 한 칸으로 단정하지 않고 관계가 실제로 남는지를 보는 때로 읽습니다.',
    }
  }
  const codes = map.facts.map((item) => item.code)
  const palaceHe = map.links.some((item) => item.target === '배우자궁' && (item.type === 'he' || item.type === 'sanhe'))
  const palaceChong = map.links.some((item) => item.target === '배우자궁' && item.type === 'chong')
  if (map.spouseStarOnStem && palaceHe) {
    return {
      phase: 'marry',
      codes: [...codes, 'phase-marry'],
      line: '결혼을 구체적으로 생각하기 쉬운 십 년입니다. 날짜를 한날로 찍는 뜻이 아니라 다음 단계를 말로 맞추기 쉽다는 뜻입니다.',
    }
  }
  if (map.spouseStarOnStem || map.stemKind === 'peer') {
    return {
      phase: 'decide',
      codes: [...codes, 'phase-decide'],
      line: '관계를 현실적으로 정리하고 다음을 말하기 쉬운 십 년입니다. 좋은 관계가 있으면 생활을 맞춰 볼 이야기가 나오기 쉽습니다.',
    }
  }
  if (map.facts.some((item) => item.code === 'dayun-dating-stem') || map.stemKind === 'output') {
    return {
      phase: 'begin',
      codes: [...codes, 'phase-begin'],
      line: '새로운 관계가 시작되기 쉬운 십 년입니다. 만남이 곧 결혼이라는 뜻은 아닙니다.',
    }
  }
  if (map.stemKind === 'resource' || palaceHe) {
    return {
      phase: 'deepen',
      codes: [...codes, 'phase-deepen'],
      line: '이미 있는 관계가 깊어지기 쉬운 십 년입니다. 새 사람을 늘리기보다 지금 곁의 태도를 확인하는 흐름입니다.',
    }
  }
  if (palaceChong) {
    return {
      phase: 'maintain',
      codes: [...codes, 'phase-maintain-clash'],
      line: '현재 관계를 유지하며 속도를 보기 쉬운 십 년입니다. 급히 밀기보다 같이 지내는 방식이 맞는지를 보면 됩니다.',
    }
  }
  return {
    phase: 'maintain',
    codes: [...codes, 'phase-maintain'],
    line: '현재 관계를 유지하며 속도를 보기 쉬운 십 년입니다. 새 인연을 억지로 늘리기보다 관계가 실제로 남는지를 보면 됩니다.',
  }
}

export function yearCounselFlags(row: YearMarriageScores | undefined) {
  if (!row) {
    return { startEasy: false, deepenEasy: false, talkMarryEasy: false, decideMarryEasy: false }
  }
  return {
    startEasy: row.dating >= 3,
    deepenEasy: row.develop >= 3,
    talkMarryEasy: row.consider >= 3,
    decideMarryEasy: row.consummate >= 3,
  }
}

function pickGoodToMarry(consider: YearCluster[], peak: YearCluster | null) {
  const before = peak ? consider.filter((item) => item.endYear < peak.startYear) : consider
  const usable = (before.length ? before : consider).filter((item) => item.peakScore >= 3)
  if (!usable.length) return null
  return [...usable].sort((a, b) => b.peakScore - a.peakScore || a.startYear - b.startYear)[0]
}

export function scanLoveMarriage(
  result: SajuResult,
  gender: 'male' | 'female',
  fromYear: number,
  untilYear: number,
  hourUnknown: boolean,
): LoveMarriageScan {
  const day = result.pillars.find((p) => p.key === 'day')
  const month = result.pillars.find((p) => p.key === 'month')
  const year = result.pillars.find((p) => p.key === 'year')
  const hour = result.pillars.find((p) => p.key === 'hour')
  const dayEl = result.dayMaster.key
  const dayStem = day?.stemHanja ?? result.dayMasterStem
  const dayBranch = day?.branchHanja ?? ''
  const places = collectStarPlaces(result.pillars, dayEl, gender, hourUnknown)
  const revealed = places.some((item) => item.revealed)
  const hiddenOnly = places.length > 0 && !revealed
  const spousePalaceKinds = [
    kindOfBranch(dayBranch, dayEl),
    ...(day?.hideGan.map((hanja) => kindOfStem(hanja, dayEl)) ?? []),
  ].filter((item): item is TenKind => Boolean(item))
  const bondConditions: MarriageFact[] = []
  if (revealed) addFact(bondConditions, 'star-revealed', '원국 천간에 배우자 기운이 드러나 있음')
  if (hiddenOnly) addFact(bondConditions, 'star-hidden', '배우자 기운이 지장간에 숨어 있음')
  if (!places.length) addFact(bondConditions, 'star-none', '원국에서 배우자 기운이 뚜렷하지 않음')
  if (places.some((item) => item.pillar === 'month' && item.layer !== 'stem')) {
    addFact(bondConditions, 'star-in-month', '월지에 배우자 기운이 있음')
  }
  if (places.some((item) => item.pillar === 'day')) {
    addFact(bondConditions, 'star-in-spouse-palace', '배우자궁에 배우자 기운이 있음')
  } else {
    addFact(bondConditions, 'star-not-in-spouse-palace', '배우자궁에는 배우자 기운이 없음')
  }
  const palaceLinks = natalSpouseLinks(result.pillars, dayBranch, hourUnknown)
  const palaceHe = palaceLinks.some((item) => item.target === '배우자궁' && (item.type === 'he' || item.type === 'sanhe'))
  const palaceChong = palaceLinks.some((item) => item.target === '배우자궁' && item.type === 'chong')
  const palaceXing = palaceLinks.some((item) => item.target === '배우자궁' && item.type === 'xing')
  const palaceHai = palaceLinks.some((item) => item.target === '배우자궁' && (item.type === 'hai' || item.type === 'yuanzhen'))
  const natal: NatalMarriageMap = {
    dayStem,
    dayBranch,
    monthBranch: month?.branchHanja ?? '',
    yearBranch: year?.branchHanja ?? '',
    hourBranch: hourUnknown ? null : hour?.branchHanja ?? null,
    stemElements: result.pillars
      .filter((pillar) => !(hourUnknown && pillar.key === 'hour'))
      .map((pillar) => pillar.stemElement.key),
    branchElements: result.pillars
      .filter((pillar) => !(hourUnknown && pillar.key === 'hour'))
      .map((pillar) => pillar.branchElement.key),
    spouseStar: gender === 'female' ? 'officer' : 'wealth',
    spousePalaceKinds,
    spouseStarPlaces: places,
    revealed,
    hiddenOnly,
    starInHidden: places.some((item) => item.layer === 'hidden' || item.layer === 'branch'),
    palaceHe,
    palaceChong,
    palaceXing,
    palaceHai,
    spousePalaceLinks: palaceLinks,
    bondConditions,
  }

  natal.spousePalaceLinks.forEach((link) => {
    if (link.target === '배우자궁') {
      addFact(bondConditions, `natal-spouse-${link.type}`, `원국에서 배우자궁과 ${link.type} 관계가 있음`)
    }
  })

  const current = result.currentDaYunIndex >= 0 ? result.daYun[result.currentDaYunIndex] ?? null : null
  const upcoming = result.daYun.filter((_, i) => i > result.currentDaYunIndex)
  const daYun = current ? mapDaYun(current, natal, dayEl, gender, dayStem) : null
  const nextDaYun = upcoming[0] ? mapDaYun(upcoming[0], natal, dayEl, gender, dayStem) : null

  const piles = [...(current ? [current] : []), ...upcoming]
  const seen = new Set<number>()
  const years: YearMarriageScores[] = []
  piles.forEach((d) => {
    const mapped = mapDaYun(d, natal, dayEl, gender, dayStem)
    d.liuNian.forEach((n) => {
      if (n.year < fromYear || n.year > untilYear || seen.has(n.year)) return
      seen.add(n.year)
      years.push(
        scoreYear({
          year: n.year,
          age: n.age,
          ganZhi: n.ganZhi,
          natal,
          daYun: mapped,
          dayEl,
          dayStem,
          gender,
          skipHour: hourUnknown,
          hourBranch: natal.hourBranch,
        }),
      )
    })
  })
  years.sort((a, b) => a.year - b.year)

  const datingClusters = clusterScore(years, 'dating', 3)
  const developClusters = clusterScore(years, 'develop', 3)
  const considerClusters = clusterScore(years, 'consider', 3)
  const consummateClusters = clusterScore(years, 'consummate', 3)
  const strongestConsummate = pickStrongest(consummateClusters)
  const goodToMarry = pickGoodToMarry(considerClusters, strongestConsummate)

  const early = years.filter((row) => !strongestConsummate || row.year < strongestConsummate.startYear)
  const earlyDate = early.reduce((sum, row) => sum + row.dating + row.develop, 0)
  const earlyMarry = early.reduce((sum, row) => sum + row.consider + row.consummate, 0)
  const timingGap = {
    present: Boolean(strongestConsummate && early.length >= 3 && earlyDate > earlyMarry),
    facts: [] as MarriageFact[],
  }
  if (timingGap.present) {
    if (natal.hiddenOnly) addFact(timingGap.facts, 'gap-hidden-star', '배우자 기운이 숨어 있어 결정이 겉으로 늦게 나타남')
    if (daYun && !daYun.spouseStarOnStem) addFact(timingGap.facts, 'gap-dayun', '현재 대운 천간에 배우자 기운이 없음')
    addFact(timingGap.facts, 'gap-order', '앞선 해는 만남·관계 점수가 높고 혼인 성사 점수는 뒤에 모임')
  }

  return {
    natal,
    daYun,
    nextDaYun,
    years,
    datingClusters,
    developClusters,
    considerClusters,
    consummateClusters,
    strongestConsummate,
    goodToMarry,
    timingGap,
  }
}

export function clusterToRange(cluster: YearCluster | null) {
  if (!cluster) return null
  return {
    startYear: cluster.startYear,
    startAge: cluster.startAge,
    endYear: cluster.endYear,
    endAge: cluster.endAge,
  }
}
