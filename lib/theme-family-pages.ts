import { ELEMENTS, type DaYunEntry, type ElementKey, type Pillar, type SajuResult } from '@/lib/saju'
import type { ThemeDeepPage } from '@/lib/theme-wealth-pages'
import {
  eunNeun,
  euroRo,
  gwaWa,
  quotedWith,
  withEunNeun,
  withGwaWa,
} from '@/lib/text-utils'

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

type FamilyStem = {
  image: string
  role: string
  express: string
  duty: string
  independent: string
  caution: string
}

const STEM_FAMILY: Record<string, FamilyStem> = {
  갑: {
    image: '집안의 방향을 세우려는 사람',
    role: '가족이 길을 잃을 때 먼저 방향을 말하는 자리',
    express: '걱정은 계획과 결정으로 드러냅니다',
    duty: '책임을 맡으면 범위를 넓혀 떠안기 쉽습니다',
    independent: '집을 지키되 자신의 목표도 따로 세우려 합니다',
    caution: '혼자 결정을 끝내 부모나 배우자가 소외감을 느끼는 패턴',
  },
  을: {
    image: '가족 안에서 분위기를 맞추며 자라는 사람',
    role: '분위기와 마음을 맞춰 집안을 이어 주는 자리',
    express: '불편함을 바로 말하기보다 배려로 먼저 감쌉니다',
    duty: '모두의 기분을 챙기다 본인 일이 밀릴 수 있습니다',
    independent: '완전히 떨어지기보다 연락이 끊기지 않는 거리를 원합니다',
    caution: '거절을 미뤄 집안일이 한쪽으로 몰리는 패턴',
  },
  병: {
    image: '집안의 대화를 밝게 여는 사람',
    role: '모임과 대화를 열어 가족을 불러 모으는 자리',
    express: '표정과 말로 정을 바로 전합니다',
    duty: '드러나는 역할을 맡으면 체면과 실무를 함께 집니다',
    independent: '집을 떠나도 소식을 자주 전하며 연결을 유지합니다',
    caution: '밝은 자리만 챙기고 반복되는 집안 실무를 놓치는 패턴',
  },
  정: {
    image: '가까운 사람을 오래 챙기는 사람',
    role: '소수와 깊게 붙어 집안을 따뜻하게 하는 자리',
    express: '큰말보다 오래 챙기는 방식으로 마음을 전합니다',
    duty: '맡은 사람을 직접 돌보려 해 위임이 어렵습니다',
    independent: '떨어져 있어도 속으로는 집을 오래 생각합니다',
    caution: '속마음을 숨겨 가족이 무관심으로 오해하는 패턴',
  },
  무: {
    image: '집의 약속을 버티는 사람',
    role: '흔들려도 자리를 지켜 주는 집안의 기둥',
    express: '말보다 생활비와 일정처럼 지키는 일로 마음을 보입니다',
    duty: '책임을 쉽게 내려놓지 못합니다',
    independent: '독립해도 집안의 기반을 의식합니다',
    caution: '감정을 늦게 말해 가족이 답답함을 느끼는 패턴',
  },
  기: {
    image: '가족의 허물을 받아 주고 살리는 사람',
    role: '실무와 돌봄으로 집안이 돌아가게 하는 자리',
    express: '밥과 심부름처럼 구체적인 챙김으로 애정을 전합니다',
    duty: '남의 일까지 받아 소모가 커질 수 있습니다',
    independent: '집을 떠나도 누군가의 생활을 챙기려 합니다',
    caution: '주기만 하고 도움이 필요하다고 말하지 못해 지치는 패턴',
  },
  경: {
    image: '집안의 기준을 세우려는 사람',
    role: '약속과 규칙을 분명히 하는 자리',
    express: '분명한 말로 역할을 나눕니다',
    duty: '기준이 엄해 가족과 온도 차가 생길 수 있습니다',
    independent: '자신의 선이 지켜질 때 집에 머무는 마음이 편합니다',
    caution: '평가하듯 말해 부모나 자녀가 위축되는 패턴',
  },
  신: {
    image: '집안의 품위와 질을 살피는 사람',
    role: '세부와 예의를 챙겨 생활을 다듬는 자리',
    express: '정성과 취향으로 가족을 대합니다',
    duty: '기준이 높아 집안일에 예민해질 수 있습니다',
    independent: '공간이 정돈될 때 독립과 귀가 모두 편합니다',
    caution: '작은 실망을 크게 읽어 갈등이 길어지는 패턴',
  },
  임: {
    image: '집과 바깥을 잇는 사람',
    role: '소식과 사람을 연결해 집안을 흐르게 하는 자리',
    express: '함께 움직이고 이야기하며 정을 쌓습니다',
    duty: '범위가 넓어져 집안 우선순위가 자주 바뀝니다',
    independent: '한곳에 묶이기보다 왕래가 있는 거리를 원합니다',
    caution: '바깥일만 열고 가까운 가족의 일상을 놓치는 패턴',
  },
  계: {
    image: '집안의 분위기를 조용히 받쳐 주는 사람',
    role: '말수는 적어도 속사정을 읽고 받쳐 주는 자리',
    express: '큰 선언보다 작은 배려로 마음을 전합니다',
    duty: '드러나는 역할보다 뒤에서 챙기는 책임이 많습니다',
    independent: '혼자 있는 시간이 있어야 집에 다시 마음을 열 수 있습니다',
    caution: '속마음을 오래 숨겨 가족이 속을 모르는 패턴',
  },
}

const ELEMENT_HOME: Record<ElementKey, { mood: string; talk: string; drain: string }> = {
  wood: {
    mood: '서로의 앞날을 응원하는 집에서 대화가 살아납니다',
    talk: '앞으로의 계획을 같이 그리는 대화가 정을 키웁니다',
    drain: '변화 없이 같은 잔소리만 반복되면 숨이 막힙니다',
  },
  fire: {
    mood: '표정과 반응이 오가는 집에서 정이 살아납니다',
    talk: '바로 대답이 돌아오는 식탁 대화가 마음을 엽니다',
    drain: '침묵이 길면 관심 철회로 읽히기 쉽습니다',
  },
  earth: {
    mood: '밥과 일정이 규칙적인 집에서 마음이 놓입니다',
    talk: '큰일보다 오늘의 생활을 나누는 말이 신뢰를 만듭니다',
    drain: '약속이 자주 바뀌면 집안 분위기가 무거워집니다',
  },
  metal: {
    mood: '역할과 예의가 분명한 집에서 마음이 맑아집니다',
    talk: '돌려 말하지 않는 합의가 갈등을 줄입니다',
    drain: '말이 흐려지면 거리감이 생깁니다',
  },
  water: {
    mood: '속마음을 나눌 창구가 있는 집에서 정이 깊어집니다',
    talk: '늦은 대화나 짧은 편지가 오해를 풉니다',
    drain: '창구가 막히면 혼자 속으로 멀어집니다',
  },
}

const ANIMAL_HOME: Record<string, { root: string; sibling: string; junior: string }> = {
  쥐: {
    root: '눈치와 타이밍을 살피며 집안의 분위기를 읽는 배경',
    sibling: '재치로 긴장을 풀되 비교가 생기면 예민해지는 성장',
    junior: '작은 신호를 잘 읽어 아랫사람을 챙기는 거리',
  },
  소: {
    root: '약속을 지키며 천천히 신뢰를 쌓은 배경',
    sibling: '역할을 나눠 꾸준히 협력하는 성장',
    junior: '반복되는 돌봄으로 아랫사람을 안정시키는 거리',
  },
  호랑이: {
    root: '먼저 나서서 집안 일을 여는 배경',
    sibling: '주도권이 뚜렷해 경쟁이 생기기 쉬운 성장',
    junior: '방향을 제시하되 숨 쉴 공간을 줘야 하는 거리',
  },
  토끼: {
    root: '갈등을 피하며 분위기를 맞춘 배경',
    sibling: '양보로 평화를 지키는 성장',
    junior: '다그치지 않고 온도를 맞추는 거리',
  },
  용: {
    root: '큰 그림을 이야기하며 집을 이끈 배경',
    sibling: '변화가 잦아 역할이 바뀌기 쉬운 성장',
    junior: '함께 다음을 그리되 현실 일정도 나눠야 하는 거리',
  },
  뱀: {
    root: '관찰한 뒤 집안 일을 선택하는 배경',
    sibling: '속마음을 쉽게 열지 않는 성장',
    junior: '소수와 깊게 닫는 지도 거리',
  },
  말: {
    root: '움직임과 바깥 활동이 많은 배경',
    sibling: '속도 차로 오해가 생기기 쉬운 성장',
    junior: '같이 다니며 호흡을 맞추는 거리',
  },
  양: {
    root: '서로를 돌보며 정을 쌓은 배경',
    sibling: '챙김이 오가되 부담이 커질 수 있는 성장',
    junior: '챙기되 스스로 하게 두는 거리',
  },
  원숭이: {
    root: '유머와 전환으로 긴장을 푼 배경',
    sibling: '말장난이 오해로 번질 수 있는 성장',
    junior: '가볍되 약속은 지키는 지도 거리',
  },
  닭: {
    root: '기준과 예의를 나눈 배경',
    sibling: '완성도 비교가 생기기 쉬운 성장',
    junior: '품위를 지키되 평가처럼 들리지 않게 하는 거리',
  },
  개: {
    root: '의리와 지킴으로 집을 증명한 배경',
    sibling: '편을 나누면 오래가는 성장',
    junior: '믿은 뒤에 크게 기대는 거리',
  },
  돼지: {
    root: '여유와 마무리를 존중한 배경',
    sibling: '서두르지 않는 협력의 성장',
    junior: '다그치지 않고 곁에 머무는 거리',
  },
}

type HomeRoleId = 'duty' | 'space' | 'junior' | 'move' | 'decide'

const HOME_ROLES: Record<HomeRoleId, { label: string; headline: string; detail: string }> = {
  duty: {
    label: '가족 책임이 커지는 시기',
    headline: '집안 일정의 무게가 나에게 더 실릴 수 있는 구간입니다.',
    detail: '전부를 혼자 쥐지 말고 누가 무엇을 맡는지 식탁에서 나눠 적는 편이 안전합니다.',
  },
  space: {
    label: '독립과 거리 조절이 중요한 시기',
    headline: '집을 떠나거나 마음의 칸을 나누는 일이 앞에 놓일 수 있는 구간입니다.',
    detail: '연락을 끊는 독립이 아니라 방문과 통화의 리듬을 합의하는 독립이 필요합니다.',
  },
  junior: {
    label: '자녀·후배와의 관계가 달라지는 시기',
    headline: '아랫사람에게 설명하는 방식과 맡기는 범위가 바뀌기 쉬운 구간입니다.',
    detail: '성격이나 미래를 단정하지 말고 스스로 해 보게 두는 한 칸을 늘리는 편이 맞습니다.',
  },
  move: {
    label: '가족생활 환경이 바뀌기 쉬운 시기',
    headline: '사는 곳이나 생활 리듬이 흔들릴 수 있는 구간입니다.',
    detail: '이사나 큰 지출을 감정으로 결정하지 말고 가족 일정을 한 장에 모아 보는 것이 도움이 됩니다.',
  },
  decide: {
    label: '가족과 함께 중요한 결정을 내려야 하는 시기',
    headline: '혼자 결론을 내기보다 부모나 배우자와 합의가 필요한 구간입니다.',
    detail: '이미 정한 뒤 통보하지 말고 선택지를 같이 펼쳐 보는 대화가 갈등을 줄입니다.',
  },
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

function palaceInfo(raw: string) {
  const kr = toHangulChars(raw)
  if (!kr) return null
  const branch = kr.slice(-1)
  const el = BRANCH_ELEMENT[branch]
  return { kr, branch, el }
}

function rankedHomeRoles(d: DaYunEntry): HomeRoleId[] {
  const gan = d.ganElement.key
  const zhi = d.zhiElement.key
  const has = (k: ElementKey) => gan === k || zhi === k
  if (has('fire') && has('earth')) return ['duty', 'decide', 'move', 'junior']
  if (has('fire') && has('water')) return ['space', 'junior', 'move', 'decide']
  if (has('wood') && has('water')) return ['junior', 'space', 'move', 'duty']
  if (has('wood') && has('earth')) return ['duty', 'junior', 'decide', 'space']
  if (has('water') && has('metal')) return ['space', 'decide', 'duty', 'move']
  if (has('earth') && has('metal')) return ['decide', 'duty', 'move', 'space']
  if (has('fire') && has('metal')) return ['decide', 'move', 'duty', 'junior']
  if (has('wood') && has('metal')) return ['junior', 'decide', 'space', 'duty']
  if (has('fire') && has('wood')) return ['move', 'junior', 'duty', 'space']
  if (has('earth') && has('water')) return ['space', 'duty', 'junior', 'decide']
  if (gan === 'earth' || zhi === 'earth') return ['duty', 'decide', 'move', 'junior']
  if (gan === 'metal' || zhi === 'metal') return ['decide', 'space', 'duty', 'move']
  if (gan === 'wood' || zhi === 'wood') return ['junior', 'move', 'duty', 'space']
  if (gan === 'fire' || zhi === 'fire') return ['move', 'duty', 'junior', 'decide']
  return ['space', 'junior', 'decide', 'duty']
}

function pickHomeRole(d: DaYunEntry, prev: HomeRoleId | null): HomeRoleId {
  const ranked = rankedHomeRoles(d)
  return ranked.find((id) => id !== prev) ?? ranked[0]
}

function daYunHome(d: DaYunEntry, result: SajuResult, role: HomeRoleId, previous?: DaYunEntry | null) {
  const pair = `${withGwaWa(d.ganElement.kr)} ${d.zhiElement.kr}`
  const meta = HOME_ROLES[role]
  let extra = ''
  if (d.ganElement.key === result.weakest.key || d.zhiElement.key === result.weakest.key) {
    extra = ` 평소 약했던 ${result.weakest.kr}의 결이 배경에 들어와 익숙하지 않은 가족 역할 연습이 필요할 수 있습니다.`
  }
  const shift = previous ? `앞 구간과 달리 이번에는 ${meta.label} 쪽으로 무게가 옮겨 갑니다.` : ''
  return { role, label: meta.label, headline: meta.headline, detail: `${meta.detail}${extra}`, shift, pair }
}

export function buildFamilyDeepPages(
  result: SajuResult,
  name: string,
  hourUnknown: boolean,
  gender: 'male' | 'female',
): ThemeDeepPage[] {
  const year = result.pillars.find((p) => p.key === 'year')
  const month = result.pillars.find((p) => p.key === 'month')
  const day = result.pillars.find((p) => p.key === 'day')
  const hour = result.pillars.find((p) => p.key === 'hour')
  const combo = day ? pillarCombo(day) : result.dayMasterStemKr
  const stemKr = result.dayMasterStemKr
  const home = STEM_FAMILY[stemKr] ?? STEM_FAMILY.갑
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
  const strongEl = ELEMENT_HOME[result.dominant.key]
  const softEl = ELEMENT_HOME[result.weakest.key]
  const yearHome = year ? ANIMAL_HOME[year.animal] : null
  const monthHome = month ? ANIMAL_HOME[month.animal] : null
  const hourHome = hour ? ANIMAL_HOME[hour.animal] : null
  const hourKind = hour ? diShiKind(hour.diShi) : 'shift'
  const dayKind = day ? diShiKind(day.diShi) : 'shift'
  const yearKind = year ? diShiKind(year.diShi) : 'shift'
  const ming = palaceInfo(result.mingGong)
  const shen = palaceInfo(result.shenGong)
  const taiYuan = palaceInfo(result.taiYuan)
  const taiXi = palaceInfo(result.taiXi)
  const genderLabel = gender === 'female' ? '여성' : '남성'
  const nowRole = daYun ? pickHomeRole(daYun, null) : null
  const nowPortrait = daYun && nowRole ? daYunHome(daYun, result, nowRole) : null
  const daYunName = daYun ? `${daYun.stemKr}${daYun.branchKr}` : ''

  return [
    {
      page: 1,
      title: '가족·자녀 전체 구조',
      summary: `${name}님은 가족 안에서 ${home.role}를 맡기 쉽습니다. 표현은 ${home.express} 주의할 점은 ${home.caution}입니다.`,
      visual: {
        kind: 'facts',
        items: [
          { label: '나를 나타내는 조합', value: combo },
          { label: '집안의 자리', value: home.role },
          { label: '집안의 분위기', value: `${result.dominant.kr} · ${strongEl.mood}` },
          { label: '숨이 막히는 지점', value: `${result.weakest.kr} · ${softEl.drain}` },
        ],
      },
      highlights: [
        `맡기 쉬운 역할: ${home.role}`,
        `책임을 맡는 방식: ${home.duty}`,
        `독립과 의존: ${home.independent}`,
      ],
      body: [
        `당신을 나타내는 중심 기운을 일간이라고 합니다. 당신의 일간은 ${quotedWith(stemKr, eunNeun)} ${home.image}${euroRo(home.image)} 읽힙니다. '${combo}' 조합은 식탁에서 처음 드러나는 태도의 얼굴입니다.`,
        `${home.express} ${strongEl.talk}`,
        year
          ? `년주는 태어난 해의 기둥으로 집안의 뿌리와 부모 세대의 분위기를 참고하는 자리입니다. '${pillarCombo(year)}'의 결이 당신이 집을 대하는 기본 태도에 스며 있습니다.`
          : '년주를 특정하지 못해 일간의 태도를 중심으로 집을 읽습니다.',
        hourUnknown
          ? '출생시간이 입력되지 않아 시주와 관련된 자녀·후배 해석은 추정값입니다. 실제 돌봄 습관과 함께 읽어 주세요.'
          : '입력하신 출생 시간과 지역 시차를 반영해 계산했습니다.',
      ],
    },
    {
      page: 2,
      title: '가족 안에서의 나',
      summary: `${home.express} ${home.duty} 독립과 의존 사이에서는 ${home.independent}`,
      visual: {
        kind: 'facts',
        items: [
          { label: '기본 태도', value: stemKr },
          { label: '집안의 자리', value: home.role },
        ],
      },
      body: [
        `'${combo}'의 앞자리 ${quotedWith(stemKr, eunNeun)} 가족에게 마음을 전하는 기본입니다. ${home.image}이므로 명절이나 위기에도 그 태도가 먼저 나옵니다.`,
        `${home.duty} 부모와 대화할 때는 이미 정한 결론을 통보하기보다 선택지를 같이 펼치는 편이 갈등을 줄입니다.`,
        `${home.independent} 거리를 둘 때도 방문 주기나 통화 시간을 말로 정해 두면 서운함이 덜합니다.`,
        `${home.caution}이 반복되면 정이 있어도 집안 분위기가 무거워집니다. 도움이 필요하면 한 문장으로 먼저 말하는 연습이 필요합니다.`,
      ],
    },
    {
      page: 3,
      title: '부모·가족의 뿌리',
      summary: year && yearHome
        ? `년주 '${pillarCombo(year)}'는 ${yearHome.root}을 가리킵니다. 그 분위기가 부모와 나누는 대화의 습관으로 남을 수 있습니다.`
        : '년주를 특정하지 못해 일간의 태도로 집안의 뿌리를 읽습니다.',
      highlights: year
        ? [
            yearKind === 'expand' ? '집안의 일을 넓혀 맡는 태도가 일찍 익숙해졌을 수 있습니다.' : '집안의 일을 지키며 버티는 태도가 일찍 익숙해졌을 수 있습니다.',
            yearHome?.root ?? '부모 세대의 분위기가 기본 태도에 스며 있습니다.',
          ]
        : ['부모와의 대화 습관은 일간의 표현 방식으로 보완해 읽습니다.'],
      body: [
        '년주는 태어난 해의 기둥입니다. 부모의 생사나 특정 사건을 예언하는 자리가 아니라 당신이 집에서 배운 기본 태도입니다.',
        year && yearHome
          ? `'${pillarCombo(year)}'에는 ${year.animal}의 리듬이 섞여 있습니다. ${yearHome.root}이 몸에 남아 부모에게 보고하듯 말하거나 반대로 감정을 숨기는 장면으로 나타날 수 있습니다.`
          : `${home.express} 이 태도가 어린 시절 식탁의 분위기와 맞닿아 있을 수 있습니다.`,
        '부모와 대화할 때는 잘잘못을 가리기보다 내가 맡은 일과 도움이 필요한 일을 구분해 말하면 긴장이 줄어듭니다. 뿌리는 습관이지 명령이 아닙니다.',
      ],
    },
    {
      page: 4,
      title: '형제·성장환경',
      summary: month && monthHome
        ? `월주 '${pillarCombo(month)}'는 사회에 나가기 전 ${monthHome.sibling} 환경을 남겼을 수 있습니다.`
        : '월주를 특정하지 못해 성장기의 관계 패턴은 일간과 오행으로 보완합니다.',
      visual: month
        ? {
            kind: 'facts',
            items: [
              { label: '성장과 맞닿는 기운', value: pillarCombo(month) },
              { label: '익숙한 협력 결', value: monthHome?.sibling ?? '환경에 따라 갈림' },
            ],
          }
        : undefined,
      body: [
        '월주는 태어난 달의 기둥으로 형제자매와 또래 사이에서 익힌 경쟁과 협력의 습관으로 읽습니다. 형제 수나 사건을 확정하지 않습니다.',
        month && monthHome
          ? `'${pillarCombo(month)}'에서는 ${monthHome.sibling}이 익숙합니다. 그래서 집안에서도 역할을 나누지 않으면 예전 경쟁 감각이 다시 살아날 수 있습니다.`
          : '성장기 패턴이 뚜렷하지 않으면 현재 식탁에서 누가 말을 많이 하는지를 실제 힌트로 삼으세요.',
        he.length
          ? '서로 끌어당기는 기운이 있어 형제나 가까운 가족과 일을 나누면 속도가 납니다. 다만 역할이 말로 정리되지 않으면 정이 책임으로 변합니다.'
          : '뚜렷한 결합 기운이 약하면 한 상에 모여도 각자의 일을 따로 처리하는 편이 편할 수 있습니다. 억지로 모든 결정을 같이 내리지 않아도 됩니다.',
      ],
    },
    {
      page: 5,
      title: '자녀·후배와의 관계',
      summary: hourUnknown
        ? '출생시간이 없어 시주 해석은 추정값입니다. 자녀의 성격이나 수를 예언하지 않고 돌봄의 거리만 참고합니다.'
        : hourHome
          ? `가까운 아랫사람과는 ${hourHome.junior}가 편합니다. 미래를 단정하지 말고 스스로 해 보게 두는 칸이 필요합니다.`
          : '아랫사람과의 거리는 실제 돌봄 습관으로 보완해 읽습니다.',
      visual: hour
        ? {
            kind: 'facts',
            items: [
              { label: '가까운 자리의 기운', value: hourUnknown ? '추정값' : pillarCombo(hour) },
              { label: '돌봄의 결', value: hourUnknown ? '생활 습관으로 보완' : hourHome?.junior ?? '대화로 조절' },
            ],
          }
        : undefined,
      body: [
        '시주는 태어난 시간의 기둥으로 자녀와 후배처럼 아랫사람과의 거리를 보는 자리입니다. 성별, 숫자, 직업, 성격을 예언하지 않습니다.',
        hourUnknown
          ? '출생시간이 입력되지 않아 시주 관련 해석은 추정값입니다. 실제로는 잔소리 뒤에 설명을 붙이는지 아니면 대신 해 주는지를 힌트로 삼아 주세요.'
          : hourKind === 'expand'
            ? `'${hour ? pillarCombo(hour) : ''}' 리듬은 가르칠 것이 많아 보이기 쉽습니다. 설명을 길게 하기보다 한 가지를 스스로 해 보게 두면 관계가 덜 무거워집니다.`
            : hourKind === 'hold'
              ? `'${hour ? pillarCombo(hour) : ''}' 리듬은 곁에 오래 머무는 돌봄이 편합니다. 다만 모든 일을 대신해 주면 아랫사람의 자신감이 자라기 어렵습니다.`
              : `'${hour ? pillarCombo(hour) : ''}' 리듬은 붙었다 떨어졌다 하기 쉽습니다. 규칙적인 대화 시간을 정해 두면 오해가 줄어듭니다.`,
        '미래에 어떤 사람이 된다고 단정하지 마세요. 지금 필요한 것은 혼내기 전에 기대하는 행동을 구체적으로 말하는 것입니다.',
      ],
    },
    {
      page: 6,
      title: '명궁·신궁으로 보는 가족의 중심',
      summary: ming || shen
        ? '명궁은 내가 집을 꾸려 가는 방향이고 신궁은 몸과 마음이 머무는 역할입니다. 둘을 가족 안의 중심 자리로 읽습니다.'
        : '명궁과 신궁을 특정하지 못해 일간의 역할을 중심으로 집안의 방향을 읽습니다.',
      visual: {
        kind: 'facts',
        items: [
          { label: '명궁', value: ming?.kr ?? '참고 불가' },
          { label: '신궁', value: shen?.kr ?? '참고 불가' },
        ],
      },
      body: [
        '명궁은 삶의 방향이 놓이는 자리로 집에서는 내가 가족을 어떤 쪽으로 이끌고 싶은지를 가리킵니다. 신궁은 몸과 마음이 머무는 자리로 집에서 내가 편한 역할을 가리킵니다.',
        ming
          ? `명궁 '${ming.kr}'${ming.el ? `는 ${ELEMENTS[ming.el].kr}의 결이 섞여 ` : '는 '}집을 어떤 방향으로 꾸릴지와 맞닿아 있습니다. ${ming.el ? ELEMENT_HOME[ming.el].talk : strongEl.talk}`
          : '명궁을 읽지 못해 방향을 일간의 태도로 보완합니다.',
        shen
          ? `신궁 '${shen.kr}'은 집에서 오래 버티는 역할과 맞닿아 있습니다. ${home.role}가 편하면 그 자리를 억지로 바꾸기보다 책임을 나누는 편이 낫습니다.`
          : `${home.role}가 집에서 오래 가는 중심이 될 수 있습니다.`,
        '궁의 이름은 운명이 아닙니다. 가족이 같은 방향을 보게 하려면 큰 비전보다 이번 달 일정부터 같이 적는 것이 실천입니다.',
      ],
    },
    {
      page: 7,
      title: '합으로 보는 가족의 협력',
      summary: he.length
        ? '서로 끌어당기는 기운이 있어 집안일을 나누면 속도가 나고 도움이 오가기 쉽습니다.'
        : '뚜렷한 합이 약해 한 상에 모여도 각자의 일을 분명히 나눌 때 평화가 유지됩니다.',
      highlights: he.length
        ? ['역할을 나누면 정이 책임으로 바뀌지 않습니다.', '도움은 부탁과 범위를 같이 말할 때 오래갑니다.']
        : ['모든 결정을 같이 내리지 않아도 됩니다.', '각자 맡을 일을 적어 두면 서운함이 줄어듭니다.'],
      body: [
        he.length
          ? '천간합과 지지육합과 삼합은 서로 다른 기운이 맞닿아 이어지는 관계입니다. 실제 사주에 이 결이 있어 가족끼리 심부름과 일정을 나누면 혼자 할 때보다 일이 빨리 닫힙니다.'
          : '뚜렷한 합이 없다고 정이 없는 것은 아닙니다. 다만 운명처럼 서로를 읽기보다 할 일을 적어 나누는 편이 맞습니다.',
        he.length
          ? '도움을 받을 때는 막연히 부탁하지 말고 내가 닫을 일과 상대가 닫을 일을 같이 말하세요. 조건 없는 호의는 나중에 집안 역할이 흐려집니다.'
          : '협력은 큰 행사보다 쓰레기 분리나 병원 동행처럼 작은 일을 번갈아 맡는 반복에서 생깁니다.',
      ],
    },
    {
      page: 8,
      title: '가족과 의견이 갈리는 패턴',
      summary: chong.length
        ? '서로 어긋나는 기운이 있어 약속 시간과 말의 온도 차로 거리감이 생기기 쉽습니다. 그것이 곧 단절은 아닙니다.'
        : '강한 충돌 관계가 뚜렷하지 않아 큰 불화보다 말하지 않은 기대가 갈등이 될 수 있습니다.',
      highlights: chong.length
        ? ['일정이 뒤집힐 때 마음이 크게 흔들릴 수 있습니다.', '같은 말을 다르게 듣는 장면이 반복될 수 있습니다.']
        : ['갈등은 폭발보다 쌓인 서운함에서 옵니다.', '역할을 적지 않으면 같은 다툼이 돌아옵니다.'],
      body: [
        chong.length
          ? '충과 형과 해와 원진은 기운이 어긋나 마찰이 나기 쉬운 관계입니다. 실제 사주에 이 결이 있어 가족생활에서는 방문 약속이 어긋나거나 잔소리가 공격으로 들리는 장면으로 나타나기 쉽습니다. 이혼이나 단절을 예언하는 자리가 아닙니다.'
          : '강한 충돌 관계가 보이지 않습니다. 억지로 불화운을 만들 필요는 없습니다.',
        chong.length
          ? '의견 차이는 대개 큰 사건보다 누가 집안 결정을 내리는지에서 커집니다. 화가 난 뒤 결론을 내지 말고 다음 날 일정과 역할만 다시 적으세요.'
          : '충돌이 약해도 기대가 말로 나오지 않으면 패턴이 반복됩니다. 원하는 도움과 혼자 하고 싶은 일을 구분해 말하는 것이 전략입니다.',
        '가족 누군가를 나쁜 사람으로 단정하지 마세요. 내가 흔들리는 상황을 알면 대화를 선택할 수 있습니다.',
      ],
    },
    {
      page: 9,
      title: '오행 균형으로 보는 집안의 분위기',
      summary: `${strongEl.mood} ${softEl.drain} 대화에서는 ${strongEl.talk}`,
      visual: {
        kind: 'bars',
        items: elementKeys.map((key) => ({
          label: `${ELEMENTS[key].kr} · ${ELEMENT_HOME[key].mood}`,
          value: counts[key],
          color: ELEMENTS[key].color,
          tone: elementTone(counts[key], max, min),
        })),
      },
      body: [
        '오행은 나무, 불, 흙, 쇠, 물의 다섯 기운입니다. 집에서는 생활 방식과 말의 온도로 읽습니다.',
        `${withEunNeun(result.dominant.kr)} 가장 두드러집니다. ${strongEl.mood} ${strongEl.talk}`,
        `${withEunNeun(result.weakest.kr)} 상대적으로 적습니다. ${softEl.drain} ${softEl.talk}이 부족해 보이면 그 장면을 주말에 일부러 넣는 편이 도움이 됩니다.`,
        result.dominant.key === 'fire'
          ? '활기만으로 집이 따뜻한 것은 아닙니다. 답장이 늦은 밤을 무시로 읽지 말고 연락 가능한 시간을 미리 합의하세요.'
          : result.dominant.key === 'earth'
            ? '규칙적인 밥상이 지켜질 때 정이 쌓입니다. 약속을 자주 바꾸면 집안 분위기가 무거워지니 주말 식사 시간이라도 고정해 보세요.'
            : `${home.express} 강한 오행만 따르면 집안 분위기가 한쪽으로 치우칠 수 있어 약한 오행이 원하는 장면 곧 침묵과 확인을 함께 챙기세요.`,
      ],
    },
    {
      page: 10,
      title: '가족관계의 변화 리듬',
      summary:
        dayKind === 'expand' || hourKind === 'expand'
          ? '집안의 역할이 커지는 구간과 거리를 조절해야 하는 구간이 함께 있습니다. 책임을 늘리기 전에 범위를 말로 정하세요.'
          : '역할을 넓히기보다 지키는 리듬이 더 또렷합니다. 초조하게 독립을 서두르기보다 방문 리듬을 합의하는 편이 맞습니다.',
      body: [
        '12운성은 같은 일간이 시기마다 힘을 받기 쉬운 리듬입니다. 가족에서는 책임이 커지는 때와 독립이 필요한 때로 번역합니다.',
        dayKind === 'expand'
          ? '나를 나타내는 기운에서는 집안의 일을 넓혀 맡는 힘이 살아 있습니다. 부모의 일을 대신 결정하기 전에 내가 맡을 칸만 고르세요.'
          : '나를 나타내는 기운에서는 지키는 결이 더 또렷합니다. 집을 떠나도 마음이 남아 있으면 죄책감이 커질 수 있으니 연락 주기를 정해 두는 편이 낫습니다.',
        hourUnknown
          ? '아랫사람과의 페이스는 시주가 추정값이라 참고용입니다. 실제로는 잔소리 빈도가 힌트입니다.'
          : hourKind === 'hold'
            ? '가까운 자리에서는 곁에 머무는 페이스가 강해 독립보다 동행이 편합니다. 그래도 스스로 하게 두는 한 칸은 필요합니다.'
            : '가까운 자리에서는 움직임이 빨라 거리 조절이 자주 필요합니다. 갑자기 연락을 끊지 말고 바쁜 주를 미리 알리세요.',
      ],
    },
    {
      page: 11,
      title: '현재 대운의 가족 흐름',
      summary: daYun && nowPortrait
        ? `지금 십 년의 역할은 ${nowPortrait.label}입니다. ${nowPortrait.headline}`
        : '현재 십 년 흐름을 특정하지 못해 기본 가족 역할을 기준으로 읽어 주세요.',
      visual: daYun
        ? {
            kind: 'facts',
            items: [
              { label: '지금 십 년', value: daYunName },
              { label: '해당 나이', value: `${daYun.startAge}세부터 ${daYun.endAge}세` },
              { label: '이번 구간의 역할', value: nowPortrait?.label ?? '기본 리듬 유지' },
            ],
          }
        : undefined,
      body: [
        `대운은 대략 십 년 단위로 바뀌는 삶의 배경입니다. 입력하신 성별(${genderLabel})을 반영해 계산된 현재 대운을 기준으로 읽습니다. 성격이 바뀐다기보다 같은 당신이 집을 다루는 분위기가 바뀝니다.`,
        daYun && nowPortrait
          ? `지금 구간은 '${daYunName}'입니다. ${home.role} 위에 ${nowPortrait.pair}의 기운이 배경을 이룹니다. ${nowPortrait.headline} ${nowPortrait.detail}`
          : '현재 십 년을 특정하지 못했습니다.',
        nowRole === 'duty'
          ? '지금은 부모나 배우자의 일정 무게가 커질 수 있습니다. 병원 동행과 공과금처럼 눈에 보이는 일부터 나눠 적으세요.'
          : nowRole === 'space'
            ? '지금은 독립과 거리 조절이 중요합니다. 집을 나와도 명절과 생일처럼 돌아올 날을 캘린더에 표시해 두면 서운함이 줄어듭니다.'
            : nowRole === 'junior'
              ? '지금은 자녀나 후배에게 설명을 줄이고 맡기는 연습이 필요합니다. 미래를 예언하지 말고 이번 주 할 일 하나만 같이 정하세요.'
              : nowRole === 'move'
                ? '지금은 생활 환경이 흔들릴 수 있습니다. 이사나 큰 변화는 감정으로 밀지 말고 가족 일정을 한 장에 모아 보세요.'
                : '지금은 혼자 결론을 내기보다 가족과 함께 결정할 일이 앞에 있습니다. 이미 정한 뒤 통보하지 마세요.',
      ],
    },
    {
      page: 12,
      title: '앞으로의 가족 변화',
      summary: (() => {
        if (!upcoming[0] || !nowRole) {
          return '이후 큰 구간이 많이 남아 있지 않다면 지금 맡은 집안 역할을 나누는 쪽이 더 중요할 수 있습니다.'
        }
        const nextRole = pickHomeRole(upcoming[0], nowRole)
        const next = daYunHome(upcoming[0], result, nextRole, daYun)
        return `다음 큰 구간은 ${upcoming[0].startAge}세부터이며 역할은 ${next.label}입니다. ${next.headline}`
      })(),
      body: [
        upcoming.length
          ? '앞으로의 십 년은 나이와 연도로 나뉩니다. 각 구간에 서로 다른 가족 역할을 둡니다.'
          : '이후 목록이 짧다면 새 변화보다 지금 일정을 나누는 전략이 우선입니다.',
        ...upcoming.map((d, index) => {
          const prevDaYun = index === 0 ? daYun : upcoming[index - 1]
          let prevRole: HomeRoleId | null = nowRole
          for (let i = 0; i < index; i += 1) {
            prevRole = pickHomeRole(upcoming[i], prevRole)
          }
          const role = pickHomeRole(d, prevRole)
          const portrait = daYunHome(d, result, role, prevDaYun)
          const shift = portrait.shift ? ` ${portrait.shift}` : ''
          return `${d.startAge}세부터 ${d.endAge}세(${d.startYear}~${d.endYear})는 ${portrait.pair}의 기운이 함께하며 역할은 ${portrait.label}입니다.${shift} ${portrait.headline} ${portrait.detail}`
        }),
      ],
    },
    {
      page: 13,
      title: '연도·월별 가족 흐름',
      summary: seun
        ? `${seun.year}년은 가족 일정과 중요한 대화를 한 해의 결로 읽고 달은 함께 결정하기 좋은 때와 거리를 두는 때로만 나누면 충분합니다.`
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
        if (active.length && active.length <= 4) {
          items.push(`${joinKr(active)}은 가족 모임과 중요한 대화 그리고 생활 변화를 검토하기 쉬운 달입니다.`)
        }
        if (careful.length && careful.length <= 4) {
          items.push(`${joinKr(careful)}은 큰 결정과 장거리 방문을 미루고 감정을 정리하는 편이 좋습니다.`)
        }
        if (!items.length) {
          items.push('달마다 이름이 달라도 결이 크게 갈리지 않으면 한 해의 대화 습관만 지키면 됩니다.')
        }
        return items
      })(),
      body: [
        seun
          ? `${seun.year}년의 흐름은 십 년의 큰 배경 위에 한 해의 결을 얹습니다. 이사를 할지 돌봄을 나눌지는 그 한 해의 문장과 맞는지부터 보세요.`
          : '올해를 특정하지 못해 월 단위는 참고만 합니다.',
        `두드러진 ${result.dominant.kr}${gwaWa(result.dominant.kr)} 비슷한 달은 가족과 함께 결정할 일을 꺼내 보기 쉽습니다. 약한 ${result.weakest.kr}${gwaWa(result.weakest.kr)} 비슷한 달은 큰 통보를 미루고 일정을 정리하는 쪽이 안전합니다.`,
        '12달을 모두 같은 무게로 보지 마세요. 의미가 선명한 달만 가족 캘린더에 표시하면 충분합니다.',
      ],
    },
    {
      page: 14,
      title: '태원·태식과 가족의 생활 기반',
      summary: taiYuan || taiXi
        ? '태원은 삶을 시작하는 바탕이고 태식은 생활을 이어 가는 숨입니다. 둘을 집안의 생활 기반으로 읽으며 건강 진단으로 확장하지 않습니다.'
        : '태원과 태식을 특정하지 못해 일상의 반복 가능한 생활을 기반으로 읽습니다.',
      visual: {
        kind: 'facts',
        items: [
          { label: '태원', value: taiYuan?.kr ?? '참고 불가' },
          { label: '태식', value: taiXi?.kr ?? '참고 불가' },
        ],
      },
      body: [
        '태원은 생명이 자리를 잡는 바탕으로 집에서는 잠자리와 밥상처럼 생활을 시작하는 조건으로 읽습니다. 태식은 숨이 이어지는 자리로 휴식이 돌아오는 리듬으로 읽습니다. 질병을 진단하거나 의학을 대신하지 않습니다.',
        taiYuan
          ? `태원 '${taiYuan.kr}'${taiYuan.el ? `에는 ${ELEMENTS[taiYuan.el].kr}의 결이 있어 ` : '는 '}${taiYuan.el ? ELEMENT_HOME[taiYuan.el].mood : strongEl.mood}`
          : '태원을 읽지 못하면 규칙적인 식사 시간부터 생활 기반으로 삼으세요.',
        taiXi
          ? `태식 '${taiXi.kr}'은 지친 뒤 회복하는 방식과 맞닿아 있습니다. 가족이 같은 공간에 있어도 혼자 쉴 칸이 없으면 정이 오래가지 않습니다.`
          : '회복 칸이 없으면 돌봄이 소모로 바뀝니다. 주말에 짧은 혼자 시간을 합의하세요.',
        '기반은 거창한 이벤트가 아닙니다. 잠드는 시간과 밥 먹는 시간이 지켜질 때 집안의 분위기가 덜 흔들립니다.',
      ],
    },
    {
      page: 15,
      title: '나에게 맞는 가족·자녀 전략',
      summary: `당신은 ${home.role}에서 가장 잘합니다. 주의할 패턴은 ${home.caution}입니다. 지금은 ${nowPortrait?.label ?? '역할 나누기'}를 보고 앞으로는 ${home.independent}`,
      visual: {
        kind: 'facts',
        items: [
          { label: '잘할 수 있는 역할', value: home.role },
          { label: '지금 십 년', value: nowPortrait?.label || '기본 리듬 유지' },
          { label: '표현 방식', value: home.express },
        ],
      },
      body: [
        `가족 안에서 내가 가장 잘할 수 있는 역할은 ${home.role}입니다. ${home.express}`,
        `가족관계에서 주의해야 할 패턴은 ${home.caution}입니다. ${chong.length ? '약속이 뒤집혀도 단절로 단정하지 말고 일정부터 다시 적으세요.' : '주기만 하고 말하지 않으면 지칩니다. 도움이 필요하면 한 문장으로 요청하세요.'}`,
        nowPortrait
          ? `현재 가장 중요하게 챙겨야 할 가족 문제는 ${nowPortrait.label}입니다. ${nowPortrait.headline}`
          : '현재 가장 중요하게 챙겨야 할 것은 내가 맡은 일과 맡길 일을 구분해 적는 것입니다.',
        `앞으로는 ${home.independent} 부모와는 결론을 통보하지 말고 선택지를 같이 펼치세요. 자녀나 후배에게는 미래를 예언하지 말고 이번 주 할 일 하나만 스스로 하게 두세요. 거리가 필요할 때는 연락을 끊지 말고 돌아올 날을 말해 두면 집이 덜 흔들립니다. 당신은 '${combo}'의 결로 가족을 지킵니다.`,
      ],
      actions: [
        `${home.role}에 맞는 일만 맡고 나머지는 나누기`,
        '부모와 대화할 때 이미 정한 결론부터 말하지 않기',
        hourUnknown ? '아랫사람에게 대신 해 주기보다 설명 한 줄을 남기기' : '스스로 해 보게 두는 칸을 하나 늘리기',
        nowRole === 'space' ? '방문과 통화 리듬을 캘린더에 표시하기' : nowRole === 'decide' ? '큰 결정은 선택지를 같이 펼치기' : '이번 달 가족 일정을 한 장에 모으기',
        seun ? `${seun.year}년에는 돌봄을 나눌지 거리를 조절할지를 한 문장으로 정해 두기` : '올해 집에서 지키고 싶은 시간을 한 문장으로 적기',
      ],
    },
  ]
}
