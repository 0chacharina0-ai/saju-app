import * as LunarNS from 'lunar-javascript'
import { type DaYunEntry, type Interaction, type Pillar, type SajuResult } from '@/lib/saju'
import { displayShiShen } from '@/lib/text-utils'

const STEM_SET = new Set(['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'])

const PILLAR_NAME: Record<string, string> = {
  year: '연주',
  month: '월주',
  day: '일주',
  hour: '시주',
}

const PILLAR_KEY_FROM_NAME: Record<string, string> = {
  연주: 'year',
  월주: 'month',
  일주: 'day',
  시주: 'hour',
}

const LINK_TYPES = new Set([
  '천간합',
  '천간충',
  '지지육합',
  '지지충',
  '지지형',
  '지지해',
  '원진',
  '지지삼합',
])

export type GodFamily = 'wealth' | 'output' | 'peer' | 'officer' | 'resource' | 'daymaster' | 'other'

export type GodHit = {
  pillarKey: string
  pillarName: string
  place: 'stem' | 'hidden'
  raw: string
  label: string
  family: GodFamily
}

export type WealthLink = {
  type: string
  pillarNames: string[]
  reason: 'day-stem' | 'wealth-stem' | 'wealth-hidden'
  clash: boolean
  combine: boolean
}

export type LuckStemRead = {
  ganZhi: string
  gan: string
  raw: string
  label: string
  family: GodFamily
}

function shiShenTable(): Record<string, string> {
  const mod = LunarNS as unknown as {
    LunarUtil?: { SHI_SHEN: Record<string, string> }
    default?: { LunarUtil?: { SHI_SHEN: Record<string, string> } }
  }
  const table = mod.LunarUtil?.SHI_SHEN ?? mod.default?.LunarUtil?.SHI_SHEN
  if (!table) return {}
  return table
}

export function stemShiShen(dayStem: string, otherStem: string): string {
  if (!dayStem || !otherStem) return ''
  return shiShenTable()[`${dayStem}${otherStem}`] ?? ''
}

export function ganFromGanZhi(ganZhi: string | undefined): string {
  const gan = ganZhi?.trim().charAt(0) ?? ''
  return STEM_SET.has(gan) ? gan : ''
}

export function readLuckStem(dayStem: string, ganZhi: string | undefined): LuckStemRead | null {
  const gan = ganFromGanZhi(ganZhi)
  if (!gan || !ganZhi) return null
  const raw = stemShiShen(dayStem, gan)
  if (!raw) return null
  return {
    ganZhi,
    gan,
    raw,
    label: displayShiShen(raw),
    family: familyOf(raw),
  }
}

export function familyOf(raw: string): GodFamily {
  if (!raw) return 'other'
  if (/日主|일간/.test(raw)) return 'daymaster'
  if (/겁재|劫财|劫財/.test(raw)) return 'peer'
  if (/비견|比肩/.test(raw)) return 'peer'
  if (/정재|正财|正財/.test(raw)) return 'wealth'
  if (/편재|偏财|偏財/.test(raw)) return 'wealth'
  if ((/재|财|財/.test(raw)) && !/겁|劫/.test(raw)) return 'wealth'
  if (/식신|食神/.test(raw)) return 'output'
  if (/상관|伤官|傷官/.test(raw)) return 'output'
  if (/정관|정인|편관|편인|七杀|七殺|偏官|正官|偏印|正印/.test(raw)) {
    if (/인|印/.test(raw)) return 'resource'
    return 'officer'
  }
  return 'other'
}

function isWealthRaw(raw: string) {
  return familyOf(raw) === 'wealth'
}

function collectHits(pillar: Pillar): GodHit[] {
  const pillarKey = pillar.key
  const pillarName = PILLAR_NAME[pillarKey] ?? pillar.name
  const hits: GodHit[] = []
  if (pillar.shiShenGan) {
    hits.push({
      pillarKey,
      pillarName,
      place: 'stem',
      raw: pillar.shiShenGan,
      label: displayShiShen(pillar.shiShenGan),
      family: familyOf(pillar.shiShenGan),
    })
  }
  for (let i = 0; i < pillar.shiShenZhi.length; i++) {
    const raw = pillar.shiShenZhi[i]
    if (!raw) continue
    hits.push({
      pillarKey,
      pillarName,
      place: 'hidden',
      raw,
      label: displayShiShen(raw),
      family: familyOf(raw),
    })
  }
  return hits
}

function pillarByName(result: SajuResult, name: string) {
  const key = PILLAR_KEY_FROM_NAME[name]
  return result.pillars.find((p) => p.key === key)
}

function isStemRelation(type: string) {
  return type === '천간합' || type === '천간충'
}

function isZhiRelation(type: string) {
  return type === '지지육합' || type === '지지충' || type === '지지형' || type === '지지해' || type === '원진' || type === '지지삼합'
}

function linkWealth(result: SajuResult, item: Interaction, hourUnknown: boolean): WealthLink | null {
  if (!LINK_TYPES.has(item.type)) return null
  const names = item.pillars.filter((name) => {
    if (hourUnknown && name === '시주') return false
    return Boolean(PILLAR_KEY_FROM_NAME[name])
  })
  if (names.length < 2 && item.type !== '지지삼합') return null
  if (names.length < 2) return null

  let reason: WealthLink['reason'] | null = null
  if (isStemRelation(item.type) && names.includes('일주')) {
    reason = 'day-stem'
  }
  for (const name of names) {
    const pillar = pillarByName(result, name)
    if (!pillar) continue
    if (isStemRelation(item.type) && isWealthRaw(pillar.shiShenGan)) {
      reason = 'wealth-stem'
      break
    }
    if (isZhiRelation(item.type) && pillar.shiShenZhi.some(isWealthRaw)) {
      reason = 'wealth-hidden'
      break
    }
  }
  if (!reason) return null
  return {
    type: item.type,
    pillarNames: names,
    reason,
    clash: /충|형|해|원진/.test(item.type),
    combine: /합/.test(item.type),
  }
}

function currentDaYun(result: SajuResult) {
  if (result.currentDaYunIndex < 0) return null
  return result.daYun[result.currentDaYunIndex] ?? null
}

function currentLiuNian(result: SajuResult) {
  const daYun = currentDaYun(result)
  if (!daYun || result.currentLiuNianIndex < 0) return null
  return daYun.liuNian[result.currentLiuNianIndex] ?? null
}

export type WealthScan = {
  dayStem: string
  dayStemKr: string
  hourUnknown: boolean
  hits: GodHit[]
  visibleHits: GodHit[]
  wealthHits: GodHit[]
  outputHits: GodHit[]
  peerHits: GodHit[]
  officerHits: GodHit[]
  resourceHits: GodHit[]
  zhengCai: GodHit[]
  pianCai: GodHit[]
  stemWealth: GodHit[]
  hiddenWealth: GodHit[]
  wealthPillarKeys: string[]
  wealthLinks: WealthLink[]
  clashLinks: WealthLink[]
  combineLinks: WealthLink[]
  unrelatedHeChong: number
  nowDaYun: DaYunEntry | null
  nowLuck: LuckStemRead | null
  nowLuckFamilyInNatal: boolean
  nowLuckLabelInNatal: boolean
  yearLuck: LuckStemRead | null
  yearLuckSameAsDaYun: boolean
  yearLuckFamilyInNatal: boolean
  year: number | null
  monthLucks: { month: number; luck: LuckStemRead }[]
  upcoming: { daYun: DaYunEntry; luck: LuckStemRead | null }[]
}

export function scanWealth(result: SajuResult, hourUnknown: boolean): WealthScan {
  const allHits = result.pillars.flatMap(collectHits)
  const visibleHits = allHits.filter((hit) => !(hourUnknown && hit.pillarKey === 'hour'))
  const wealthHits = visibleHits.filter((hit) => hit.family === 'wealth')
  const outputHits = visibleHits.filter((hit) => hit.family === 'output')
  const peerHits = visibleHits.filter((hit) => hit.family === 'peer')
  const officerHits = visibleHits.filter((hit) => hit.family === 'officer')
  const resourceHits = visibleHits.filter((hit) => hit.family === 'resource')
  const zhengCai = wealthHits.filter((hit) => /정재|正财|正財/.test(hit.raw))
  const pianCai = wealthHits.filter((hit) => /편재|偏财|偏財/.test(hit.raw))
  const stemWealth = wealthHits.filter((hit) => hit.place === 'stem')
  const hiddenWealth = wealthHits.filter((hit) => hit.place === 'hidden')
  const wealthPillarKeys = [...new Set(wealthHits.map((hit) => hit.pillarKey))]

  const wealthLinks: WealthLink[] = []
  let unrelatedHeChong = 0
  for (const item of result.interactions) {
    if (!LINK_TYPES.has(item.type)) continue
    const linked = linkWealth(result, item, hourUnknown)
    if (linked) wealthLinks.push(linked)
    else unrelatedHeChong += 1
  }

  const nowDaYun = currentDaYun(result)
  const seun = currentLiuNian(result)
  const dayStem = result.dayMasterStem
  const nowLuck = nowDaYun ? readLuckStem(dayStem, nowDaYun.ganZhi) : null
  const yearLuck = seun ? readLuckStem(dayStem, seun.ganZhi) : null
  const upcoming = result.daYun
    .filter((_, i) => i > result.currentDaYunIndex)
    .slice(0, 4)
    .map((daYun) => ({ daYun, luck: readLuckStem(dayStem, daYun.ganZhi) }))

  const monthLucks: { month: number; luck: LuckStemRead }[] = []
  for (const item of result.currentLiuYue) {
    const luck = readLuckStem(dayStem, item.ganZhi)
    if (luck) monthLucks.push({ month: item.month, luck })
  }

  return {
    dayStem,
    dayStemKr: result.dayMasterStemKr,
    hourUnknown,
    hits: allHits,
    visibleHits,
    wealthHits,
    outputHits,
    peerHits,
    officerHits,
    resourceHits,
    zhengCai,
    pianCai,
    stemWealth,
    hiddenWealth,
    wealthPillarKeys,
    wealthLinks,
    clashLinks: wealthLinks.filter((item) => item.clash),
    combineLinks: wealthLinks.filter((item) => item.combine),
    unrelatedHeChong,
    nowDaYun,
    nowLuck,
    nowLuckFamilyInNatal: Boolean(nowLuck && visibleHits.some((hit) => hit.family === nowLuck.family)),
    nowLuckLabelInNatal: Boolean(nowLuck && visibleHits.some((hit) => hit.label === nowLuck.label)),
    yearLuck,
    yearLuckSameAsDaYun: Boolean(nowLuck && yearLuck && nowLuck.label === yearLuck.label),
    yearLuckFamilyInNatal: Boolean(yearLuck && visibleHits.some((hit) => hit.family === yearLuck.family)),
    year: seun?.year ?? null,
    monthLucks,
    upcoming,
  }
}

export function outlineWealth(scan: WealthScan) {
  const keysOf = (hits: GodHit[]) => [...new Set(hits.map((hit) => hit.pillarKey))]
  const zhengKeys = keysOf(scan.zhengCai)
  const pianKeys = keysOf(scan.pianCai)
  const outputKeys = keysOf(scan.outputHits)
  const peerKeys = keysOf(scan.peerHits)
  return {
    zhengKeys,
    pianKeys,
    outputKeys,
    peerKeys,
    workWithMoneyKeys: scan.wealthPillarKeys.filter((key) => outputKeys.includes(key)),
    peerWithMoneyKeys: scan.wealthPillarKeys.filter((key) => peerKeys.includes(key)),
    peerApartKeys: peerKeys.filter((key) => !scan.wealthPillarKeys.includes(key)),
    outputApartKeys: outputKeys.filter((key) => !scan.wealthPillarKeys.includes(key)),
    wealthApartKeys: scan.wealthPillarKeys.filter((key) => !outputKeys.includes(key)),
  }
}

export type HitPlaceKind = 'stem' | 'hidden' | 'both' | 'none'
export type SamePillarLayer = 'stem' | 'hidden' | 'split'

export function hitsOnPillar(hits: GodHit[], key: string) {
  return hits.filter((hit) => hit.pillarKey === key)
}

export function placeKind(hits: GodHit[]): HitPlaceKind {
  const stem = hits.some((hit) => hit.place === 'stem')
  const hidden = hits.some((hit) => hit.place === 'hidden')
  if (stem && hidden) return 'both'
  if (stem) return 'stem'
  if (hidden) return 'hidden'
  return 'none'
}

export function samePillarWorkWealthLayer(
  outputHits: GodHit[],
  wealthHits: GodHit[],
  key: string,
): SamePillarLayer | null {
  const output = hitsOnPillar(outputHits, key)
  const wealth = hitsOnPillar(wealthHits, key)
  if (!output.length || !wealth.length) return null
  const outputPlace = placeKind(output)
  const wealthPlace = placeKind(wealth)
  const outputStem = outputPlace === 'stem' || outputPlace === 'both'
  const wealthStem = wealthPlace === 'stem' || wealthPlace === 'both'
  if (outputStem && wealthStem) return 'stem'
  if (!outputStem && !wealthStem) return 'hidden'
  return 'split'
}

function hitsOnKeys(hits: GodHit[], keys: string[]) {
  return hits.filter((hit) => keys.includes(hit.pillarKey))
}

function hasLabel(hits: GodHit[], pattern: RegExp) {
  return hits.some((hit) => pattern.test(hit.label) || pattern.test(hit.raw))
}

export type WealthStructure = ReturnType<typeof readWealthStructure>

export function readWealthStructure(scan: WealthScan) {
  const outline = outlineWealth(scan)
  const regularOutput = hitsOnKeys(scan.outputHits, outline.zhengKeys)
  const variableOutput = hitsOnKeys(scan.outputHits, outline.pianKeys)
  const regularPeer = hitsOnKeys(scan.peerHits, outline.zhengKeys)
  const variablePeer = hitsOnKeys(scan.peerHits, outline.pianKeys)
  const moneyPeer = hitsOnKeys(scan.peerHits, outline.peerWithMoneyKeys)
  const outputLabels = [...new Set(scan.outputHits.map((hit) => hit.label))]
  return {
    ...outline,
    hasRegular: outline.zhengKeys.length > 0,
    hasVariable: outline.pianKeys.length > 0,
    hasWork: outline.outputKeys.length > 0,
    hasPeer: outline.peerKeys.length > 0,
    hasWealth: scan.wealthHits.length > 0,
    wealthVisible: scan.stemWealth.length > 0,
    wealthHidden: scan.hiddenWealth.length > 0,
    workCreates: outputLabels.some((label) => label.includes('식신')),
    workChanges: outputLabels.some((label) => label.includes('상관')),
    samePillarBoth: outline.zhengKeys.some((key) => outline.pianKeys.includes(key)),
    regularHeavier: outline.zhengKeys.length > outline.pianKeys.length,
    variableHeavier: outline.pianKeys.length > outline.zhengKeys.length,
    regularCreates: hasLabel(regularOutput, /식신|食神/),
    regularChanges: hasLabel(regularOutput, /상관|伤官|傷官/),
    variableCreates: hasLabel(variableOutput, /식신|食神/),
    variableChanges: hasLabel(variableOutput, /상관|伤官|傷官/),
    regularRob: hasLabel(regularPeer, /겁재|劫财|劫財/),
    regularShare: hasLabel(regularPeer, /비견|比肩/),
    variableRob: hasLabel(variablePeer, /겁재|劫财|劫財/),
    variableShare: hasLabel(variablePeer, /비견|比肩/),
    moneyRob: hasLabel(moneyPeer, /겁재|劫财|劫財/),
    moneyShare: hasLabel(moneyPeer, /비견|比肩/),
    hourUnknown: scan.hourUnknown,
  }
}

export function placeLabel(place: 'stem' | 'hidden') {
  return place === 'stem' ? '천간' : '지장간'
}

export function describeHits(hits: GodHit[]) {
  if (!hits.length) return ''
  const lines = hits
    .map((hit) => `${hit.pillarName} ${placeLabel(hit.place)}의 ${hit.label}`)
    .filter((item, index, list) => list.indexOf(item) === index)
  return joinKr(lines)
}

export function describeHitLabels(hits: GodHit[]) {
  if (!hits.length) return ''
  return joinKr([...new Set(hits.map((hit) => hit.label))])
}

export function joinKr(items: string[]) {
  const list = items.filter(Boolean)
  if (list.length === 0) return ''
  if (list.length === 1) return list[0]
  if (list.length === 2) return `${list[0]} 그리고 ${list[1]}`
  return `${list.slice(0, -1).join(', ')} 그리고 ${list[list.length - 1]}`
}
