import { ELEMENTS, type ElementKey, type Pillar, type SajuResult } from '@/lib/saju'
import type { ThemeKey, ThemeReport } from '@/lib/theme-report'
import {
  hitsOnPillar,
  joinKr,
  readWealthStructure,
  samePillarWorkWealthLayer,
  scanWealth,
  type GodHit,
  type LuckStemRead,
  type WealthLink,
} from '@/lib/theme-wealth-scan'
import { displayGanZhi, withEulReul, withEuroRo, withGwaWa, withIGa } from '@/lib/text-utils'

export type ThemeDeepVisual =
  | {
      kind: 'facts'
      items: { label: string; value: string }[]
    }
  | {
      kind: 'bars'
      items: { label: string; value: number; color: string; tone: string }[]
    }
  | {
      kind: 'portrait'
      src: string
      caption: string
      alt: string
    }

export type ThemeDeepPage = {
  page: number
  title: string
  summary: string
  body: string[]
  highlights?: string[]
  actions?: string[]
  visual?: ThemeDeepVisual
}

export type ThemeDeepReport = {
  themeKey: ThemeKey
  name: string
  pages: ThemeDeepPage[]
  classic?: ThemeReport
  timeStandard?: 'kst' | 'lmt'
  ziHourBoundary?: boolean
  hourUnknown?: boolean
}

const STEM_ATTITUDE: Record<
  string,
  { stance: string; trad: string; decide: string; well: string; excess: string }
> = {
  갑: {
    stance: '큰 방향이 정해지면 세부 금액보다 다음 일을 먼저 밀고 가려는 쪽으로 읽힙니다',
    trad: '전통에서는 갑을 곧게 뻗어 나가는 글자로 봅니다',
    decide: '돈을 정할 때도 조항을 한 줄씩 읽기 전에 이 일이 다음에 무엇을 여는지를 먼저 보려는 쪽으로 기울기 쉽습니다',
    well: '방향이 분명하면 결정을 오래 붙들지 않는 편이 이 글자의 쓰임에 가깝습니다',
    excess: '조건이 정리되기 전에 혼자 결론을 내면 금액을 나중에 고치게 되기 쉽습니다',
  },
  을: {
    stance: '상대와 자리를 맞춘 뒤에야 값을 꺼내려는 쪽으로 읽힙니다',
    trad: '전통에서는 을을 혼자 밀기보다 곁을 기대어 자라는 글자로 봅니다',
    decide: '값을 바로 말하기보다 상대의 말을 들은 뒤에 조건을 꺼내려는 쪽으로 기울기 쉽습니다',
    well: '상대의 속도에 맞춰 조건을 나누면 거래가 덜 끊기는 쪽으로 읽힙니다',
    excess: '불편한 조건을 참아 두면 정산이 늦어지고 나중에 한 번에 거리를 두기 쉽습니다',
  },
  병: {
    stance: '드러난 성과가 보여야 마음이 움직이는 쪽으로 읽힙니다',
    trad: '전통에서는 병을 밝게 드러내는 글자로 봅니다',
    decide: '눈에 보이는 일부터 손을 대고 들어온 돈과 나간 돈의 정리는 뒤로 미루는 쪽으로 기울기 쉽습니다',
    well: '성과가 보이면 일을 빠르게 붙이는 편이 이 글자의 쓰임에 가깝습니다',
    excess: '보이는 일만 쫓으면 입금과 세금 정리를 같은 목록에 올려 두지 못하게 됩니다',
  },
  정: {
    stance: '한 가지에 오래 붙어 완성도를 올린 뒤에 값을 정하려는 쪽으로 읽힙니다',
    trad: '전통에서는 정을 한곳에 오래 머무는 불로 봅니다',
    decide: '청구 시점을 정하기 전에 완성도를 더 올리려다 결정이 늦어지기 쉽습니다',
    well: '한 일을 끝까지 마치고 값을 정하면 신뢰가 쌓이기 쉽습니다',
    excess: '완성도를 이유로 청구를 미루면 현금이 늦게 돕니다',
  },
  무: {
    stance: '기반이 보이기 전에는 큰돈을 움직이지 않으려는 쪽으로 읽힙니다',
    trad: '전통에서는 무를 두터운 땅처럼 바탕이 잡힌 뒤에 움직이는 글자로 봅니다',
    decide: '신뢰가 숫자로 보이기 전에 큰 지출을 미루는 쪽으로 기울기 쉽습니다',
    well: '확인할 것을 확인한 뒤 움직이면 한 번 정한 조건이 잘 흔들리지 않습니다',
    excess: '확신이 생길 때까지 실행을 미루면 시기를 놓치기 쉽습니다',
  },
  기: {
    stance: '쓸 곳과 남길 곳을 가른 뒤에 움직이려는 쪽으로 읽힙니다',
    trad: '전통에서는 기를 밭을 나누고 가꾸는 글자로 봅니다',
    decide: '큰 지출 앞에서 항목을 나누어 보려는 쪽으로 기울기 쉽습니다',
    well: '어디에 얼마를 쓸지를 먼저 나누어 보면 조건이 흐려지지 않습니다',
    excess: '나누기만 하고 결정을 미루면 실행이 늦어지기 쉽습니다',
  },
  경: {
    stance: '숫자와 조건이 보이면 빠르게 결론을 내려는 쪽으로 읽힙니다',
    trad: '전통에서는 경을 쇠처럼 자르고 끊는 글자로 봅니다',
    decide: '애매한 조건을 오래 두지 않고 계약을 끝내려는 쪽으로 기울기 쉽습니다',
    well: '조건이 분명하면 일이 늘어지지 않습니다',
    excess: '빨리 닫으려다 예외 조항을 건너뛰기 쉽습니다',
  },
  신: {
    stance: '값어치와 품질을 가린 뒤에 일을 받아들이려는 쪽으로 읽힙니다',
    trad: '전통에서는 신을 다듬고 고르는 글자로 봅니다',
    decide: '기준이 흔들리면 고르기를 멈추거나 비교가 길어지기 쉽습니다',
    well: '기준이 서 있으면 값어치가 낮은 일을 덜 받아들이기 쉽습니다',
    excess: '비교가 길어지면 수입 시점이 밀립니다',
  },
  임: {
    stance: '사람과 정보가 오가는 자리에서 일이 붙는 쪽으로 읽힙니다',
    trad: '전통에서는 임을 큰물이 흘러 연결을 만드는 글자로 봅니다',
    decide: '들어온 돈을 한곳에 두기보다 다음 연결과 다음 일을 보려는 쪽으로 기울기 쉽습니다',
    well: '소개와 정보가 오가면 일이 끊기지 않는 쪽으로 읽힙니다',
    excess: '연결만 늘리고 정산을 미루면 돈이 어디에 있는지 흐려집니다',
  },
  계: {
    stance: '정보를 모은 뒤에 조용히 자리를 잡으려는 쪽으로 읽힙니다',
    trad: '전통에서는 계를 드러내기보다 스며들어 살피는 글자로 봅니다',
    decide: '확신이 생길 때까지 실행을 미루다 타이밍이 지나기 쉽습니다',
    well: '필요한 정보를 모은 뒤의 작은 실행은 실수가 적습니다',
    excess: '조사가 길어지면 실행이 없어질 수 있습니다',
  },
}

const PALACE_BY_NAME: Record<string, string> = {
  연주: 'year',
  월주: 'month',
  일주: 'day',
  시주: 'hour',
}

const PALACE: Record<string, { name: string; meaning: string; wealth: string }> = {
  year: {
    name: '연주',
    meaning: '초년과 주변 배경',
    wealth: '재물에 해당하는 기운이 초년이나 주변 배경과 연결되어 읽힙니다',
  },
  month: {
    name: '월주',
    meaning: '사회생활과 맡은 역할',
    wealth: '사회생활에서 맡은 역할과 보수가 맞물려 읽힙니다',
  },
  day: {
    name: '일주',
    meaning: '나 자신과 가까운 관계',
    wealth: '나와 가까운 관계에서 오가는 보수가 중요하게 읽힙니다',
  },
  hour: {
    name: '시주',
    meaning: '일이 끝난 뒤의 결과',
    wealth: '일이 끝난 뒤에 보수가 어떻게 붙는지를 참고합니다',
  },
}

function lifeArea(key: string) {
  return PALACE[key]?.meaning ?? ''
}

function areasOf(keys: string[]) {
  return joinKr([...new Set(keys.map(lifeArea).filter(Boolean))])
}

const KE: Record<ElementKey, ElementKey> = {
  wood: 'earth',
  fire: 'metal',
  earth: 'water',
  metal: 'wood',
  water: 'fire',
}

function emptyElementCounts(): Record<ElementKey, number> {
  return { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 }
}

function countVisibleStemBranch(pillars: Pillar[], skipHour: boolean) {
  const counts = emptyElementCounts()
  let letters = 0
  for (const pillar of pillars) {
    if (skipHour && pillar.key === 'hour') continue
    counts[pillar.stemElement.key]++
    counts[pillar.branchElement.key]++
    letters += 2
  }
  return { counts, letters }
}

function pillarCombo(pillar: Pillar) {
  return `${pillar.stemKr}${pillar.branchKr}`
}

function uniqueLabels(hits: GodHit[]) {
  return [...new Set(hits.map((hit) => hit.label))]
}

function hitsOn(hits: GodHit[], key: string) {
  return hits.filter((hit) => hit.pillarKey === key)
}

function pillarName(key: string) {
  return PALACE[key]?.name ?? key
}

function elementTone(count: number, max: number, min: number, tiedMax: boolean) {
  if (count <= 0) return '없음'
  if (count === max && count === min) return `${count}개`
  if (count === max && tiedMax) return `공동 ${count}개`
  if (count === max) return `가장 많음 ${count}개`
  if (count === min) return `가장 적음 ${count}개`
  return `${count}개`
}

function luckTheme(luck: LuckStemRead) {
  switch (luck.family) {
    case 'wealth':
      return luck.label === '정재' ? '정재 곧 반복되는 보수' : '편재 곧 기회에 따라 움직이는 재물'
    case 'output':
      return luck.label === '식신' ? '결과를 만들어 냄' : '하던 방식을 바꿈'
    case 'peer':
      return luck.label === '겁재' ? '역할과 몫을 나눔' : '스스로 서는 힘'
    case 'officer':
      return luck.label === '편관' ? '압박 있는 책임' : '드러난 책임과 규칙'
    case 'resource':
      return luck.label === '편인' ? '혼자 파고드는 배움' : '배움과 지원'
    default:
      return '그 시기의 주제'
  }
}

function luckTrad(luck: LuckStemRead) {
  switch (luck.family) {
    case 'wealth':
      return luck.label === '정재'
        ? '전통에서는 이 십 년을 조건이 비교적 고정된 보수가 주제로 오르는 시기로 읽습니다'
        : '전통에서는 이 십 년을 기회에 따라 움직이는 재물이 주제로 오르는 시기로 읽습니다'
    case 'output':
      return luck.label === '식신'
        ? '전통에서는 이 십 년을 결과를 만들어 내는 활동이 주제로 오르는 시기로 읽습니다'
        : '전통에서는 이 십 년을 하던 방식을 바꾸는 일이 주제로 오르는 시기로 읽습니다'
    case 'peer':
      return luck.label === '겁재'
        ? '전통에서는 이 십 년을 역할과 몫을 나누는 일이 주제로 오르는 시기로 읽습니다'
        : '전통에서는 이 십 년을 스스로 서는 힘이 주제로 오르는 시기로 읽습니다'
    case 'officer':
      return luck.label === '편관'
        ? '전통에서는 이 십 년을 압박 있는 책임이 주제로 오르는 시기로 읽습니다'
        : '전통에서는 이 십 년을 드러난 책임과 규칙이 주제로 오르는 시기로 읽습니다'
    case 'resource':
      return luck.label === '편인'
        ? '전통에서는 이 십 년을 혼자 파고드는 배움이 주제로 오르는 시기로 읽습니다'
        : '전통에서는 이 십 년을 배움과 지원이 주제로 오르는 시기로 읽습니다'
    default:
      return `전통에서는 이 십 년을 ${luckTheme(luck)}이 주제로 오르는 시기로 읽습니다`
  }
}

function natalKeysForLabel(scan: ReturnType<typeof scanWealth>, label: string) {
  return [...new Set(scan.visibleHits.filter((hit) => hit.label === label).map((hit) => hit.pillarKey))]
}

function natalLuckHook(
  scan: ReturnType<typeof scanWealth>,
  luck: LuckStemRead,
  hasNatalWealth: boolean,
) {
  const sameKeys = natalKeysForLabel(scan, luck.label)
  if (luck.family === 'wealth' && !hasNatalWealth) {
    return `원국에는 정재와 편재가 없습니다. 원국에 없던 보수가 이 십 년으로 옮겨 가거나 쌓인다고 보지 않습니다`
  }
  if (sameKeys.length) {
    return `원국 ${areasOf(sameKeys)}에도 ${withIGa(luck.label)} 있습니다`
  }
  if (luck.family === 'output') {
    const outputKeys = [...new Set(scan.outputHits.map((hit) => hit.pillarKey))]
    if (outputKeys.length && !sameKeys.length) {
      return `원국 ${areasOf(outputKeys)}에는 다른 이름의 만들어 내는 힘이 있습니다. 그 글자가 이 십 년의 ${withEuroRo(luck.label)} 바뀌어 옮겨 간다고 보지 않습니다`
    }
  }
  return `원국에서 ${withIGa(luck.label)} 뚜렷하지 않습니다. 이 십 년의 천간이 그 주제를 가리킨다는 뜻이며 원국 빈칸이 채워진다는 뜻이 아닙니다`
}

function linkAreas(item: WealthLink) {
  return joinKr(item.pillarNames.map((name) => PALACE[PALACE_BY_NAME[name]]?.meaning || name))
}

function leakLimitOfType(type: string) {
  if (type.includes('충')) {
    return '전통에서는 충을 서로 부딪치는 관계로 읽습니다. 두 자리의 조건을 한 방향으로 맞추기 어려울 수 있다는 참고까지입니다'
  }
  if (type.includes('형')) {
    return '전통에서는 형을 서로 어긋나 불편해지는 관계로 읽습니다. 충과 같은 의미가 아닙니다'
  }
  if (type.includes('해')) {
    return '전통에서는 해를 서로 거슬리는 관계로 읽습니다. 충이나 형과 같은 이름이 아닙니다'
  }
  if (type.includes('원진')) {
    return '전통에서는 원진을 서로 꺼리는 관계로 읽습니다. 충과 같은 의미가 아닙니다'
  }
  if (type.includes('합')) {
    return '전통에서는 합을 서로 묶이는 관계로 읽습니다. 일과 사람이 이어져 보일 수 있다는 참고까지입니다'
  }
  return '이 관계의 성격만 구분해 적습니다'
}

function describeWealthLink(item: WealthLink) {
  return `확인된 관계는 ${linkAreas(item)} 사이의 ${item.type}입니다. ${leakLimitOfType(item.type)}.`
}

function monthHitFacts(hits: GodHit[]) {
  const bits = hits
    .filter((hit) => hit.family !== 'daymaster')
    .map((hit) => `${hit.place === 'stem' ? '천간' : '지장간'}의 ${hit.label}`)
  return joinKr([...new Set(bits)])
}

function envTradOnly(hits: GodHit[]) {
  const labels = uniqueLabels(hits)
  const bits: string[] = []
  if (labels.includes('정관')) bits.push('정관을 드러난 규칙과 책임으로 읽습니다')
  if (labels.includes('편관')) bits.push('편관을 압박 있는 책임으로 읽습니다')
  if (labels.includes('정인')) bits.push('정인을 배움과 지원으로 읽습니다')
  if (labels.includes('편인')) bits.push('편인을 혼자 파고드는 배움으로 읽습니다')
  if (labels.includes('겁재')) bits.push('겁재를 역할과 몫을 나누는 힘으로 읽습니다')
  if (labels.includes('비견')) bits.push('비견을 스스로 서는 힘으로 읽습니다')
  return bits.join('. ')
}

function envGuessOnly(hits: GodHit[]) {
  const labels = uniqueLabels(hits)
  const bits: string[] = []
  if (labels.includes('정관')) bits.push('역할과 절차가 정리된 곳에서 조건을 말하기가 수월할 수 있다는 말은 추정입니다')
  if (labels.includes('편관')) bits.push('급한 요청과 강한 규칙이 오가면 긴장이 커질 수 있다는 말은 추정입니다')
  if (labels.includes('정인')) bits.push('가르치거나 돕는 관계 안에서 일이 붙기 쉽다는 말은 추정입니다')
  if (labels.includes('편인')) bits.push('조용히 전문을 쌓는 곳에서 조건을 맞추기 쉽다는 말은 추정입니다')
  if (labels.includes('겁재') || labels.includes('비견')) {
    bits.push('사람 사이에서 몫을 나누는 일이 커질 수 있다는 말은 추정입니다')
  }
  return bits.join('. ')
}

function moneyKindPhrase(hits: GodHit[]) {
  if (!hits.length) return ''
  const zheng = hits.some((hit) => hit.label.includes('정재'))
  const pian = hits.some((hit) => hit.label.includes('편재'))
  if (zheng && pian) return '정재(반복되는 보수)와 편재(기회에 따라 움직이는 재물)'
  if (zheng) return '정재 곧 반복되는 보수'
  if (pian) return '편재 곧 기회에 따라 움직이는 재물'
  return '재물에 해당하는 기운'
}

function outputKindPhrase(hits: GodHit[]) {
  if (!hits.length) return ''
  const creates = hits.some((hit) => hit.label.includes('식신'))
  const changes = hits.some((hit) => hit.label.includes('상관'))
  if (creates && changes) return '만들어 내는 일과 방식을 바꾸는 힘'
  if (changes) return '방식을 바꾸며 일을 내보내는 힘'
  if (creates) return '만들어 내는 힘'
  return '일을 밖으로 내보내는 힘'
}

function caiSurface(hits: GodHit[]) {
  const stem = hits.some((hit) => hit.place === 'stem')
  const hidden = hits.some((hit) => hit.place === 'hidden')
  if (stem && hidden) return 'both' as const
  if (stem) return 'stem' as const
  if (hidden) return 'hidden' as const
  return 'none' as const
}

function caiPlacesShort(hits: GodHit[]) {
  const keys = [...new Set(hits.map((hit) => hit.pillarKey))]
  return joinKr(
    keys.map((key) => {
      const surf = caiSurface(hits.filter((hit) => hit.pillarKey === key))
      const place = surf === 'hidden' ? '지장간' : surf === 'stem' ? '천간' : surf === 'both' ? '천간과 지장간' : ''
      return place ? `${lifeArea(key)}의 ${place}` : lifeArea(key)
    }),
  )
}

function reviewWealthPage1Text(text: string) {
  return /한 덩어리|같은 자리에서 만남|정산이 잡히|쪽에 가깝|바깥일과 역할을 맞추는 자리|내가 값을 정하는 자리|내가 조건을 정하는 때|사회에서 맡은 일|가까이 다루는 돈|이후의 삶과 일의 결과|속에 들어가|나와 비슷한 힘|서로 붙어 있지는|함께 나타납니다|습관으로 굴러|안정 축|쪽에서 읽힙|따라오기 쉽|몫을 정해|현대 사회에 빗대|월급처럼|기회성|힘이 분명|값이 정해진 재물|경로가 여러 갈래|같은 영역에서 만남|재물을 생하는|월 그리고|일 그리고|연 그리고|시에 있|일에 있|월에 있|연에 있/.test(
    text,
  )
}

function outputHitsOnKeys(scan: ReturnType<typeof scanWealth>, keys: string[]) {
  return scan.outputHits.filter((hit) => keys.includes(hit.pillarKey))
}

function outputNameFromHits(hits: GodHit[]) {
  const creates = hits.some((hit) => hit.label.includes('식신') || hit.raw.includes('食神'))
  const changes = hits.some((hit) => hit.label.includes('상관') || /伤官|傷官/.test(hit.raw))
  if (creates && changes) return '식신과 상관'
  if (changes) return '상관'
  if (creates) return '식신'
  return ''
}

function outputNameOnPillar(scan: ReturnType<typeof scanWealth>, key: string) {
  return outputNameFromHits(hitsOnPillar(scan.outputHits, key))
}

function outputNameOnKeys(scan: ReturnType<typeof scanWealth>, keys: string[]) {
  return outputNameFromHits(outputHitsOnKeys(scan, keys))
}

function outputGloss(name: string) {
  if (name === '식신과 상관') {
    return '식신은 만들어 밖으로 내보내는 힘이고 상관은 기존 방식을 바꾸며 내보내는 힘입니다'
  }
  if (name === '상관') return '상관은 기존 방식을 바꾸며 내보내는 힘입니다'
  if (name === '식신') return '식신은 만들어 밖으로 내보내는 힘입니다'
  return ''
}

function wealthNameFromKeys(scan: ReturnType<typeof scanWealth>, keys: string[]) {
  const zheng = keys.some((key) => hitsOnPillar(scan.zhengCai, key).length > 0)
  const pian = keys.some((key) => hitsOnPillar(scan.pianCai, key).length > 0)
  if (zheng && pian) {
    return '정재 곧 반복되는 보수와 편재 곧 기회에 따라 움직이는 재물'
  }
  if (zheng) return '정재 곧 반복되는 보수'
  if (pian) return '편재 곧 기회에 따라 움직이는 재물'
  return ''
}

function wealthNameOnPillar(scan: ReturnType<typeof scanWealth>, key: string) {
  return wealthNameFromKeys(scan, [key])
}

function describeSamePillarWorkWealth(scan: ReturnType<typeof scanWealth>, key: string) {
  const layer = samePillarWorkWealthLayer(scan.outputHits, scan.wealthHits, key)
  const outputName = outputNameOnPillar(scan, key)
  const wealthName = wealthNameOnPillar(scan, key)
  if (!layer || !outputName || !wealthName) return ''
  const where = lifeArea(key)
  const layerFact =
    layer === 'stem'
      ? '둘 다 천간에 있습니다.'
      : layer === 'hidden'
        ? '둘 다 지장간에 있어 겉으로 바로 드러나지 않습니다.'
        : '한 글자는 천간에 있고 다른 글자는 지장간에 있습니다.'
  return `${where}의 한 기둥에 ${withGwaWa(outputName)} ${withIGa(wealthName)} 있습니다. ${layerFact} 일을 하면 돈이 들어온다고 보지 않습니다.`
}

function describeApartWorkWealth(
  scan: ReturnType<typeof scanWealth>,
  outputKeys: string[],
  wealthKeys: string[],
) {
  if (!outputKeys.length || !wealthKeys.length) return ''
  const outputName = outputNameOnKeys(scan, outputKeys)
  const wealthName = wealthNameFromKeys(scan, wealthKeys)
  if (!outputName || !wealthName) return ''
  const outputWhere = areasOf(outputKeys)
  const wealthWhere = areasOf(wealthKeys)
  return `${outputWhere}에서 ${withIGa(outputName)} 보이고 ${wealthWhere}에서 ${withIGa(wealthName)} 보입니다. 같은 기둥이 아닙니다.`
}

function buildWealthPage1(
  name: string,
  hourUnknown: boolean,
  scan: ReturnType<typeof scanWealth>,
): ThemeDeepPage {
  const s = readWealthStructure(scan)
  const both = s.hasRegular && s.hasVariable
  const regularPeerKeys = s.zhengKeys.filter((key) => s.peerWithMoneyKeys.includes(key))
  const variablePeerKeys = s.pianKeys.filter((key) => s.peerWithMoneyKeys.includes(key))

  let summary = ''
  const detail: string[] = []

  if (both) {
    summary = `${name}님의 재물은 정재와 편재가 다른 자리에 있습니다. 한 결로 읽지 않습니다.`
    if (s.samePillarBoth) {
      summary = `${name}님의 재물은 ${areasOf(s.zhengKeys)}에서 정재와 편재가 한 기둥에 섞여 있습니다. 한 결의 돈으로 보이지 않습니다.`
    }
    detail.push(
      `정재는 ${caiPlacesShort(scan.zhengCai)}에 있습니다. 편재는 ${caiPlacesShort(scan.pianCai)}에 있습니다. 전통에서는 정재를 반복되는 보수로 읽고 편재를 기회에 따라 움직이는 재물로 읽습니다.`,
    )
  } else if (s.hasRegular) {
    summary = `${name}님의 재물은 정재를 중심으로 읽습니다. 편재는 이 사주의 중심에 두지 않습니다.`
    detail.push(`정재는 ${caiPlacesShort(scan.zhengCai)}에 있습니다. 편재는 원국 중심에 두지 않습니다.`)
  } else if (s.hasVariable) {
    summary = `${name}님의 재물은 편재를 중심으로 읽습니다. 정재는 이 사주의 중심에 두지 않습니다.`
    detail.push(`편재는 ${caiPlacesShort(scan.pianCai)}에 있습니다. 정재는 원국 중심에 두지 않습니다.`)
  } else if (s.hasWork) {
    summary = `${name}님의 태어난 사주는 정재와 편재로 재물의 결을 나누지 않는 구조입니다.`
    detail.push('원국에 정재와 편재가 없습니다. 재물복이 없다는 뜻이 아니라 두 갈래로 세우기 어렵다는 뜻입니다.')
  } else {
    summary = `${name}님은 태어난 사주만으로 재물의 성격을 한 가지로 나누기 어려운 구조입니다.`
  }

  if (s.hasWealth && s.peerWithMoneyKeys.length) {
    const peerBits: string[] = []
    if (regularPeerKeys.length) {
      peerBits.push(
        `${areasOf(regularPeerKeys)}에서 ${withGwaWa(s.regularRob ? '겁재' : '비견')} 정재가 한 기둥에 있습니다.`,
      )
    }
    if (variablePeerKeys.length) {
      peerBits.push(
        `${areasOf(variablePeerKeys)}에서 ${withGwaWa(s.variableRob ? '겁재' : '비견')} 편재가 한 기둥에 있습니다.`,
      )
    }
    if (peerBits.length) {
      detail.push(
        `${peerBits.join(' ')} 전통에서는 그 재를 혼자만의 몫으로만 보기 어렵다고 읽기도 합니다. 공동 사업이나 분쟁이 생긴다고 보지 않습니다.`,
      )
    }
  }

  if (hourUnknown) {
    detail.push('태어난 시간이 확인되지 않아 시주의 재물 글자는 이 장에서 쓰지 않았습니다.')
  }

  const uniqueDetail = [...new Set(detail.filter(Boolean))]
  const page: ThemeDeepPage = {
    page: 1,
    title: '전체적인 재물 구조',
    summary,
    visual: {
      kind: 'facts',
      items: [
        {
          label: '재물의 성격',
          value: both
            ? s.samePillarBoth
              ? '정재(반복되는 보수)와 편재(기회에 따라 움직임)가 한 기둥에서 섞임'
              : '정재(반복되는 보수)와 편재(기회에 따라 움직임)가 다른 곳에 나뉨'
            : s.hasRegular
              ? '정재 곧 반복되는 보수가 중심'
              : s.hasVariable
                ? '편재 곧 기회에 따라 움직이는 재물이 중심'
                : '한 가지로 나누기 어려움',
        },
        {
          label: '일과 재물',
          value: s.workWithMoneyKeys.length
            ? (s.regularCreates || s.variableCreates) && (s.regularChanges || s.variableChanges)
              ? '만들어 내는 일과 방식을 바꾸는 일이 재물과 같이 보임'
              : s.regularChanges || s.variableChanges
                ? '방식을 바꾸는 일이 재물과 같이 보임'
                : '만들어 내는 일이 재물과 같이 보임'
            : s.hasWork
              ? '만들어 내는 활동이 더 잘 보임'
              : '뚜렷하지 않음',
        },
        {
          label: '몫의 관계',
          value: s.peerWithMoneyKeys.length
            ? '나와 같은 힘과 재가 한 기둥에 있음'
            : s.hasRegular
              ? '정재 곧 반복되는 보수가 중심'
              : s.hasVariable
                ? '편재 곧 기회에 따라 움직이는 재물이 중심'
                : s.hasWork
                  ? '재물 형식을 미리 정하기 어려움'
                  : '뚜렷하지 않음',
        },
      ],
    },
    body: uniqueDetail,
  }

  const visualLines =
    page.visual?.kind === 'facts' ? page.visual.items.map((item) => `${item.label} ${item.value}`) : []
  const packed = [page.summary, ...page.body, ...visualLines].join('\n')
  if (reviewWealthPage1Text(packed)) {
    page.body = page.body.filter((line) => !reviewWealthPage1Text(line))
  }

  return page
}

function buildPagesFromScan(
  result: SajuResult,
  name: string,
  hourUnknown: boolean,
  scan: ReturnType<typeof scanWealth>,
): ThemeDeepPage[] {
  const month = result.pillars.find((p) => p.key === 'month')
  const hour = result.pillars.find((p) => p.key === 'hour')
  const stemKr = result.dayMasterStemKr
  const attitude = STEM_ATTITUDE[stemKr] ?? STEM_ATTITUDE.갑
  const counts = hourUnknown
    ? countVisibleStemBranch(result.pillars, true).counts
    : result.elementCounts
  const letterCount = hourUnknown ? 6 : 8
  const elementKeys: ElementKey[] = ['wood', 'fire', 'earth', 'metal', 'water']
  const values = elementKeys.map((key) => counts[key])
  const max = Math.max(...values)
  const min = Math.min(...values)
  const topKeys = elementKeys.filter((key) => counts[key] === max)
  const uniqueMax = topKeys.length === 1
  const hasWealth = scan.wealthHits.length > 0
  const hasOutput = scan.outputHits.length > 0
  const hasPeer = scan.peerHits.length > 0
  const monthHits = scan.visibleHits.filter((hit) => hit.pillarKey === 'month')
  const hourHits = scan.visibleHits.filter((hit) => hit.pillarKey === 'hour')
  const hourWealth = hourHits.filter((hit) => hit.family === 'wealth')
  const hourOutput = hourHits.filter((hit) => hit.family === 'output')
  const dayCount = counts[result.dayMaster.key] ?? 0
  const wealthEl = KE[result.dayMaster.key]
  const wealthElCount = counts[wealthEl] ?? 0
  const bothCai = scan.zhengCai.length > 0 && scan.pianCai.length > 0
  const hiddenOnly = hasWealth && scan.stemWealth.length === 0 && scan.hiddenWealth.length > 0
  const stemAndHidden = scan.stemWealth.length > 0 && scan.hiddenWealth.length > 0
  const struct = readWealthStructure(scan)

  const clock = new Date()
  const clockYear = clock.getFullYear()
  const clockMonth = clock.getMonth() + 1
  const monthMark = (monthNum: number) => {
    if (scan.year == null) return `${monthNum}월`
    if (scan.year < clockYear) return `${monthNum}월 지난 해`
    if (scan.year > clockYear) return `${monthNum}월`
    if (monthNum < clockMonth) return `${monthNum}월 지난 달`
    if (monthNum === clockMonth) return `${monthNum}월 이번 달`
    return `${monthNum}월 남은 달`
  }
  const pastMonths = scan.monthLucks.filter((item) => scan.year === clockYear && item.month < clockMonth)
  const restMonths = scan.monthLucks.filter((item) => scan.year === clockYear && item.month > clockMonth)
  const thisMonthLuck = scan.monthLucks.find((item) => scan.year === clockYear && item.month === clockMonth)
  const page13TimeNote =
    scan.year == null
      ? ''
      : scan.year < clockYear
        ? `${scan.year}년은 이미 지난 해입니다. 앞으로 올 해처럼 읽지 않습니다.`
        : scan.year > clockYear
          ? `${scan.year}년은 아직 오지 않은 해입니다.`
          : pastMonths.length
            ? `오늘은 ${clockYear}년 ${clockMonth}월입니다. 1월부터 ${clockMonth - 1}월은 이미 지난 달의 주제입니다. 앞으로 올 달처럼 읽지 않습니다.${
                restMonths.length ? ` ${clockMonth + 1}월부터는 남은 달의 주제입니다.` : ''
              }`
            : `오늘은 ${clockYear}년 ${clockMonth}월입니다.`

  const page3Body: string[] = []
  const samePillarLines = struct.workWithMoneyKeys
    .map((key) => describeSamePillarWorkWealth(scan, key))
    .filter(Boolean)
  if (samePillarLines.length) {
    page3Body.push(samePillarLines.join(' '))
  }
  if (struct.outputApartKeys.length && struct.wealthApartKeys.length) {
    const apart = describeApartWorkWealth(scan, struct.outputApartKeys, struct.wealthApartKeys)
    if (apart) page3Body.push(apart)
  } else if (struct.outputApartKeys.length && hasWealth && !struct.workWithMoneyKeys.length) {
    const apart = describeApartWorkWealth(scan, struct.outputApartKeys, scan.wealthPillarKeys)
    if (apart) page3Body.push(apart)
  } else if (struct.wealthApartKeys.length && struct.workWithMoneyKeys.length) {
    const wealthName = wealthNameFromKeys(scan, struct.wealthApartKeys)
    page3Body.push(
      `${areasOf(struct.wealthApartKeys)}에서 ${withIGa(wealthName || '재물')} 보입니다. 만들어 내는 힘과 같은 기둥은 아닙니다.`,
    )
  } else if (!struct.workWithMoneyKeys.length && hasOutput && hasWealth) {
    const apart = describeApartWorkWealth(scan, struct.outputKeys, scan.wealthPillarKeys)
    if (apart) page3Body.push(apart)
  } else if (hasOutput && !hasWealth) {
    const where = areasOf(struct.outputKeys)
    const outputName = outputNameOnKeys(scan, struct.outputKeys)
    const gloss = outputGloss(outputName)
    page3Body.push(
      `${where ? `${where}에서 ` : ''}${withIGa(outputName || '만들어 내는 힘')} 보입니다.${gloss ? ` ${gloss}.` : ''} 원국에 정재와 편재가 없어 이 장에서 재물과의 관계를 그리지 않습니다.`,
    )
  } else if (hasWealth && !hasOutput) {
    const wealthName = wealthNameFromKeys(scan, scan.wealthPillarKeys)
    page3Body.push(
      `${wealthName || '재물에 해당하는 글자'}는 있으나 식신과 상관을 한 글자로 세분하기 어렵습니다. 이 장에서는 만들어 내는 힘과 재의 관계를 억지로 보태지 않습니다.`,
    )
  } else if (!hasOutput && !hasWealth) {
    page3Body.push(
      '식신과 상관을 한 글자로 세분하기 어렵습니다. 이 장에서는 산출 방식을 억지로 나누지 않습니다.',
    )
  }
  const natalOutputName = outputNameOnKeys(scan, struct.outputKeys)
  const natalWealthName = wealthNameFromKeys(scan, scan.wealthPillarKeys)
  const page3Summary = struct.workWithMoneyKeys.length
    ? '만들어 내는 힘과 재가 같은 기둥에 있는 자리가 있습니다. 가까이 보인다고 식상이 재를 생하는 격이 확정된 것은 아닙니다.'
    : hasOutput && hasWealth
      ? '만들어 내는 힘과 재가 원국에 각각 있으나 같은 기둥은 아닙니다. 같은 기둥이 아니라고 식상이 재를 생하는 관계가 없다고 보지 않습니다.'
      : hasOutput
        ? `원국에 ${withIGa(natalOutputName)} 있으나 정재와 편재가 없어 만들어 내는 힘과 재물의 관계를 그리지 않습니다.`
        : '식신과 상관을 이 장에서 세분하기 어렵습니다.'

  const page4CountLead = hourUnknown
    ? `이 장이 제공하는 정보는 겉 글자의 오행 개수입니다. 제목에 돈의 흐름이라고 적혀 있어도 이 숫자로 그리지 않습니다. 태어난 시간을 모르므로 연주, 월주, 일주의 천간과 지지 여섯 글자만 셉니다. 시주는 넣지 않았습니다.`
    : `이 장이 제공하는 정보는 겉 글자의 오행 개수입니다. 제목에 돈의 흐름이라고 적혀 있어도 이 숫자로 그리지 않습니다. 네 기둥의 천간과 지지 여덟 글자를 셉니다.`
  const page4Body = [
    `${page4CountLead} 지장간과 월령 세력은 넣지 않았습니다. 목 ${counts.wood} 화 ${counts.fire} 토 ${counts.earth} 금 ${counts.metal} 수 ${counts.water}이며 합은 ${letterCount}입니다.`,
    `일간 ${stemKr}의 오행은 ${result.dayMaster.kr}입니다. 전통에서는 일간이 극하는 오행을 재로 보는데 그 오행은 ${ELEMENTS[wealthEl].kr}이고 이 개수 안에서 ${wealthElCount}개입니다. 일간 자신은 ${dayCount}개입니다. 개수가 곧 재물의 강약이나 흐름은 아닙니다.`,
  ]

  const page5Body: string[] = []
  for (const key of ['year', 'month', 'day', 'hour'] as const) {
    if (hourUnknown && key === 'hour') continue
    const on = hitsOn(scan.wealthHits, key)
    if (!on.length) continue
    const zhengOn = on.some((hit) => hit.label.includes('정재'))
    const pianOn = on.some((hit) => hit.label.includes('편재'))
    if (zhengOn && pianOn) {
      page5Body.push(`${lifeArea(key)}에 정재와 편재가 함께 있습니다. 한 경로로 합치지 않습니다.`)
    } else if (zhengOn) {
      page5Body.push(`${lifeArea(key)}에 정재가 있습니다.`)
    } else if (pianOn) {
      page5Body.push(`${lifeArea(key)}에 편재가 있습니다.`)
    }
  }
  if (!hasWealth) {
    const outputWhere = areasOf(struct.outputKeys)
    page5Body.push(
      `원국에 정재와 편재가 없어 경로를 삶의 영역으로 나누지 않습니다.${
        outputWhere ? ` ${outputWhere}에 있는 만들어 내는 힘을 수입 경로로 바꾸지 않습니다.` : ''
      }`,
    )
  }

  const page6Body: string[] = []
  page6Body.push(
    '이 장은 확인된 충, 형, 해, 합이 재물 손실의 근거가 되는지를 봅니다. 관계만으로 손실이 발생한다고 보지 않습니다.',
  )
  if (scan.wealthLinks.length) {
    for (const item of scan.wealthLinks) {
      page6Body.push(describeWealthLink(item))
    }
  } else if (hasPeer && !hasWealth) {
    page6Body.push(
      '재가 걸린 충, 형, 해, 합은 확인되지 않습니다. 나와 같은 힘만으로는 손실 패턴을 만들지 않습니다.',
    )
  } else {
    page6Body.push('재가 걸린 충, 형, 해, 합이 없어 손실 패턴을 만들지 않습니다.')
  }

  const page7Body: string[] = []
  const monthOtherHits = monthHits.filter((hit) => hit.family !== 'daymaster')
  if (!month) {
    page7Body.push('사회생활과 맡은 역할을 읽는 칸을 확인하지 못해 사람과 규칙의 영향을 설명하지 않습니다.')
  } else {
    const monthFacts = monthHitFacts(monthOtherHits)
    page7Body.push(
      `확인한 것은 사회생활을 읽는 칸이 ${pillarCombo(month)}${monthFacts ? `이고 ${withIGa(monthFacts)} 있다는 배치입니다` : '라는 점입니다'}.`,
    )
    const trad = envTradOnly(monthOtherHits)
    if (trad) page7Body.push(`전통에서는 ${trad}.`)
    const guess = envGuessOnly(monthOtherHits)
    page7Body.push(
      guess
        ? `직업 환경이나 거래 상대의 태도는 이 글자로 확정하지 않습니다. ${guess}`
        : '직업 환경이나 거래 상대의 태도는 이 글자로 확정하지 않습니다. 환경이 나쁘다는 해석으로 바꾸지 않습니다.',
    )
  }

  const page8Body: string[] = []
  if (hourUnknown) {
    page8Body.push(
      '태어난 시간이 없어 시주로 실행과 결과의 연결을 읽지 않습니다. 수입 구조를 시주에서 만들지 않습니다.',
    )
  } else {
    page8Body.push(
      hour
        ? `이 장은 실행과 결과가 붙는 칸을 봅니다. 그 칸의 글자는 ${pillarCombo(hour)}입니다.`
        : '시간 칸을 특정하지 못했습니다.',
    )
    if (hourWealth.length && hourOutput.length) {
      page8Body.push(
        '만들어 내는 힘과 재가 이 칸에 함께 있는 배치는 3장에서 확인했습니다. 이 장에서 보는 것은 그 기둥이 일을 실행하고 결과를 받는 자리라는 점입니다. 일을 닫으면 수입이 생긴다고 보지 않습니다.',
      )
    } else if (hourWealth.length) {
      page8Body.push(
        `실행 칸에 ${withIGa(moneyKindPhrase(hourWealth))} 있습니다. 결과를 받는 자리에서 재의 성격이 보인다는 뜻이며 실제 보수가 그 칸에서 발생한다고 보지 않습니다.`,
      )
    } else if (hourOutput.length) {
      page8Body.push(
        `실행 칸에 ${withIGa(outputKindPhrase(hourOutput))} 있습니다. 만들어 내는 힘이 결과를 받는 자리에 붙어 있는 배치입니다. 원국에 정재와 편재가 없으면 이 힘을 수입 구조로 닫지 않습니다.`,
      )
    } else {
      page8Body.push(
        '시간 칸에 재물과 만들어 내는 힘이 없습니다. 그 글자로 실행이 부족하다고 보지 않습니다. 일을 닫는 속도는 2장의 일간 성향에서만 참고합니다.',
      )
    }
  }

  const page9Body: string[] = []
  if (!hasWealth) {
    page9Body.push(
      '원국에 정재와 편재가 없어 지장간의 재로 읽을 글자가 없습니다. 다른 십성을 속에 숨은 재로 바꾸지 않습니다.',
    )
  } else if (hiddenOnly) {
    page9Body.push(
      `${withIGa(natalWealthName || '재성')} ${caiPlacesShort(scan.wealthHits)}에 있고 천간에는 없습니다. 전통에서는 지장간의 재를 겉으로 바로 보이지 않는 조건으로 읽습니다. 그 조건이 생활에서 어떻게 나타나는지는 이 글자만으로 확정하지 않습니다.`,
    )
  } else if (stemAndHidden) {
    page9Body.push(
      `${withIGa(natalWealthName || '재성')} 천간과 지장간에 나뉘어 있습니다. 전통에서는 천간을 겉 조건 지장간을 속 조건으로 읽습니다. 두 칸을 한 시점의 같은 돈으로 묶지 않습니다.`,
    )
  } else {
    page9Body.push(
      `${withIGa(natalWealthName || '재성')} 천간에만 있습니다. 이 장에서 지장간의 재를 보태지 않습니다.`,
    )
  }

  const page10Body: string[] = []
  if (scan.nowDaYun) {
    page10Body.push(
      `이 장은 재물 금액의 흐름을 예측하지 않습니다. 원국은 평생 자리이고 대운은 ${scan.nowDaYun.startYear}년부터 ${scan.nowDaYun.endYear}년 구간이며 세운은 ${scan.year ?? '해당 해'}이고 월운은 그달입니다. 오늘은 ${clockYear}년 ${clockMonth}월입니다. 시간의 칸만 나눈 것이며 수입이 늘거나 줄어든다는 뜻이 아닙니다.`,
    )
  } else {
    page10Body.push('현재 대운을 읽지 못해 확인할 수 있는 시간 흐름을 이 장에서 제시하지 않습니다.')
  }

  const page11Body: string[] = []
  if (scan.nowDaYun && scan.nowLuck) {
    page11Body.push(
      `지금 대운의 글자는 ${scan.nowDaYun.stemKr}${scan.nowDaYun.branchKr}이고 구간은 ${scan.nowDaYun.startYear}년부터 ${scan.nowDaYun.endYear}년입니다. 중심 글자 ${stemKr} 기준으로 천간의 십성은 ${scan.nowLuck.label}입니다. ${luckTrad(scan.nowLuck)}. 이 십 년의 겉 글자가 그 주제를 가리킨다는 뜻이며 현실 수입이 는다는 뜻이 아닙니다.`,
    )
    if (scan.nowLuckLabelInNatal) {
      page11Body.push(
        `원국에도 ${withIGa(scan.nowLuck.label)} 있어 이미 보이던 주제가 이 십 년의 겉 글자로 올라온 배치입니다. 원국에 있다고 해서 이 시기에 현실 수입이 는다고 보지 않습니다.`,
      )
    } else if (scan.nowLuckFamilyInNatal) {
      page11Body.push(
        `원국에 ${withGwaWa(scan.nowLuck.label)} 같은 이름은 없어도 비슷한 주제의 글자는 있습니다. 원국의 그 글자와 지금 대운의 천간을 한 수입으로 합치지 않습니다.`,
      )
    } else {
      page11Body.push(
        `원국에서 ${withIGa(scan.nowLuck.label)} 뚜렷하지 않은데 대운 천간에 올라 있습니다. 원국에 없던 주제가 이 십 년에 다루는 문제로 올라온 배치입니다. 빈칸을 일반적인 재테크 공식으로 채우지 않고 현실 수입이 는다고도 보지 않습니다.`,
      )
    }
  } else {
    page11Body.push('현재 대운을 읽지 못했습니다.')
  }

  const upcomingLines: string[] = []
  for (const item of scan.upcoming) {
    const span = `${item.daYun.startAge}세부터 ${item.daYun.endAge}세(${item.daYun.startYear}~${item.daYun.endYear})`
    const gz = `${item.daYun.stemKr}${item.daYun.branchKr}`
    if (!item.luck) {
      upcomingLines.push(`${span}의 대운 글자는 ${gz}입니다. 천간 십성은 이 장에서 읽지 못했습니다.`)
      continue
    }
    upcomingLines.push(
      `${span} ${gz}. 천간 십성 ${item.luck.label}. ${luckTrad(item.luck)}. ${natalLuckHook(scan, item.luck, hasWealth)}.`,
    )
  }

  const pitfallBodies: string[] = []
  const pitfallNotes: string[] = []
  if (bothCai && scan.nowLuck?.label === '편재') {
    pitfallBodies.push(
      `지금 대운의 편재와 원국 ${areasOf(struct.pianKeys)}의 편재를 한 금액으로 더하는 읽기가 이 사주에서 빠지기 쉽습니다. 이름은 같아도 원국과 대운은 단위가 다릅니다.`,
    )
    pitfallNotes.push('원국 편재와 대운 편재를 한 금액으로 더하지 않기')
  }
  if (bothCai && !pitfallBodies.length) {
    pitfallBodies.push(
      `정재 자리와 편재 자리를 한 통장의 한 줄로만 관리하는 읽기가 이 사주에서 빠지기 쉽습니다. 성격이 다른 두 자리를 한 합계로 지우기 쉽습니다.`,
    )
    pitfallNotes.push('두 성격의 자리를 한 합계로 지우지 않기')
  }
  if (!hasWealth && scan.nowLuck?.family === 'wealth') {
    pitfallBodies.push(
      `원국에 재 글자가 없는데 대운 천간 ${withEulReul(scan.nowLuck.label)} 원국 재복이 생긴 것처럼 읽는 일이 빠지기 쉽습니다.`,
    )
    pitfallNotes.push('대운 천간을 원국 재복으로 읽지 않기')
  }
  if (struct.zhengKeys.length > 1 && !struct.hasVariable) {
    pitfallBodies.push(
      `${areasOf(struct.zhengKeys)}의 정재를 같은 날짜의 같은 돈으로 읽는 일이 빠지기 쉽습니다.`,
    )
    pitfallNotes.push('다른 자리의 정재를 한 날짜로 읽지 않기')
  }
  if (hourUnknown) {
    pitfallBodies.push(
      '시간 미상인데 화면의 시주 칸을 실제 태어난 시간으로 읽는 일이 빠지기 쉽습니다. 그 칸은 해석에 쓰지 않았습니다.',
    )
    pitfallNotes.push('화면의 시주 칸을 실제 시간으로 읽지 않기')
  }
  if (!pitfallBodies.length) {
    pitfallBodies.push(
      `이 사주에서 빠지기 쉬운 읽기는 ${stemKr} 일간의 상징을 이번 달 지출 내역의 설명으로 바꾸는 일입니다.`,
    )
    pitfallNotes.push('일간 상징을 이번 달 지출의 원인으로 읽지 않기')
  }

  const directions: string[] = []
  if (bothCai) {
    directions.push(
      `이번 달 입금이 있다면 그 돈이 ${areasOf(struct.zhengKeys)}의 조건에 가깝습니까 아니면 ${areasOf(struct.pianKeys)}의 조건에 가깝습니까. 한쪽으로 정할 수 없으면 미정으로 두십시오.`,
    )
  } else if (!hasWealth) {
    directions.push(
      '이번 주에 끝낸 일의 결과와 지금 십 년의 주제를 한 문장으로 설명하고 있습니까. 그렇다면 두 질문을 나누었는지 점검하십시오.',
    )
  } else if (hiddenOnly) {
    directions.push(
      '겉으로 바로 보이는 조건만 적고 끝냈습니까. 지장간의 재 글자가 가리키는 조건을 빼 두지 않았는지 한 번만 확인하십시오.',
    )
  } else if (struct.zhengKeys.length > 1) {
    directions.push(
      `${areasOf(struct.zhengKeys)}에서 온 돈을 같은 날짜의 한 건으로 적어 두었습니까. 그렇다면 자리를 나누어 다시 보셨습니까.`,
    )
  } else {
    directions.push(
      `최근 큰 결정을 미룬 이유가 ${stemKr} 일간의 상징과 실제로 같았습니까. 같지 않으면 사주 문장에 맞추어 이유를 고치지 마십시오.`,
    )
  }

  return [
    buildWealthPage1(name, hourUnknown, scan),
    {
      page: 2,
      title: '돈을 대하는 방식',
      summary: `${stemKr} 중심 글자는 ${attitude.stance}.`,
      visual: {
        kind: 'facts',
        items: [
          { label: '중심 글자', value: stemKr },
          { label: '잘 붙을 때', value: attitude.well },
          { label: '지나칠 때', value: attitude.excess },
        ],
      },
      body: [
        `이 장은 일간 ${stemKr}의 전통 상징입니다. 상징과 실제 소비 습관은 다릅니다.`,
        `${attitude.trad}. ${attitude.stance}. ${attitude.decide}.`,
        `잘 붙을 때는 ${attitude.well}. 지나칠 때는 ${attitude.excess}.`,
      ],
    },
    {
      page: 3,
      title: '돈이 만들어지는 방식',
      summary: page3Summary,
      highlights: [
        struct.workWithMoneyKeys.length
          ? '같은 기둥에 식상(만들어 내는 힘)과 재성이 있음'
          : hasOutput && hasWealth
            ? '식상(만들어 내는 힘)과 재성이 다른 기둥에 있음'
            : hasOutput
              ? '재성이 원국에 없음'
              : '식상(만들어 내는 힘)이 뚜렷하지 않음',
        hasOutput
          ? natalOutputName
            ? `${withIGa(natalOutputName)} 원국에 있음`
            : '만들어 내는 활동이 있음'
          : '만들어 내는 활동이 뚜렷하지 않음',
        natalWealthName ? `${withIGa(natalWealthName)} 원국에 있음` : '정재와 편재가 원국에 없음',
      ],
      body: page3Body,
    },
    {
      page: 4,
      title: '오행으로 보는 돈의 흐름',
      summary: uniqueMax
        ? `겉 글자 ${letterCount}개의 오행 개수이며 돈의 흐름이 아닙니다. 개수가 가장 많은 오행은 ${ELEMENTS[topKeys[0]].kr} ${max}개입니다.`
        : `겉 글자 ${letterCount}개의 오행 개수이며 돈의 흐름이 아닙니다. 개수가 가장 많은 오행은 ${joinKr(topKeys.map((key) => ELEMENTS[key].kr))}이며 각각 ${max}개입니다.`,
      visual: {
        kind: 'bars',
        items: elementKeys.map((key) => ({
          label: ELEMENTS[key].kr,
          value: counts[key],
          color: ELEMENTS[key].color,
          tone: elementTone(counts[key], max, min, !uniqueMax),
        })),
      },
      body: page4Body,
    },
    {
      page: 5,
      title: '돈이 들어오는 경로',
      summary: hasWealth
        ? `재물이 붙는 삶의 영역이 ${joinKr(scan.wealthPillarKeys.map((key) => PALACE[key]?.meaning ?? pillarName(key)))}로 나뉩니다.`
        : '재물 글자가 붙은 기둥이 없어 경로를 삶의 영역으로 나누지 않습니다.',
      highlights: hasWealth
        ? scan.wealthPillarKeys.map((key) => `${PALACE[key]?.meaning ?? pillarName(key)}`)
        : ['경로를 영역으로 나누지 않음'],
      body: page5Body,
    },
    {
      page: 6,
      title: '돈이 새어나가는 패턴',
      summary: scan.wealthLinks.length
        ? `확인된 관계는 ${joinKr([...new Set(scan.wealthLinks.map((item) => item.type))])}입니다. 손실의 근거로 확정하지 않습니다.`
        : '재가 걸린 충, 형, 해, 합이 없어 손실 패턴을 만들지 않습니다.',
      highlights: scan.wealthLinks.length
        ? scan.wealthLinks.map((item) => `${linkAreas(item)} ${item.type}`)
        : ['손실 근거 없음'],
      body: page6Body,
    },
    {
      page: 7,
      title: '사람과 환경이 돈에 미치는 영향',
      summary: month
        ? monthHitFacts(monthHits.filter((hit) => hit.family !== 'daymaster'))
          ? `월주는 ${pillarCombo(month)}이고 ${withIGa(monthHitFacts(monthHits.filter((hit) => hit.family !== 'daymaster')))} 있습니다.`
          : `월주는 ${pillarCombo(month)}입니다. 이 칸의 십성을 세분하기 어렵습니다.`
        : '사회생활과 맡은 역할을 읽는 칸을 확인하지 못합니다.',
      visual: month
        ? {
            kind: 'facts',
            items: [
              { label: '사회생활의 칸', value: pillarCombo(month) },
              {
                label: '확인된 십성',
                value: monthHitFacts(monthHits.filter((hit) => hit.family !== 'daymaster')) || '뚜렷하지 않음',
              },
            ],
          }
        : undefined,
      body: page7Body,
    },
    {
      page: 8,
      title: '실행력과 수입 구조',
      summary: hourUnknown
        ? '태어난 시간이 없어 실행과 결과의 연결을 시간 칸으로 읽지 않습니다.'
        : hourWealth.length && hourOutput.length
          ? '시간 칸에 재물과 만들어 내는 힘이 함께 있습니다. 수입이 생긴다고 보지 않습니다.'
          : hourOutput.length
            ? `시간 칸에 ${withIGa(outputKindPhrase(hourOutput))} 있어 결과를 만들어 내는 힘이 실행 칸에 있습니다.`
            : hourWealth.length
              ? `시간 칸에 ${withIGa(moneyKindPhrase(hourWealth))} 있습니다. 실제 보수가 발생한다고 보지 않습니다.`
              : '시간 칸에 재물과 만들어 내는 힘이 없습니다. 실행력이 부족하다고 보지 않습니다.',
      visual: hour
        ? {
            kind: 'facts',
            items: [
              { label: '시간 칸', value: hourUnknown ? '시간 없음' : pillarCombo(hour) },
              {
                label: '실행 칸의 힘',
                value: hourUnknown
                  ? '읽지 않음'
                  : joinKr([moneyKindPhrase(hourWealth), outputKindPhrase(hourOutput)].filter(Boolean)) || '뚜렷하지 않음',
              },
            ],
          }
        : undefined,
      body: page8Body,
    },
    {
      page: 9,
      title: '숨겨진 재물 자원',
      summary: !hasWealth
        ? '태어난 사주에 재물 글자가 없어 숨은 재 자원으로 읽을 글자가 없습니다.'
        : stemAndHidden
          ? '겉으로 드러난 재물과 속에 있는 재물을 같이 보되 같은 성격으로 묶지 않습니다.'
          : hiddenOnly
            ? '재물 글자가 속에만 있어 겉 글자만 보면 배치를 놓치기 쉽습니다.'
            : '재물 글자가 겉에만 있어 이 장에서 속으로 숨은 재물을 만들지 않습니다.',
      highlights: hasWealth
        ? [
            scan.stemWealth.length ? '겉으로 바로 보이는 재물이 있음' : '겉으로 바로 보이는 재물이 없음',
            scan.hiddenWealth.length ? '바로 드러나지 않는 재물이 있음' : '바로 드러나지 않는 재물이 없음',
          ]
        : ['재물 글자가 없음'],
      body: page9Body,
    },
    {
      page: 10,
      title: '돈의 흐름과 리듬',
      summary: scan.nowDaYun
        ? '원국과 대운과 세운과 월운은 시간의 단위가 다릅니다. 수입의 오르내림으로 읽지 않습니다.'
        : '현재 대운을 읽지 못해 확인할 수 있는 시간 흐름을 제시하지 않습니다.',
      body: page10Body,
    },
    {
      page: 11,
      title: '현재 10년 운에서의 재물 흐름',
      summary: scan.nowLuck
        ? `지금 십 년의 주제는 ${luckTheme(scan.nowLuck)}입니다.`
        : '현재 십 년 구간을 읽지 못했습니다.',
      visual: scan.nowDaYun
        ? {
            kind: 'facts',
            items: [
              { label: '지금 십 년', value: `${scan.nowDaYun.stemKr}${scan.nowDaYun.branchKr}` },
              { label: '연도', value: `${scan.nowDaYun.startYear}년부터 ${scan.nowDaYun.endYear}년` },
              { label: '십 년의 주제', value: scan.nowLuck ? luckTheme(scan.nowLuck) : '없음' },
            ],
          }
        : undefined,
      body: page11Body,
    },
    {
      page: 12,
      title: '앞으로의 재물 축적 흐름',
      summary: scan.upcoming.length
        ? '이후 대운의 글자와 십성을 확인하고 원국 배치와의 관련만 구분해 적습니다. 축적 규모는 예측하지 않습니다.'
        : '이후 십 년 목록이 없습니다.',
      highlights: scan.upcoming
        .map((item) =>
          item.luck ? `${item.daYun.startAge}세 ${luckTheme(item.luck)}` : `${item.daYun.startAge}세 읽지 못함`,
        )
        .slice(0, 4),
      body: [
        scan.upcoming.length
          ? '아래는 이후 대운의 글자와 천간 십성 그리고 원국 배치와의 관련입니다. 축적 규모는 예측하지 않습니다.'
          : '이후 십 년이 확인되지 않습니다.',
        ...upcomingLines,
      ],
    },
    {
      page: 13,
      title: '연도·월별 재물 흐름',
      summary: scan.yearLuck && scan.year
        ? `${scan.year}년 세운 글자는 ${displayGanZhi(scan.yearLuck.ganZhi)}이고 천간 십성은 ${scan.yearLuck.label}입니다.`
        : '올해의 주제를 읽지 못했습니다.',
      visual: {
        kind: 'facts',
        items: [
          ...(scan.year && scan.yearLuck
            ? [{ label: '올해 세운', value: `${displayGanZhi(scan.yearLuck.ganZhi)} · ${scan.yearLuck.label}` }]
            : []),
          ...scan.monthLucks.map((item) => ({
            label: monthMark(item.month),
            value: `${displayGanZhi(item.luck.ganZhi)} · ${item.luck.label}`,
          })),
        ],
      },
      body: [
        scan.yearLuck && scan.year
          ? `${scan.year}년 세운 글자는 ${displayGanZhi(scan.yearLuck.ganZhi)}입니다. 일간 ${stemKr} 기준 천간 십성은 ${scan.yearLuck.label}이며 전통에서는 ${withEuroRo(luckTheme(scan.yearLuck))} 읽습니다. ${page13TimeNote}`
          : '올해의 주제를 읽지 못했습니다.',
        pastMonths.length
          ? `지난 달의 월운은 ${joinKr(
              pastMonths.map((item) => `${item.month}월 ${displayGanZhi(item.luck.ganZhi)} ${item.luck.label}`),
            )}입니다.`
          : '',
        thisMonthLuck
          ? `${clockMonth}월 이번 달의 월운은 ${displayGanZhi(thisMonthLuck.luck.ganZhi)}이고 천간 십성은 ${thisMonthLuck.luck.label}입니다. 전통에서는 ${withEuroRo(luckTheme(thisMonthLuck.luck))} 읽습니다.`
          : '',
        restMonths.length
          ? `남은 달의 월운은 ${joinKr(
              restMonths.map((item) => `${item.month}월 ${displayGanZhi(item.luck.ganZhi)} ${item.luck.label}`),
            )}입니다.`
          : '',
        '위 목록은 월운의 글자와 십성입니다. 달의 손익을 예측한 결과가 아닙니다.',
      ].filter(Boolean),
    },
    {
      page: 14,
      title: '놓치기 쉬운 재물 포인트',
      summary: '이 사주를 읽을 때 놓치기 쉬운 해석상의 주의점만 남깁니다. 실천 목록으로 바꾸지 않습니다.',
      highlights: pitfallNotes.slice(0, 4),
      body: pitfallBodies,
    },
    {
      page: 15,
      title: '나에게 맞는 재물 전략',
      summary: '확인된 배치를 자기 기록과 대조해 볼 질문만 남깁니다. 저축과 투자 방법은 처방하지 않습니다.',
      visual: {
        kind: 'facts',
        items: [
          { label: '중심 글자', value: stemKr },
          {
            label: '재물의 성격',
            value: bothCai
              ? '정재(반복되는 보수)와 편재(기회에 따라 움직임)가 함께 있음'
              : scan.zhengCai.length
                ? '정재 곧 반복되는 보수가 중심'
                : scan.pianCai.length
                  ? '편재 곧 기회에 따라 움직이는 재물이 중심'
                  : '한 가지로 나누기 어려움',
          },
          { label: '지금 십 년', value: scan.nowLuck ? luckTheme(scan.nowLuck) : '없음' },
        ],
      },
      body: directions,
      actions: [
        bothCai
          ? '이번 달 입금이 반복되는 보수에 가깝습니까 아니면 기회에 따른 돈에 가깝습니까'
          : !hasWealth
            ? '끝낸 일의 결과와 지금 십 년의 주제를 한 문장으로 말하고 있습니까'
            : hiddenOnly
              ? '겉으로 바로 보이는 조건만 적고 끝내지는 않았습니까'
              : '다른 자리의 돈을 같은 날짜의 한 건으로 적지는 않았습니까',
        '최근 큰 지출의 이유를 사주 문장에 맞추어 고치고 있지는 않습니까',
      ],
    },
  ]
}

export function buildWealthDeepPages(
  result: SajuResult,
  name: string,
  hourUnknown: boolean,
): ThemeDeepPage[] {
  const scan = scanWealth(result, hourUnknown)
  return buildPagesFromScan(result, name, hourUnknown, scan)
}
