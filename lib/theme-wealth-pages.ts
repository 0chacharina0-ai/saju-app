import { ELEMENTS, type DaYunEntry, type ElementKey, type Interaction, type Pillar, type SajuResult } from '@/lib/saju'
import type { ThemeKey, ThemeReport } from '@/lib/theme-report'
import {
  eunNeun,
  eulReul,
  euroRo,
  gwaWa,
  quotedWith,
  withEunNeun,
  withGwaWa,
} from '@/lib/text-utils'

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
  /** 기존 generateThemeReport의 섹션 결론·총평. 심층 본문과 별도로 복원한다. */
  classic?: ThemeReport
}

const STEM_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const STEM_KR = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계']
const BRANCH_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
const BRANCH_KR = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해']

const BRANCH_ELEMENT: Record<string, ElementKey> = {
  자: 'water',
  축: 'earth',
  인: 'wood',
  묘: 'wood',
  진: 'earth',
  사: 'fire',
  오: 'fire',
  미: 'earth',
  신: 'metal',
  유: 'metal',
  술: 'earth',
  해: 'water',
}

const STEM_MONEY: Record<string, { image: string; earn: string; spend: string; save: string }> = {
  갑: {
    image: '큰 나무처럼 곧게 키우려는 기운',
    earn: '큰 그림을 그리고 주도해서',
    spend: '세부 항목을 건너뛰고 큰 결정부터 밀어 지출이 커질 수 있습니다',
    save: '목표를 한 가지로 정해 길게 키우는 저축이 잘 맞을 수 있습니다',
  },
  을: {
    image: '덩굴처럼 사람과 환경에 기대어 자라는 기운',
    earn: '협력과 관계 속에서',
    spend: '거절이 어려워 관계 때문에 지출이 늘 수 있습니다',
    save: '함께 지키는 통장이나 약속된 적립이 잘 맞을 수 있습니다',
  },
  병: {
    image: '태양처럼 드러내고 비추려는 기운',
    earn: '눈에 보이는 성과와 활동으로',
    spend: '체면이나 분위기에 맞춰 보이는 소비가 커질 수 있습니다',
    save: '성과가 난 뒤 바로 일부를 떼어 두는 방식이 잘 맞을 수 있습니다',
  },
  정: {
    image: '촛불처럼 오래 집중해 태우는 기운',
    earn: '감각과 전문성으로 천천히',
    spend: '예민해지면 흐름을 중간에 놓쳐 기회 비용이 생길 수 있습니다',
    save: '작은 금액을 오래 쌓는 방식이 잘 맞을 수 있습니다',
  },
  무: {
    image: '산처럼 묵직하게 버티는 기운',
    earn: '자산과 신뢰를 쌓아',
    spend: '미루다 한 번에 크게 움직이면 지출이 몰릴 수 있습니다',
    save: '오래 남는 기반을 조금씩 사 두는 방식이 잘 맞을 수 있습니다',
  },
  기: {
    image: '흙처럼 품어 모으는 기운',
    earn: '예산을 나누어 차근히',
    spend: '걱정이 많아 결정을 미루다 소소히 새는 돈이 생길 수 있습니다',
    save: '예산표를 짧게 나눠 확인하는 방식이 잘 맞을 수 있습니다',
  },
  경: {
    image: '쇠처럼 단호하게 잘라 결정하는 기운',
    earn: '한 번에 크게 결단하고',
    spend: '속도가 빨라 계약이나 큰 지출을 성급히 끝낼 수 있습니다',
    save: '결단 전에 숫자만 따로 적어 보는 장치가 잘 맞을 수 있습니다',
  },
  신: {
    image: '보석처럼 가치를 가려 빛나는 기운',
    earn: '전문성과 품질로 값을 받아',
    spend: '너무 가리다 타이밍을 놓치거나 반대로 기준이 흔들릴 수 있습니다',
    save: '품질 기준을 정해 두고 그 안에서만 쓰는 방식이 잘 맞을 수 있습니다',
  },
  임: {
    image: '큰 물처럼 넓게 흐르는 기운',
    earn: '이동하거나 사람을 잇는 일로',
    spend: '흐름이 빨라 잔고가 한곳에 머물지 않을 수 있습니다',
    save: '들어오는 즉시 보관 통장으로 나누는 방식이 잘 맞을 수 있습니다',
  },
  계: {
    image: '이슬처럼 스며들어 채우는 기운',
    earn: '정보와 아이디어로 조용히',
    spend: '움츠러들면 실행이 늦어 기회 비용이 생길 수 있습니다',
    save: '눈에 띄지 않게 조금씩 쌓는 방식이 잘 맞을 수 있습니다',
  },
}

const ELEMENT_MONEY: Record<ElementKey, { role: string; make: string; keep: string }> = {
  wood: {
    role: '키우고 확장하는 힘',
    make: '새로운 시도와 성장이 실제 수입으로 이어질 가능성이 있습니다',
    keep: '일을 넓히기만 하면 남는 돈이 흩어질 수 있어 한 가지를 오래 키우는 편이 낫습니다',
  },
  fire: {
    role: '드러내고 움직이는 힘',
    make: '활동과 표현이 성과로 보일 때 수입으로 연결되기 쉽습니다',
    keep: '움직이는 속도가 빠르면 쓰는 속도도 빨라져 남기는 기준이 더 중요해집니다',
  },
  earth: {
    role: '모으고 지키는 힘',
    make: '신뢰와 기반을 쌓아 오래 남는 수입을 만들기 쉽습니다',
    keep: '너무 움켜쥐면 좋은 기회를 놓칠 수 있어 조금씩 순환시키는 연습이 필요합니다',
  },
  metal: {
    role: '정리하고 값을 매기는 힘',
    make: '원칙과 전문성으로 합당한 값을 받기 쉽습니다',
    keep: '기준이 너무 엄하면 문이 좁아지니 여유 있는 선이 필요합니다',
  },
  water: {
    role: '흐르고 이어 주는 힘',
    make: '사람과의 만남이나 정보 그리고 이동 속에서 수입 기회가 생길 수 있습니다',
    keep: '돈이 빨리 지나치면 한곳에 머물도록 통장을 나누는 편이 좋습니다',
  },
}

const ANIMAL_ENV: Record<string, { fit: string; drain: string }> = {
  쥐: { fit: '빠르게 전환되는 환경', drain: '한 자리에 오래 묶이는 환경' },
  소: { fit: '꾸준히 쌓는 안정적인 환경', drain: '매일 규칙이 바뀌는 환경' },
  호랑이: { fit: '개척과 도전이 있는 환경', drain: '눈치를 오래 봐야 하는 환경' },
  토끼: { fit: '조율과 협업이 중심인 환경', drain: '거칠게 밀어붙이는 환경' },
  용: { fit: '큰 그림과 변화가 있는 환경', drain: '세부만 반복하는 환경' },
  뱀: { fit: '관찰하고 준비한 뒤 움직이는 환경', drain: '즉흥만 강요되는 환경' },
  말: { fit: '활동과 속도가 있는 환경', drain: '대기만 긴 환경' },
  양: { fit: '협력과 돌봄이 있는 환경', drain: '혼자 모든 책임을 지는 환경' },
  원숭이: { fit: '융통과 전환이 많은 환경', drain: '융통 없는 고정 절차만 있는 환경' },
  닭: { fit: '완성도와 기준이 분명한 환경', drain: '대충 넘어가는 환경' },
  개: { fit: '신뢰와 책임이 분명한 환경', drain: '약속이 자주 바뀌는 환경' },
  돼지: { fit: '마무리를 존중하는 여유 있는 환경', drain: '끝없이 새 일만 밀어 넣는 환경' },
}

function joinKr(items: string[]) {
  const list = items.filter(Boolean)
  if (list.length === 0) return ''
  if (list.length === 1) return list[0]
  if (list.length === 2) return `${list[0]} 그리고 ${list[1]}`
  return `${list.slice(0, -1).join(', ')} 그리고 ${list[list.length - 1]}`
}

function toHangulChars(value: string) {
  return Array.from(value)
    .map((ch) => {
      const stem = STEM_HANJA.indexOf(ch)
      if (stem >= 0) return STEM_KR[stem]
      const branch = BRANCH_HANJA.indexOf(ch)
      if (branch >= 0) return BRANCH_KR[branch]
      if (/[\u4e00-\u9fff]/.test(ch)) return ''
      return ch
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
}

function pillarCombo(pillar: Pillar) {
  return `${pillar.stemKr}${pillar.branchKr}`
}

function isWealthShiShen(label: string) {
  return label.includes('재') || label.includes('财')
}

function wealthPillars(pillars: Pillar[]) {
  return pillars.filter((pillar) => [pillar.shiShenGan, ...pillar.shiShenZhi].some(isWealthShiShen))
}

function filterInteractions(result: SajuResult, types: string[]) {
  return result.interactions.filter((item) => types.includes(item.type))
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

function elementTone(count: number, max: number, min: number) {
  if (count <= 0) return '거의 드러나지 않음'
  if (count === max && max > min) return '가장 두드러짐'
  if (count === min) return '상대적으로 적음'
  return '어느 정도 섞여 있음'
}

function diShiKind(label: string): 'expand' | 'hold' | 'shift' {
  if (/장생|長生|관대|冠帶|건록|建祿|제왕|帝旺|양|養|태|胎/.test(label)) return 'expand'
  if (/쇠|衰|병|病|사|死|묘|墓|절|絶/.test(label)) return 'hold'
  return 'shift'
}

function hiddenTheme(stems: string[]) {
  const keys = stems
    .map((g) => toHangulChars(g))
    .map((kr) => {
      if (kr === '갑' || kr === '을') return '오래 쌓아 온 기획력이나 사람을 키운 경험'
      if (kr === '병' || kr === '정') return '아직 본업 항목으로 쓰지 않은 표현력이나 전문성'
      if (kr === '무' || kr === '기') return '이미 쌓아 둔 신뢰와 실무 내공'
      if (kr === '경' || kr === '신') return '품질과 기준으로 값을 받는 기술'
      if (kr === '임' || kr === '계') return '오래 알고 지낸 사람이나 정보력'
      return ''
    })
    .filter(Boolean)
  return [...new Set(keys)].slice(0, 2)
}

function incomePath(result: SajuResult, he: Interaction[], wealth: Pillar[]) {
  if (he.length && (result.dayMasterStemKr === '을' || result.dayMasterStemKr === '임' || result.dominant.key === 'water')) {
    return {
      kind: 'network',
      label: '지인과 일을 나눌 때 수입이 커지는 편',
      detail: '지인이 일을 소개하거나 역할을 나눠 프로젝트를 진행할 때 성과가 월급이나 대금으로 바뀌기 쉽습니다.',
    }
  }
  if (wealth.some((p) => p.key === 'month')) {
    return {
      kind: 'social',
      label: '직장이나 고객을 상대하는 일에서 성과가 수입으로 이어지는 편',
      detail: '사람과 직접 소통하는 업무나 거래처를 상대하는 일에서 성과가 월급이나 수수료로 이어질 수 있습니다.',
    }
  }
  if (wealth.some((p) => p.key === 'hour')) {
    return {
      kind: 'performance',
      label: '일을 끝까지 마감할 때 수입이 실제로 들어오는 편',
      detail: '시작보다 끝내는 속도와 완성도가 대금이 들어오는 시점을 가릅니다.',
    }
  }
  if (result.dayMaster.key === 'earth' || result.dominant.key === 'earth') {
    return {
      kind: 'steady',
      label: '한 가지를 오래 반복해 쌓는 수입이 잘 맞는 편',
      detail: '여러 일을 동시에 벌기보다 남는 구조를 반복하는 편이 마음이 편할 수 있습니다.',
    }
  }
  if (result.dayMaster.key === 'fire' || result.dominant.key === 'fire') {
    return {
      kind: 'visible',
      label: '활동량과 성과가 드러날 때 수입이 커지는 편',
      detail: '눈에 보이는 결과와 짧은 정산 주기가 동기와 현금을 함께 지키기 쉽습니다.',
    }
  }
  if (!wealth.length) {
    return {
      kind: 'indirect',
      label: '기술이나 신뢰가 나중에 수입으로 바뀌는 편',
      detail: '당장 재물 기운이 약해 보여도 당신이 쌓은 능력과 평판이 시간이 지나 돈으로 바뀔 수 있습니다.',
    }
  }
  return {
    kind: 'self',
    label: '스스로 정한 태도와 선택이 수입의 문이 되는 편',
    detail: '주변 분위기보다 스스로 정한 방식에 오래 머물 때 실제 수입으로 연결되기 쉽습니다.',
  }
}

function clashSpend(stemKr: string, hasChong: boolean) {
  const base = STEM_MONEY[stemKr]?.spend ?? '계획이 흔들릴 때 지출이 커질 수 있습니다'
  if (hasChong) {
    return `${base}. 서로 다른 기운이 강하게 부딪히는 구조가 있어 급하게 맺는 계약이나 관계 때문에 생기는 지출로 나타나기 쉽습니다.`
  }
  return `${base}. 큰 충돌이 없어도 익숙하지 않은 판단에서는 같은 구멍이 다시 열릴 수 있습니다.`
}

type PeriodMode = 'widen' | 'earnCareful' | 'stabilize' | 'focus' | 'drive' | 'balance'

function periodMode(d: DaYunEntry): PeriodMode {
  const gan = d.ganElement.key
  const zhi = d.zhiElement.key
  const has = (k: ElementKey) => gan === k || zhi === k
  if (has('fire') && has('earth')) return 'drive'
  if (has('fire') && has('water')) return 'widen'
  if (has('wood') && has('water')) return 'earnCareful'
  if (has('wood') && has('earth')) return 'stabilize'
  if (has('water') && has('metal')) return 'focus'
  if (has('earth') && has('metal')) return 'stabilize'
  if (has('fire') && has('metal')) return 'earnCareful'
  if (has('wood') && has('metal')) return 'earnCareful'
  if (has('fire') && has('wood')) return 'widen'
  if (has('earth') && has('water')) return 'balance'
  const expandKeys: ElementKey[] = ['wood', 'fire']
  const keepKeys: ElementKey[] = ['earth', 'metal']
  if (keepKeys.includes(gan) && keepKeys.includes(zhi)) return 'stabilize'
  if (expandKeys.includes(gan) || expandKeys.includes(zhi)) return 'widen'
  return 'balance'
}

function daYunPortrait(d: DaYunEntry, result: SajuResult, previous?: DaYunEntry | null) {
  const gan = d.ganElement.key
  const zhi = d.zhiElement.key
  const mode = periodMode(d)
  const expand = mode === 'widen' || mode === 'drive'
  const keep = mode === 'stabilize' || mode === 'focus'
  const pair = `${withGwaWa(d.ganElement.kr)} ${d.zhiElement.kr}`

  let headline = `${pair}의 기운이 함께하는 동안 익숙한 속도를 유지하는 편이 좋습니다.`
  let detail = '늘리는 일과 정리하는 일을 한쪽에만 치우치지 않는 것이 도움이 됩니다.'

  if (mode === 'drive') {
    headline = '스스로 움직이되 이미 있는 기반을 함께 다지는 시기입니다.'
    detail = '활동을 멈추라는 뜻이 아니라 새 일을 많이 열기보다 남는 돈을 지키는 쪽이 편할 수 있습니다.'
  } else if (mode === 'widen') {
    headline = '새로운 수입 기회를 넓혀 보기 좋은 시기입니다.'
    detail = '소개나 정보가 실제 수입 후보로 들어올 수 있습니다. 기존 수입이 흔들리지 않는 선에서만 새 통로를 시험하는 편이 잘 맞을 수 있습니다.'
  } else if (mode === 'earnCareful') {
    headline = '수입을 늘리되 가격과 조건 그리고 계약을 더 꼼꼼히 봐야 하는 시기입니다.'
    detail = '새 일을 시험할 여지는 있지만 돈이 빨리 흩어지지 않도록 한곳에 모아 두는 습관이 필요합니다.'
  } else if (mode === 'stabilize') {
    headline = '확장보다 이미 가진 자산과 수입을 안정적으로 관리하는 시기입니다.'
    detail = '지금까지 쌓인 기반을 붙잡고 남는 돈을 정리하는 쪽이 새 일을 많이 여는 것보다 맞을 수 있습니다.'
  } else if (mode === 'focus') {
    headline = '범위를 넓힐 수는 있으나 여러 곳으로 나누기보다 핵심을 집중해 키우는 시기입니다.'
    detail = '사람과 정보가 오가는 일은 도움이 되지만 조건과 기준으로 걸러 분산을 줄이는 편이 좋습니다.'
  } else {
    headline = '늘리는 일과 정리하는 일을 함께 봐야 하는 시기입니다.'
    detail = '한쪽으로만 치우치면 속도는 나는데 잔고가 따라오지 않을 수 있습니다.'
  }

  if (gan === result.weakest.key || zhi === result.weakest.key) {
    if (mode === 'widen' || mode === 'drive') {
      detail = `평소 약했던 ${result.weakest.kr}의 힘을 보완하는 일도 함께 두세요. ${detail}`
    }
  }

  let shift = ''
  if (previous) {
    const prev = periodMode(previous)
    if (prev !== mode) {
      if (mode === 'widen') shift = '지키는 속도보다 사람을 만나 폭을 여는 일이 앞에 놓입니다.'
      else if (mode === 'earnCareful') shift = '벌기만 하기보다 조건과 잔고를 함께 챙기는 일이 중요해집니다.'
      else if (mode === 'stabilize') shift = '속도를 내기보다 이미 가진 것을 붙잡는 일이 앞에 놓입니다.'
      else if (mode === 'focus') shift = '많이 벌리기보다 핵심만 남기는 선택이 중요해집니다.'
      else if (mode === 'drive') shift = '움직임은 이어가되 기반을 함께 다지는 일이 중요해집니다.'
      else shift = '한 방향으로만 밀기보다 속도와 정리를 같이 보는 일이 중요해집니다.'
    }
  }

  return { headline, detail, shift, expand, keep, mode, pair }
}

function pickIncomeShapes(
  path: ReturnType<typeof incomePath>,
  result: SajuResult,
): { primary: { label: string; why: string }; secondary: { label: string; why: string } } {
  if (path.kind === 'network') {
    return {
      primary: {
        label: '협업형',
        why: '사람과 일을 나눌 때 성과가 대금으로 바뀌는 결이 읽힙니다. 혼자 끝까지 쥐기보다 역할을 나눈 수입이 잘 맞을 수 있습니다.',
      },
      secondary: {
        label: '프로젝트형',
        why: '한 건이 끝나면 정산이 보이는 단위가 현금 리듬과 잘 맞을 수 있습니다.',
      },
    }
  }
  if (path.kind === 'social') {
    return {
      primary: {
        label: '월급형',
        why: '직장이나 고객처럼 반복되는 관계 안에서 성과가 수입으로 이어질 가능성이 있습니다.',
      },
      secondary: {
        label: '성과형',
        why: '사람 앞에서 결과가 드러날 때 보상이 따라오기 쉬운 편입니다.',
      },
    }
  }
  if (path.kind === 'performance') {
    return {
      primary: {
        label: '성과형',
        why: '시작보다 마감과 완성도가 돈이 들어오는 시점을 가릅니다.',
      },
      secondary: {
        label: '프로젝트형',
        why: '끝나는 시점이 분명한 일에서 대금이 보이기 쉽습니다.',
      },
    }
  }
  if (path.kind === 'steady') {
    return {
      primary: {
        label: '월급형',
        why: '한 가지를 오래 반복해 쌓는 수입이 마음에 잘 맞을 수 있습니다.',
      },
      secondary: {
        label: '부수입형',
        why: '본업을 흔들지 않는 작은 통로를 곁에 두는 방식이 부담이 적을 수 있습니다.',
      },
    }
  }
  if (path.kind === 'visible') {
    return {
      primary: {
        label: '성과형',
        why: '활동과 결과가 눈에 보일 때 수입이 따라오기 쉬운 편입니다.',
      },
      secondary: {
        label: '사업형',
        why: '스스로 판을 열고 짧게 확인하는 리듬이 동기와 현금을 함께 지키기 쉽습니다. 사업을 하라는 뜻이 아니라 결과가 보이는 구조가 잘 맞을 수 있다는 뜻입니다.',
      },
    }
  }
  if (path.kind === 'indirect') {
    return {
      primary: {
        label: '부수입형',
        why: '당장의 항목보다 쌓인 능력과 평판이 나중에 돈으로 바뀌는 결이 있습니다.',
      },
      secondary: {
        label: '프로젝트형',
        why: '작은 건부터 끝내 보이면 신뢰가 대금으로 이어질 가능성이 있습니다.',
      },
    }
  }
  const businessFirst = result.dayMaster.key === 'metal' || result.dominant.key === 'metal'
  return businessFirst
    ? {
        primary: {
          label: '사업형',
          why: '스스로 정한 기준과 선택이 수입의 문이 되는 편입니다. 특정 업종을 찍는 것은 아닙니다.',
        },
        secondary: {
          label: '프로젝트형',
          why: '범위를 정해 끝내면 값이 보이기 쉬운 편입니다.',
        },
      }
    : {
        primary: {
          label: '프로젝트형',
          why: '스스로 정한 방식에 오래 머물 때 실제 수입으로 연결되기 쉽습니다.',
        },
        secondary: {
          label: '월급형',
          why: '흔들리지 않는 기본 수입이 있으면 선택이 덜 급해질 수 있습니다.',
        },
      }
}

function cautionTop3(
  stemKr: string,
  hasChong: boolean,
  hasHe: boolean,
  pathKind: string,
  hourKind: 'expand' | 'hold' | 'shift',
): string[] {
  const pool: string[] = []
  if (stemKr === '을' || stemKr === '기' || hasHe) {
    pool.push('관계 분위기 때문에 급하게 돈을 정하는 것')
  }
  if (stemKr === '갑' || stemKr === '임' || stemKr === '병' || pathKind === 'visible' || pathKind === 'network') {
    pool.push('여러 일을 동시에 벌여 정산이 흐려지는 것')
  }
  if (stemKr === '경' || stemKr === '병' || hasChong) {
    pool.push('큰 지출이나 계약을 즉흥적으로 끝내는 것')
  }
  if (stemKr === '무' || stemKr === '기') {
    pool.push('결정을 미루다 한 번에 큰돈을 움직이게 되는 것')
  }
  if (stemKr === '정' || stemKr === '계' || hourKind === 'shift') {
    pool.push('생각이 많아져 실행과 정산이 밀리는 것')
  }
  if (stemKr === '신') {
    pool.push('기준이 흔들리거나 너무 가려 타이밍을 놓치는 것')
  }
  const unique = [...new Set(pool)]
  while (unique.length < 3) {
    const extra = ['들어온 돈을 쓰기 전에 나눠 두지 않는 것', '기대 수입을 확정 수입처럼 쓰는 것', '단기 현금과 오래 둘 돈을 한곳에 섞는 것']
    for (const item of extra) {
      if (!unique.includes(item)) unique.push(item)
      if (unique.length >= 3) break
    }
  }
  return unique.slice(0, 3)
}

function keepHabits(stemKr: string, hasChong: boolean, hasHe: boolean, hourUnknown: boolean): string[] {
  const items: string[] = []
  if (stemKr === '임' || stemKr === '병' || stemKr === '갑') {
    items.push('돈이 들어온 직후 일부를 쓰기 전에 다른 칸으로 나누어 두기')
  }
  if (stemKr === '경' || hasChong) {
    items.push('큰 지출과 서명은 그날 밤에 끝내지 않고 숫자만 적어 다음 날 다시 보기')
  }
  if (hasHe || stemKr === '을') {
    items.push('사람 앞에서 돈을 약속하기 전에 범위와 대가를 한 줄로 말하기')
  }
  if (stemKr === '무' || stemKr === '기') {
    items.push('미뤄 둔 큰 결정을 한날에 몰아 하지 않고 항목과 날짜를 나눠 적기')
  }
  if (stemKr === '정' || stemKr === '계') {
    items.push('생각이 많아진 주에는 새 지출을 열지 않고 이미 약속된 돈만 처리하기')
  }
  if (hourUnknown) {
    items.push('매주 같은 요일에 잔고와 나갈 돈을 한 줄로 적어 보기')
  } else if (items.length < 3) {
    items.push('새 일을 열기 전에 끝나는 날짜를 먼저 적기')
  }
  return [...new Set(items)].slice(0, 4)
}

const STEM_ELEMENT: Record<string, ElementKey> = {
  갑: 'wood',
  을: 'wood',
  병: 'fire',
  정: 'fire',
  무: 'earth',
  기: 'earth',
  경: 'metal',
  신: 'metal',
  임: 'water',
  계: 'water',
}

function monthMoneyLine(
  monthNum: number,
  ganZhi: string | undefined,
  result: SajuResult,
  hasHe: boolean,
  hasChong: boolean,
): string {
  if (!ganZhi) {
    return `${monthNum}월은 이번 계산에서 달의 세부 흐름이 비어 있습니다. 한 해의 큰 방향만 기준으로 수입과 고정 지출을 점검해 보세요.`
  }
  const nameKr = toHangulChars(ganZhi)
  const gan = nameKr.slice(0, 1)
  const branch = nameKr.slice(-1)
  const zhiEl = BRANCH_ELEMENT[branch]
  const ganEl = STEM_ELEMENT[gan]
  const el = zhiEl ?? ganEl
  if (!el) {
    return `${monthNum}월은 돈의 출입을 한 줄로 적어 보는 달이 될 수 있습니다. 늘릴지 지킬지를 한 문장으로 정해 보세요.`
  }
  const role = ELEMENT_MONEY[el].role
  const mixed = ganEl && zhiEl && ganEl !== zhiEl

  if (el === result.dominant.key) {
    return `${monthNum}월은 ${role}이 앞에 놓이기 쉬운 달입니다. 새 수입 후보는 조건만 선명히 보고 본업 리듬이 흔들리지 않는 한 건만 검토하는 편이 잘 맞을 수 있습니다.`
  }
  if (el === result.weakest.key) {
    return `${monthNum}월은 돈을 지키는 일이 먼저인 달입니다. 투자나 큰 계약은 숫자를 따로 적어 두고 생활비가 먼저인지 확인해 보세요.`
  }
  if (el === 'water') {
    if (hasHe) {
      return `${monthNum}월은 소개나 연결이 돈과 맞닿기 쉬운 달입니다. 사람이 문을 열어 줄 수 있으니 범위와 대가를 먼저 밝히는 쪽이 도움이 됩니다.`
    }
    return `${monthNum}월은 정보가 오가고 돈이 머물지 않기 쉬운 달입니다. 들어온 금액의 일부를 바로 쓰기보다 보관 칸으로 옮기는 편이 잘 맞을 수 있습니다.`
  }
  if (el === 'fire') {
    return `${monthNum}월은 드러내고 실행하기 좋은 공기가 있을 수 있습니다. 활동은 이어가되 성과가 보이면 보상의 일부를 먼저 떼어 두는 습관이 도움이 됩니다.`
  }
  if (el === 'wood') {
    return `${monthNum}월은 키우고 넓히려는 마음이 앞설 수 있는 달입니다. 성장을 위한 지출이더라도 이번 달 현금이 버티는지부터 보는 편이 안전할 수 있습니다.`
  }
  if (el === 'earth') {
    return `${monthNum}월은 모으고 점검하는 힘이 살아나기 쉬운 달입니다. 고정 지출과 남는 돈을 정리하고 새 판을 급히 열지 않는 편이 잘 맞을 수 있습니다.`
  }
  if (el === 'metal') {
    const extra = hasChong ? ' 계획이 흔들릴 수 있으니 기한에 쫓긴 서명보다 조건을 다시 읽는 편이 도움이 됩니다.' : ''
    return `${monthNum}월은 값과 조건을 가르기 좋은 달입니다. 가격을 다시 적고 애매한 약속은 범위만 줄여 두는 편이 돈을 지켜 줄 수 있습니다.${extra}`
  }
  const mixNote = mixed ? ' 앞뒤 기운이 달라 선택이 갈리기 쉬우니 늘리는 일과 남기는 일을 같은 날에 하지 않는 편이 리듬을 지켜 줍니다.' : ''
  return `${monthNum}월은 ${role} 쪽으로 무게가 기울 수 있습니다. 수입이 보이면 그중 얼마를 남길지만 한 줄로 정해 보세요.${mixNote}`
}

export function buildWealthDeepPages(
  result: SajuResult,
  name: string,
  hourUnknown: boolean,
): ThemeDeepPage[] {
  const day = result.pillars.find((p) => p.key === 'day')
  const month = result.pillars.find((p) => p.key === 'month')
  const hour = result.pillars.find((p) => p.key === 'hour')
  const combo = day ? pillarCombo(day) : result.dayMasterStemKr
  const stemKr = result.dayMasterStemKr
  const stemMoney = STEM_MONEY[stemKr] ?? STEM_MONEY.갑
  const wealth = wealthPillars(result.pillars)
  const he = filterInteractions(result, ['천간합', '지지육합', '지지삼합'])
  const chong = filterInteractions(result, ['천간충', '지지충', '지지형', '지지해', '원진'])
  const daYun = currentDaYun(result)
  const seun = currentLiuNian(result)
  const upcoming = result.daYun.filter((_, i) => i > result.currentDaYunIndex).slice(0, 4)
  const counts = result.elementCounts
  const values = Object.values(counts)
  const max = Math.max(...values)
  const min = Math.min(...values)
  const elementKeys: ElementKey[] = ['wood', 'fire', 'earth', 'metal', 'water']
  const strongEl = ELEMENT_MONEY[result.dominant.key]
  const softEl = ELEMENT_MONEY[result.weakest.key]
  const daYunName = daYun ? `${daYun.stemKr}${daYun.branchKr}` : ''
  const path = incomePath(result, he, wealth)
  const env = month ? ANIMAL_ENV[month.animal] : null
  const hourKind = hour ? diShiKind(hour.diShi) : 'shift'
  const dayKind = day ? diShiKind(day.diShi) : 'shift'
  const hidden = hiddenTheme(result.pillars.flatMap((p) => p.hideGan))
  const hasKong = result.pillars.some((p) => p.xunKong)
  const spendLine = clashSpend(stemKr, chong.length > 0)
  const sameCore = result.dayMaster.key === result.dominant.key
  const nowPortrait = daYun ? daYunPortrait(daYun, result) : null
  const nextPortrait = upcoming[0] ? daYunPortrait(upcoming[0], result, daYun) : null

  const shapes = pickIncomeShapes(path, result)
  const cautions = cautionTop3(stemKr, chong.length > 0, he.length > 0, path.kind, hourKind)
  const habits = keepHabits(stemKr, chong.length > 0, he.length > 0, hourUnknown)
  const monthLines = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((monthNum) => {
    const entry = result.currentLiuYue.find((item) => item.month === monthNum)
    return monthMoneyLine(monthNum, entry?.ganZhi, result, he.length > 0, chong.length > 0)
  })
  const wealthPathLines = wealth.length
    ? wealth.map((p) => {
        if (p.key === 'year') return '오래 이어지는 배경에서 수입이 생길 수 있습니다. 한 번 열린 길이 쉽게 끊기지 않는 편입니다.'
        if (p.key === 'month') return '직장이나 고객을 상대하는 일에서 성과가 수입으로 이어질 가능성이 있습니다.'
        if (p.key === 'day') return '환경보다 스스로 정한 선택과 태도가 수입의 문이 되기 쉬운 편입니다.'
        return '일을 끝까지 마감할 때 대금이 들어오기 쉽습니다. 끝내는 힘이 실제 수입 시점을 가릅니다.'
      })
    : ['당장 재물 항목이 약해 보여도 쌓인 능력과 신뢰를 거쳐 나중에 수입이 될 수 있습니다.']
  const oneSentence = `${name}님은 ${stemMoney.earn} 움직이며 ${path.label}입니다.`
  const nowFocus = nowPortrait
    ? `${nowPortrait.headline} ${nowPortrait.detail}`
    : '지금 십 년을 특정하지 못했다면 버는 결을 지키되 남는 돈을 먼저 챙기는 편이 흔들리지 않습니다.'

  return [
    {
      page: 1,
      title: '전체적인 재물 구조',
      summary: `${name}님은 ${path.label}입니다. 돈을 만들 때는 ${stemMoney.earn} 버는 결이 잘 맞습니다. 지킬 때는 ${softEl.keep}`,
      visual: {
        kind: 'facts',
        items: [
          { label: '나를 나타내는 조합', value: combo },
          { label: '돈을 만드는 결', value: stemMoney.earn },
          { label: '두드러진 흐름', value: `${result.dominant.kr} · ${strongEl.role}` },
          { label: '보완이 필요한 흐름', value: `${result.weakest.kr} · ${softEl.role}` },
        ],
      },
      highlights: [
        `만드는 방식: ${stemMoney.earn} 움직일 때 성과가 수입으로 이어질 가능성이 있습니다.`,
        `지키는 방식: ${softEl.keep}`,
        sameCore
          ? '움직이는 방식: 남의 속도보다 스스로 정한 원칙으로 돈을 밀기 쉬운 편입니다.'
          : '움직이는 방식: 직장이나 거래의 공기가 수입의 크기에 영향을 주기 쉬운 편입니다.',
      ],
      body: [
        `사주에서 나를 나타내는 중심 기운을 일간이라고 합니다. 쉽게 말하면 돈 앞에서 먼저 나오는 태도입니다. ${quotedWith(stemKr, eunNeun)} ${stemMoney.image}${euroRo(stemMoney.image)} 읽히며 '${combo}' 조합이 현실에서 돈을 다루는 첫 얼굴입니다.`,
        `두드러진 힘은 ${result.dominant.kr}입니다. 일상에서는 ${strongEl.role}으로 나타납니다. ${strongEl.make} 상대적으로 ${withEunNeun(result.weakest.kr)} ${softEl.role}이 약해 보일 수 있습니다. 부족한 것이 실패라는 뜻이 아니라 버는 속도와 남기는 속도가 다르다는 뜻입니다.`,
        sameCore
          ? '나를 나타내는 힘과 가장 두드러진 힘이 같아서 주변의 속도보다 스스로 정한 원칙으로 돈을 밀기 쉬운 편입니다. 전체 구조는 확장과 주도 쪽에 무게가 있습니다.'
          : `나를 나타내는 ${result.dayMaster.kr}${gwaWa(result.dayMaster.kr)} 두드러진 ${result.dominant.kr}의 성격이 달라 혼자만의 속도보다 직장이나 거래의 공기가 수입 크기에 영향을 주기 쉬운 편입니다.`,
        `돈을 만들 때는 ${stemMoney.earn} 움직일 때 강점이 살아날 가능성이 있습니다. 남기는 쪽은 ${softEl.keep}`,
        hourUnknown
          ? '출생시간이 입력되지 않아 시간에 관련된 부분은 참고용으로 해석됩니다. 실행과 대금이 들어오는 시점은 실제 생활 습관과 함께 읽어 주세요.'
          : '입력하신 출생 시간과 지역 시차를 반영해 계산했습니다.',
      ],
    },
    {
      page: 2,
      title: '돈을 대하는 방식',
      summary: `돈을 벌 때는 ${stemMoney.earn} 움직이는 편이 자연스럽습니다. 쓸 때는 ${stemMoney.spend}. 모을 때는 ${stemMoney.save}`,
      visual: {
        kind: 'facts',
        items: [
          { label: '기본 태도', value: stemKr },
          { label: '벌 때의 결', value: stemMoney.earn },
        ],
      },
      body: [
        `'${combo}'의 앞자리 ${quotedWith(stemKr, eunNeun)} 돈 앞의 기본 태도입니다. ${stemMoney.image}이므로 기회가 와도 그 태도가 먼저 나옵니다.`,
        `벌 때는 ${stemMoney.earn} 움직이는 장면이 자연스럽습니다. 월급이나 대금이 들어온 날에도 다음 계획부터 그리기 쉬운 편입니다.`,
        `쓸 때는 ${stemMoney.spend}. 장바구니나 계약서 앞에서 그 버릇이 먼저 손을 뻗습니다.`,
        `모을 때는 ${stemMoney.save}. 버는 힘만 쓰면 쓰는 속도가 빨라지고 남기는 힘이 약해질 수 있습니다.`,
      ],
    },
    {
      page: 3,
      title: '돈이 만들어지는 방식',
      summary: `상대적으로 ${shapes.primary.label} 수입이 잘 맞을 수 있습니다. 곁에 ${shapes.secondary.label}을 두는 방식도 무리가 적을 수 있습니다.`,
      highlights: [
        `${shapes.primary.label}: ${shapes.primary.why}`,
        `${shapes.secondary.label}: ${shapes.secondary.why}`,
      ],
      body: [
        '직업 이름을 찍는 분석이 아닙니다. 성과가 언제 통장에 찍히는지를 보는 것입니다. 월급형, 프로젝트형, 성과형, 협업형, 부수입형 그리고 사업형 가운데 상대적으로 숨이 덜 가쁜 결을 고른 것입니다.',
        `${shapes.primary.label}이 앞에 놓입니다. ${shapes.primary.why}`,
        `${shapes.secondary.label}은 본업을 흔들지 않는 보조 결로 읽힙니다. ${shapes.secondary.why}`,
        '특정 직업을 바꾸라는 뜻이 아닙니다. 지금 하는 일 안에서도 정산 단위와 보상 방식을 그 결에 가깝게 맞추면 됩니다.',
      ],
    },
    {
      page: 4,
      title: '오행으로 보는 돈의 흐름',
      summary: `${withEunNeun(result.dominant.kr)} ${strongEl.role}${eulReul(strongEl.role)} 이끕니다. ${withEunNeun(result.weakest.kr)} ${softEl.role}${eulReul(softEl.role)} 보완할 때 버는 속도와 남는 속도가 맞춰질 수 있습니다.`,
      visual: {
        kind: 'bars',
        items: elementKeys.map((key) => ({
          label: `${ELEMENTS[key].kr} · ${ELEMENT_MONEY[key].role}`,
          value: counts[key],
          color: ELEMENTS[key].color,
          tone: elementTone(counts[key], max, min),
        })),
      },
      body: [
        '사주에서 오행은 나무, 불, 흙, 쇠 그리고 물의 다섯 기운입니다. 쉽게 말하면 돈을 키우고 드러내고 모으고 정리하고 흐르게 하는 힘의 비율입니다. 숫자가 많고 적음보다 어떤 힘이 만들고 어떤 힘이 남기는지가 중요합니다.',
        `${withEunNeun(result.dominant.kr)} 가장 두드러집니다. ${strongEl.make} ${stemMoney.earn} 버는 태도와 만나면 수입을 키우는 속도가 빨라질 수 있습니다.`,
        `${withEunNeun(result.weakest.kr)} 상대적으로 적습니다. 나쁜 점수라는 뜻이 아닙니다. ${softEl.keep}`,
        `${result.dominant.kr}만 따르면 만들기는 쉬운데 정리가 늦고 ${result.weakest.kr}만 의식하면 문이 좁아질 수 있습니다. 둘을 같은 날에 밀어붙이기보다 무게를 나누는 편이 잘 맞을 수 있습니다.`,
      ],
    },
    {
      page: 5,
      title: '돈이 들어오는 경로',
      summary: wealth.length
        ? '성과가 실제 수입으로 바뀌는 자리가 사주에 찍혀 있습니다. 직업보다 그 자리가 언제 통장에 닿는지를 보면 됩니다.'
        : '직접 재물 자리가 약해 보여도 능력과 신뢰를 거쳐 들어오는 우회 경로가 있을 수 있습니다.',
      highlights: wealthPathLines,
      body: [
        '재물과 맞닿는 자리는 직업 이름이 아니라 돈이 들어오는 통로입니다. 연 단위의 배경, 직장이나 고객, 나의 선택 그리고 마감의 손 가운데 어디에 무게가 있는지를 봅니다.',
        wealth.length
          ? `${path.detail} ${stemMoney.earn} 버는 태도와 겹치면 그 통로가 더 선명해집니다.`
          : `${path.detail} 재물 자리가 약하다고 수입이 없다는 뜻이 아닙니다. ${stemMoney.earn} 강점을 우회로 삼을 수 있습니다.`,
        he.length
          ? '사람 사이에서 새 일이 소개되는 길이 열려 있을 수 있습니다. 그 길은 수입 통로 중 하나일 뿐이며 조건이 흐리면 수입보다 오해가 먼저 쌓일 수 있습니다.'
          : '사람 연결이 약하면 지분을 나누는 일보다 스스로 정산이 끝나는 통로가 마음이 편할 수 있습니다.',
      ],
    },
    {
      page: 6,
      title: '돈이 새어나가는 패턴',
      summary: spendLine,
      highlights: habits,
      body: [
        '서로 다른 기운이 강하게 부딪히는 구조가 있으면 계획보다 실제 지출이나 일정이 갑자기 달라질 수 있습니다. 이별이나 질병이 아니라 돈의 타이밍이 어긋나는 신호로 읽습니다.',
        spendLine,
        chong.length
          ? '현실에서는 기한에 쫓긴 서명, 분위기에 맞춘 부담 그리고 수입보다 빨라지는 지출로 나타나기 쉽습니다.'
          : '큰 충돌이 없어도 같은 쓰는 습관이 반복되면 구멍이 다시 열립니다.',
        `돈을 지키는 방식은 앞에서 읽힌 버릇과 맞춰야 합니다. ${habits.map((item) => `${item}.`).join(' ')}`,
      ],
    },
    {
      page: 7,
      title: '사람과 환경이 돈에 미치는 영향',
      summary: env
        ? `${env.fit}에서 재물 흐름이 살아나고 ${env.drain}에서는 같은 노력도 덜 남을 수 있습니다.`
        : '직장이나 거래처처럼 사람과 맞닿는 환경이 수입의 효율을 가릅니다.',
      visual: month
        ? {
            kind: 'facts',
            items: [
              { label: '직장·거래와 맞닿는 기운', value: pillarCombo(month) },
              { label: '잘 맞는 결', value: env?.fit ?? '환경에 따라 갈림' },
            ],
          }
        : undefined,
      body: [
        '태어난 달의 기둥은 직장이나 거래처처럼 세상과 맞닿아 자원을 얻는 토양입니다. 직업 이름보다 어떤 공기에서 돈이 잘 남는지가 중요합니다.',
        month && env
          ? `'${pillarCombo(month)}'에는 ${month.animal}의 리듬이 섞여 있습니다. ${env.fit}에서는 성과가 실제 수입으로 바뀌기 쉽고 ${env.drain}에서는 노력 대비 남는 돈이 줄어들 수 있습니다.`
          : '달의 기둥을 읽지 못해 환경은 다른 기둥과 함께 참고합니다.',
        '사람이 많은 자리가 항상 이득은 아닙니다. 소음과 눈치가 많으면 같은 성과도 현금으로 덜 남을 수 있습니다. 반대로 너무 고요한 자리는 기회가 늦게 보일 수 있습니다. 내 토양에 맞는 밀도만 고르면 됩니다.',
      ].filter(Boolean),
    },
    {
      page: 8,
      title: '실행력과 수입 구조',
      summary: hourUnknown
        ? '출생시간이 입력되지 않아 실행력은 참고용입니다. 정산 요일을 정해 마감을 눈에 보이게 하는 편이 좋습니다.'
        : hourKind === 'expand'
          ? '시작과 확장은 빠른 편이라 짧은 주기로 결과를 확인하는 실행이 대금이 들어오는 데 잘 맞을 수 있습니다.'
          : hourKind === 'hold'
            ? '꾸준히 쌓고 지키는 실행이 잘 맞을 수 있습니다. 새 일을 많이 열기보다 끝내는 속도가 수입을 가릅니다.'
            : '시작과 마감의 속도가 어긋나기 쉬워 마감일을 먼저 적는 실행이 필요합니다.',
      visual: hour
        ? {
            kind: 'facts',
            items: [
              { label: '실행의 기운', value: hourUnknown ? '참고용' : pillarCombo(hour) },
              { label: '실행의 결', value: hourUnknown ? '생활 습관으로 보완' : hourKind === 'expand' ? '속도를 내는 편' : hourKind === 'hold' ? '쌓아 가는 편' : '전환이 잦은 편' },
            ],
          }
        : undefined,
      body: [
        '태어난 시의 기둥은 계획한 돈을 실제로 움직이게 하는 손입니다. 자녀나 가정의 이야기가 아니라 대금이 들어오고 마감이 끝나는 리듬입니다.',
        hourUnknown
          ? '출생시간이 입력되지 않아 시간에 관련된 부분은 참고용으로 해석됩니다. 매주 같은 날에 잔고를 확인하는 습관으로 보완해 주세요.'
          : hourKind === 'expand'
            ? `'${hour ? pillarCombo(hour) : ''}' 리듬은 속도를 내기 쉽습니다. 시작은 빠른데 마무리가 밀리면 현금이 늦게 들어옵니다. 짧은 주기 정산이 잘 맞을 수 있습니다.`
            : hourKind === 'hold'
              ? `'${hour ? pillarCombo(hour) : ''}' 리듬은 쌓아 가는 편입니다. 새 일을 많이 열기보다 하나를 끝내는 속도가 수입의 질을 가릅니다.`
              : `'${hour ? pillarCombo(hour) : ''}' 리듬은 전환이 잦습니다. 시작과 마감이 어긋나기 쉬우니 마감일을 먼저 적고 그다음에 시작하는 편이 좋습니다.`,
        `앞에서 고른 ${shapes.primary.label}이 실제 돈이 되려면 이 손의 속도가 맞아야 합니다. 생각만 많고 마감이 없으면 구조가 좋아도 통장이 늦게 움직입니다.`,
      ],
    },
    {
      page: 9,
      title: '숨겨진 재물 자원',
      summary: hidden.length
        ? `당장 수입으로 보이지 않지만 시간이 지나 활용할 수 있는 자원이 있습니다. ${joinKr(hidden)}처럼 이미 가지고 있으면서도 아직 돈으로 쓰지 않은 힘이 있을 수 있습니다.`
        : '숨은 자원보다 이미 보이는 수입 구조를 다듬는 편이 먼저일 수 있습니다.',
      highlights: hidden.length
        ? hidden.map((item) => `${withEunNeun(item)} 당장의 월급 항목이 아니라 나중에 부수입이나 전문성으로 쓰일 수 있습니다.`)
        : ['지금은 보이는 통로를 단순화하는 것이 우선일 수 있습니다.'],
      body: [
        '겉으로 바로 드러나지 않는 기운은 지금 안 쓰는 능력으로 읽으면 됩니다.',
        hidden.length
          ? `${joinKr(hidden)}처럼 이미 가지고 있는 힘이 있습니다. 본업만 보지 말고 오래 쌓인 경험, 기술, 오래된 인연 그리고 이미 가진 능력을 자산 목록에 올려 두는 편이 맞습니다.`
          : '숨은 자원이 뚜렷하지 않으면 억지로 부수입을 만들기보다 이미 있는 수입 통로를 깊게 쓰는 편이 낫습니다.',
        '큰돈이 생긴다는 보장은 아닙니다. 익숙한 태도만 쓰고 숨어 있는 힘을 안 쓰면 버는 길이 좁아 보일 수 있습니다.',
      ],
    },
    {
      page: 10,
      title: '돈의 흐름과 리듬',
      summary:
        dayKind === 'expand' || hourKind === 'expand'
          ? '속도를 내는 구간과 지키는 구간이 함께 있습니다. 늘리는 시도를 검토하되 들어온 돈을 바로 다음 계획에 묶지 않는 편이 좋습니다.'
          : '속도를 내기보다 지키는 리듬이 더 또렷합니다. 무리한 확장보다 현금이 남는 주기를 만드는 것이 중요할 수 있습니다.',
      body: [
        '돈이 들어오고 나가는 페이스는 시기마다 다릅니다. 속도를 낼 때와 지킬 때로 나누면 충분합니다.',
        dayKind === 'expand'
          ? '나를 나타내는 리듬에서는 붙잡는 힘이 살아 있어 수입을 늘리는 시도가 잘 맞을 수 있습니다. 다만 들어온 돈을 바로 새 계획에 연결하면 속도만 빠르고 잔고는 느릴 수 있습니다.'
          : '나를 나타내는 리듬에서는 지키는 결이 더 또렷합니다. 초조하게 판을 키우기보다 반복 가능한 수입을 먼저 두는 편이 맞을 수 있습니다.',
        hourUnknown
          ? '실행 리듬의 페이스는 시간이 없어 참고용입니다. 생활에서 마감이 밀리는 주가 곧 힌트입니다.'
          : hourKind === 'hold'
            ? '일을 실제로 처리하는 리듬에서는 쌓는 페이스가 강해 꾸준함이 돈을 남깁니다.'
            : '일을 실제로 처리하는 리듬에서는 움직임이 빨라 짧은 주기로 결과를 보는 편이 맞습니다. 들어온 날과 쓰는 날을 같은 날에 두지 마세요.',
      ],
    },
    {
      page: 11,
      title: '현재 10년 운에서의 재물 흐름',
      summary: daYun && nowPortrait
        ? `평소 당신은 ${stemMoney.earn} 움직이는 성향입니다. 지금 십 년은 ${nowPortrait.headline} ${nowPortrait.detail}`
        : '현재 십 년 흐름을 특정하지 못해 기본 재물 구조를 기준으로 읽어 주세요.',
      visual: daYun
        ? {
            kind: 'facts',
            items: [
              { label: '지금 십 년', value: daYunName },
              { label: '해당 나이', value: `${daYun.startAge}세부터 ${daYun.endAge}세` },
              { label: '해당 연도', value: `${daYun.startYear}년부터 ${daYun.endYear}년` },
              { label: '배경', value: `${withGwaWa(daYun.ganElement.kr)} ${daYun.zhiElement.kr}` },
            ],
          }
        : undefined,
      body: [
        '사주에서 대략 십 년 단위로 바뀌는 삶의 배경을 대운이라고 합니다. 쉽게 말하면 같은 당신이 어떤 공기 위에 놓이는지가 바뀌는 것입니다. 성격이 통째로 바뀐다는 뜻이 아닙니다.',
        daYun && nowPortrait
          ? `지금 구간은 '${daYunName}'입니다. ${stemMoney.earn} 버는 태도 위에 ${nowPortrait.pair}의 배경이 깔립니다. ${nowPortrait.headline} ${nowPortrait.detail}`
          : '현재 십 년을 특정하지 못했습니다.',
        seun
          ? `${seun.year}년은 그 십 년 위에 얹히는 한 해입니다. 올해는 늘릴지 지킬지를 먼저 정한 뒤 월 단위를 보세요.`
          : '올해 흐름은 십 년 단위로만 참고합니다.',
        nowPortrait?.expand
          ? '이 시기에는 새 수입 후보를 보되 본업 현금이 흔들리지 않는 선만 시험하는 편이 잘 맞을 수 있습니다.'
          : nowPortrait?.keep
            ? '이 시기에는 새 판을 많이 열기보다 이미 들어오는 돈을 남기는 쪽이 잘 맞을 수 있습니다.'
            : '이 시기에는 늘리는 일과 남기는 일의 비중을 한 문장으로 정해 두는 편이 흔들리지 않습니다.',
      ],
    },
    {
      page: 12,
      title: '앞으로의 재물 축적 흐름',
      summary: nextPortrait
        ? `다음 큰 구간은 ${upcoming[0].startAge}세부터입니다. ${nextPortrait.headline} ${nextPortrait.detail}`
        : '이후 큰 구간이 많이 남아 있지 않다면 지금 가진 것을 정리하는 쪽이 더 중요할 수 있습니다.',
      body: [
        upcoming.length
          ? '앞으로의 구간은 나이와 연도로 나뉩니다. 이름보다 그 시기에 돈을 어떻게 바라볼지가 중요합니다.'
          : '이후 목록이 짧다면 새로운 확장보다 지금 구간에서 지키는 전략이 우선입니다.',
        ...upcoming.map((d, index) => {
          const prev = index === 0 ? daYun : upcoming[index - 1]
          const portrait = daYunPortrait(d, result, prev)
          const shift = portrait.shift ? ` ${portrait.shift}` : ''
          return `${d.startAge}세부터 ${d.endAge}세(${d.startYear}~${d.endYear})는 ${portrait.pair}의 배경이 함께합니다.${shift} ${portrait.headline} ${portrait.detail}`
        }),
      ],
    },
    {
      page: 13,
      title: '연도·월별 재물 흐름',
      summary: seun
        ? `${seun.year}년은 지금 십 년의 결 위에 한 해의 리듬이 얹힙니다. 아래 달은 좋음과 나쁨이 아니라 늘릴지 지킬지의 무게입니다.`
        : '올해 흐름을 특정하지 못해 십 년 단위로만 타이밍을 가늠합니다.',
      visual: seun
        ? {
            kind: 'facts',
            items: [{ label: '올해의 바탕', value: `${seun.year}년` }],
          }
        : undefined,
      highlights: (() => {
        const months = result.currentLiuYue
          .map((m) => {
            const nameKr = toHangulChars(m.ganZhi)
            const branch = nameKr.slice(-1)
            const el = BRANCH_ELEMENT[branch]
            return { month: m.month, el }
          })
          .filter((m) => m.el)
        const active = months.filter((m) => m.el === result.dominant.key).map((m) => `${m.month}월`)
        const careful = months.filter((m) => m.el === result.weakest.key).map((m) => `${m.month}월`)
        const items: string[] = []
        if (active.length && active.length <= 6) {
          items.push(`${joinKr(active)}은 새 수입 후보를 검토하기 쉬운 달입니다.`)
        }
        if (careful.length && careful.length <= 6) {
          items.push(`${joinKr(careful)}은 큰 지출과 계약을 보수적으로 보는 편이 좋습니다.`)
        }
        if (!items.length) {
          items.push('달마다 이름이 달라도 결이 크게 갈리지 않으면 한 해의 큰 방향만 지키면 됩니다.')
        }
        return items
      })(),
      body: [
        seun
          ? `${seun.year}년은 ${nowPortrait ? nowPortrait.headline : '지금 십 년의 결을 한 해 단위로 읽는 해입니다.'} 월별 흐름은 실제 계산된 달의 기운을 기준으로 합니다.`
          : '올해를 특정하지 못해 월 단위는 참고만 합니다.',
        ...monthLines,
      ],
    },
    {
      page: 14,
      title: '놓치기 쉬운 재물 포인트',
      summary: hasKong
        ? '기대 수입과 확정 수입을 나누지 않으면 같은 노력이 실제보다 가쁘게 남을 수 있습니다.'
        : chong.length
          ? '관계와 돈을 한 줄로 섞는 것이 가장 놓치기 쉬운 구멍입니다.'
          : '장기 자산과 단기 현금을 한 통장에 두면 정리하는 힘이 약해질 수 있습니다.',
      highlights: cautions.map((item, index) => `${index + 1}. ${item}`),
      body: [
        hasKong
          ? '어떤 자리는 기대가 비어 보이기 쉽습니다. 그 자리에 건 돈이 실제보다 덜 남을 수 있으니 들어온 돈만 다음 달 계획에 넣으세요.'
          : '뚜렷하게 비는 자리는 잘 보이지 않습니다. 빈칸보다 흔들려 새는 지출을 먼저 관리하는 편이 낫습니다.',
        `재물운에서 특히 주의할 행동입니다. 1. ${cautions[0]} 2. ${cautions[1]} 3. ${cautions[2]} 이 세 가지는 앞선 버릇에서 나온 것이라 다른 사람의 주의 목록과 같지 않습니다.`,
        '운이 나쁘다는 뜻이 아닙니다. 이미 있는 강점이 새지 않게 구멍만 막아 두면 됩니다.',
      ],
    },
    {
      page: 15,
      title: '나에게 맞는 재물 전략',
      summary: oneSentence,
      visual: {
        kind: 'facts',
        items: [
          { label: '강점', value: stemMoney.earn },
          { label: '수입 결', value: shapes.primary.label },
          { label: '지금 십 년', value: daYunName || '기본 구조 유지' },
        ],
      },
      body: [
        `나의 재물운 한 문장. ${oneSentence}`,
        `돈을 벌 때. ${stemMoney.earn} 움직이는 태도가 강점을 만듭니다. ${shapes.primary.label} 결이 숨이 덜 가쁠 수 있습니다.`,
        `돈을 지킬 때. ${habits[0] ?? stemMoney.save}`,
        `특히 주의할 때. ${cautions[0]}`,
        `지금의 핵심. ${nowFocus}`,
        `실천 체크리스트는 아래 목록입니다. 앞선 분석을 행동으로 옮긴 것이라 새로운 일반론이 아닙니다.`,
      ],
      actions: [
        ...habits.slice(0, 3),
        seun ? `${seun.year}년에는 늘릴지 지킬지를 한 문장으로 정해 두기` : '올해 고정 지출부터 점검하기',
        `${shapes.primary.label}에 가까운 정산 단위를 한 가지라도 분명히 하기`,
      ].slice(0, 5),
    },
  ]
}
