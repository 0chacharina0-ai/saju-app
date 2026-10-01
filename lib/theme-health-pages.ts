import { ELEMENTS, type DaYunEntry, type ElementKey, type Pillar, type SajuResult } from '@/lib/saju'
import type { ThemeDeepPage } from '@/lib/theme-wealth-pages'
import {
  eunNeun,
  euroRo,
  gwaWa,
  iMeoro,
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

type LifeStem = {
  image: string
  energy: string
  rhythm: string
  rest: string
  care: string
  caution: string
}

const STEM_LIFE: Record<string, LifeStem> = {
  갑: {
    image: '큰 나무처럼 하루를 앞으로 밀려는 기운',
    energy: '목표가 보이면 활동량이 한 번에 커집니다',
    rhythm: '아침부터 방향을 정하고 일을 쌓아 올리는 편입니다',
    rest: '멈추기보다 다음 계획을 세우며 쉬는 경향이 있습니다',
    care: '마감 시간을 미리 정해 두고 그 뒤에 비우는 방식이 잘 맞습니다',
    caution: '일정을 한꺼번에 몰아 넣고 회복 칸을 지우기 쉬운 패턴',
  },
  을: {
    image: '덩굴처럼 환경에 기대어 리듬을 맞추는 기운',
    energy: '옆 사람의 속도와 장소의 공기에 활동량이 좌우됩니다',
    rhythm: '분위기가 편해야 생활이 굴러갑니다',
    rest: '혼자 있기보다 부드러운 자극이 있는 휴식이 편합니다',
    care: '거절하지 못한 일정을 줄이고 빈 칸을 지키는 방식이 잘 맞습니다',
    caution: '부탁을 다 받아 수면 시간이 밀리는 패턴',
  },
  병: {
    image: '태양처럼 드러내고 움직이려는 기운',
    energy: '반응이 오가는 자리에서 활동량이 살아납니다',
    rhythm: '낮에 사람을 만나고 밤에 갑자기 힘이 빠지기 쉽습니다',
    rest: '너무 차가운 곳보다 사람이 있는 휴식이 편합니다',
    care: '눈에 보이는 성과와 쉬는 시간을 같은 날에 섞지 않는 방식이 잘 맞습니다',
    caution: '밝은 일만 남기고 취침 전 자극을 끊지 못하는 패턴',
  },
  정: {
    image: '촛불처럼 한곳에 오래 집중하는 기운',
    energy: '방해가 적으면 오래 버티고 소음이 많으면 빨리 소모됩니다',
    rhythm: '한 가지에 몰입하다 시간 감각을 놓치기 쉽습니다',
    rest: '짧은 낮잠보다 완전한 단절이 있는 휴식이 필요합니다',
    care: '집중 시간과 종료 알람을 짝으로 두는 방식이 잘 맞습니다',
    caution: '끝나기 전에 멈추지 못해 밤이 밀리는 패턴',
  },
  무: {
    image: '산처럼 생활을 버티며 자리를 지키는 기운',
    energy: '규칙이 있을 때 힘이 나고 갑작스러운 변동에 무거워집니다',
    rhythm: '같은 시간에 같은 일을 반복할 때 컨디션이 안정됩니다',
    rest: '즉흥 휴식보다 정해진 종료 시각이 편합니다',
    care: '기상과 식사 시간을 고정하는 방식이 잘 맞습니다',
    caution: '변화를 미루다 한 번에 일정이 무너지는 패턴',
  },
  기: {
    image: '흙처럼 일상을 받아 살리는 기운',
    energy: '돌봄과 실무가 겹치면 활동량은 많은데 회복은 늦습니다',
    rhythm: '남의 일정에 맞추다 자신의 취침이 뒤로 밀립니다',
    rest: '완벽한 휴가보다 짧은 빈 칸을 자주 두는 편이 낫습니다',
    care: '하루의 할 일을 세 가지로 줄이는 방식이 잘 맞습니다',
    caution: '거절 없이 일정을 받아 쉬는 날이 사라지는 패턴',
  },
  경: {
    image: '쇠처럼 기준을 세워 하루를 자르려는 기운',
    energy: '목표가 분명하면 속도가 나고 애매하면 긴장이 커집니다',
    rhythm: '빠르게 처리하고 빠르게 끝내야 마음이 놓입니다',
    rest: '느슨한 휴식보다 끝나는 선이 있는 휴식이 편합니다',
    care: '일과 쉼의 경계를 시각으로 적는 방식이 잘 맞습니다',
    caution: '기준이 엄해 쉬는 것 자체를 미루는 패턴',
  },
  신: {
    image: '보석처럼 질의 결을 가리며 사는 기운',
    energy: '환경이 정돈되면 힘이 나고 어수선하면 금방 지칩니다',
    rhythm: '세부까지 손보고 나서야 하루를 닫으려 합니다',
    rest: '품질 낮은 휴식보다 짧더라도 깨끗한 공간이 필요합니다',
    care: '잠자리와 책상을 단순화하는 방식이 잘 맞습니다',
    caution: '완벽을 기다리다 취침이 늦어지는 패턴',
  },
  임: {
    image: '큰 물처럼 이동하며 하루를 흐르게 하는 기운',
    energy: '움직임이 있으면 힘이 나고 한곳에 묶이면 답답합니다',
    rhythm: '장소를 바꾸며 일을 이어 가기 쉽습니다',
    rest: '가만히 눕기보다 가벼운 산책처럼 전환이 있는 휴식이 편합니다',
    care: '이동 사이에 빈 시간을 넣는 방식이 잘 맞습니다',
    caution: '새 일정만 열고 수면 창을 남기지 않는 패턴',
  },
  계: {
    image: '이슬처럼 조용히 스며들어 하루를 채우는 기운',
    energy: '정보가 많을수록 속으로 소모가 커집니다',
    rhythm: '겉은 잔잔해도 밤에 생각이 길어지기 쉽습니다',
    rest: '자극을 끊은 정적 휴식이 필요합니다',
    care: '취침 전 화면을 끄는 시간을 정해 두는 방식이 잘 맞습니다',
    caution: '속으로만 정리하다 실제 회복을 미루는 패턴',
  },
}

const ELEMENT_LIFE: Record<ElementKey, { live: string; drain: string; habit: string }> = {
  wood: {
    live: '조금씩 자라게 두는 일정에서 생활이 살아납니다',
    drain: '성장 없이 같은 압박만 반복되면 리듬이 꺾입니다',
    habit: '하루를 한 덩어리로 밀지 말고 단계로 나누는 습관이 맞습니다',
  },
  fire: {
    live: '반응이 오가는 낮 일정에서 활동량이 살아납니다',
    drain: '자극이 밤까지 이어지면 회복이 늦어집니다',
    habit: '해가 진 뒤에는 새 일을 열지 않는 습관이 맞습니다',
  },
  earth: {
    live: '밥과 취침이 규칙적일 때 생활이 버팁니다',
    drain: '약속이 자주 바뀌면 컨디션이 무거워집니다',
    habit: '기상과 식사 시간을 고정하는 습관이 맞습니다',
  },
  metal: {
    live: '일과 쉼의 선이 분명할 때 마음이 맑아집니다',
    drain: '마감이 흐려지면 긴장이 남습니다',
    habit: '끝나는 시각을 먼저 적는 습관이 맞습니다',
  },
  water: {
    live: '생각이 흐를 창구가 있을 때 하루가 정리됩니다',
    drain: '정보가 막히지 않고 밤새 들어오면 회복이 얕아집니다',
    habit: '취침 전 적고 덮는 짧은 기록이 맞습니다',
  },
}

const ANIMAL_DAY: Record<string, { base: string; night: string }> = {
  쥐: { base: '전환이 빠른 일상', night: '짧은 단위로 쉬어야 밤에 생각이 덜 남습니다' },
  소: { base: '같은 리듬을 반복하는 일상', night: '취침 시각이 지켜질 때 회복이 됩니다' },
  호랑이: { base: '움직임을 먼저 여는 일상', night: '낮의 추진을 저녁에 강제로 끊어야 합니다' },
  토끼: { base: '자극이 부드러운 일상', night: '다툼과 소음을 저녁에서 빼는 편이 낫습니다' },
  용: { base: '변화가 있는 일상', night: '큰 계획을 잠 전에 열지 않는 편이 낫습니다' },
  뱀: { base: '관찰 후 움직이는 일상', night: '혼자 정리할 정적 시간이 필요합니다' },
  말: { base: '활동량이 있는 일상', night: '낮에 몸을 쓰고 밤에는 이동을 줄이는 편이 낫습니다' },
  양: { base: '돌봄이 섞인 일상', night: '남을 챙긴 뒤 나의 회복 칸을 따로 두어야 합니다' },
  원숭이: { base: '전환과 응대가 많은 일상', night: '자극적인 콘텐츠를 취침 전에 끊는 편이 낫습니다' },
  닭: { base: '정돈과 기준이 있는 일상', night: '마무리를 완벽히 하지 못해도 시각에 눕는 편이 낫습니다' },
  개: { base: '약속이 많은 일상', night: '책임 목록을 덮고 자는 연습이 필요합니다' },
  돼지: { base: '여유를 남기는 일상', night: '하루를 닫는 의식을 짧게라도 두는 편이 낫습니다' },
}

type LifeRoleId = 'activity' | 'tidy' | 'recover' | 'redesign'

const LIFE_ROLES: Record<LifeRoleId, { label: string; headline: string; detail: string }> = {
  activity: {
    label: '활동량을 늘리기 좋은 시기',
    headline: '움직임의 폭을 조금 넓혀 보기 좋은 구간입니다.',
    detail: '한꺼번에 몰아 넣지 말고 낮 일정만 늘리고 밤의 마감 시각은 지키는 편이 안전합니다.',
  },
  tidy: {
    label: '생활을 정돈해야 하는 시기',
    headline: '새 활동을 열기보다 이미 있는 일과 쉼의 선을 고치는 구간입니다.',
    detail: '할 일 목록을 줄이고 반복되는 시간표를 한 장으로 만드는 일이 앞에 놓입니다.',
  },
  recover: {
    label: '휴식과 회복을 우선하기 좋은 시기',
    headline: '성과보다 회복 칸을 먼저 두는 구간입니다.',
    detail: '쉬는 날을 죄책감의 빈칸으로 두지 말고 일정표에 회복이라고 이름을 붙여 두세요.',
  },
  redesign: {
    label: '생활습관을 재설계하기 좋은 시기',
    headline: '익숙한 하루의 순서를 바꿔 보기 좋은 구간입니다.',
    detail: '전부를 갈아엎지 말고 취침 시각이나 식사 간격 하나만 먼저 옮기는 편이 맞습니다.',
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

function hiddenLife(stems: string[]) {
  const keys = stems
    .map((g) => toHangulChars(g))
    .map((kr) => {
      if (kr === '갑' || kr === '을') return '겉으로는 평온해 보여도 속으로 다음 할 일을 계속 키우는 습관'
      if (kr === '병' || kr === '정') return '낮에는 잘 버티다 밤에 자극을 끊지 못하는 습관'
      if (kr === '무' || kr === '기') return '남을 챙긴 뒤에야 자신의 회복을 허락하는 습관'
      if (kr === '경' || kr === '신') return '기준에 못 미치면 쉬지 못하는 습관'
      if (kr === '임' || kr === '계') return '정보가 남아 있으면 잠을 미루는 습관'
      return ''
    })
    .filter(Boolean)
  return [...new Set(keys)].slice(0, 2)
}

function palaceInfo(raw: string) {
  const kr = toHangulChars(raw)
  if (!kr) return null
  const branch = kr.slice(-1)
  return { kr, el: BRANCH_ELEMENT[branch] }
}

function gwaWaIGaSafe(left: string, right: string) {
  return `나를 나타내는 ${left}${gwaWa(left)} 두드러진 ${right}${eunNeun(right)}`
}

function rankedLifeRoles(d: DaYunEntry): LifeRoleId[] {
  const gan = d.ganElement.key
  const zhi = d.zhiElement.key
  const has = (k: ElementKey) => gan === k || zhi === k
  if (has('fire') && has('earth')) return ['tidy', 'activity', 'redesign', 'recover']
  if (has('fire') && has('water')) return ['recover', 'redesign', 'activity', 'tidy']
  if (has('wood') && has('water')) return ['activity', 'recover', 'redesign', 'tidy']
  if (has('wood') && has('earth')) return ['tidy', 'activity', 'recover', 'redesign']
  if (has('water') && has('metal')) return ['recover', 'tidy', 'redesign', 'activity']
  if (has('earth') && has('metal')) return ['tidy', 'redesign', 'recover', 'activity']
  if (has('fire') && has('metal')) return ['redesign', 'activity', 'tidy', 'recover']
  if (has('wood') && has('metal')) return ['redesign', 'tidy', 'activity', 'recover']
  if (has('fire') && has('wood')) return ['activity', 'redesign', 'tidy', 'recover']
  if (has('earth') && has('water')) return ['recover', 'tidy', 'activity', 'redesign']
  if (gan === 'earth' || zhi === 'earth') return ['tidy', 'recover', 'redesign', 'activity']
  if (gan === 'metal' || zhi === 'metal') return ['tidy', 'redesign', 'recover', 'activity']
  if (gan === 'wood' || zhi === 'wood') return ['activity', 'redesign', 'tidy', 'recover']
  if (gan === 'fire' || zhi === 'fire') return ['activity', 'redesign', 'tidy', 'recover']
  return ['recover', 'tidy', 'redesign', 'activity']
}

function pickLifeRole(d: DaYunEntry, prev: LifeRoleId | null): LifeRoleId {
  const ranked = rankedLifeRoles(d)
  return ranked.find((id) => id !== prev) ?? ranked[0]
}

function daYunLife(d: DaYunEntry, result: SajuResult, role: LifeRoleId, previous?: DaYunEntry | null) {
  const pair = `${withGwaWa(d.ganElement.kr)} ${d.zhiElement.kr}`
  const meta = LIFE_ROLES[role]
  let extra = ''
  if (d.ganElement.key === result.weakest.key || d.zhiElement.key === result.weakest.key) {
    extra = ` 평소 약했던 ${result.weakest.kr}의 결이 배경에 들어와 익숙하지 않은 생활 리듬 연습이 필요할 수 있습니다.`
  }
  const shift = previous ? `앞 구간과 달리 이번에는 ${meta.label} 쪽으로 무게가 옮겨 갑니다.` : ''
  return { role, label: meta.label, headline: meta.headline, detail: `${meta.detail}${extra}`, shift, pair }
}

export function buildHealthDeepPages(
  result: SajuResult,
  name: string,
  hourUnknown: boolean,
  gender: 'male' | 'female',
): ThemeDeepPage[] {
  const month = result.pillars.find((p) => p.key === 'month')
  const day = result.pillars.find((p) => p.key === 'day')
  const hour = result.pillars.find((p) => p.key === 'hour')
  const combo = day ? pillarCombo(day) : result.dayMasterStemKr
  const stemKr = result.dayMasterStemKr
  const life = STEM_LIFE[stemKr] ?? STEM_LIFE.갑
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
  const strongEl = ELEMENT_LIFE[result.dominant.key]
  const softEl = ELEMENT_LIFE[result.weakest.key]
  const monthDay = month ? ANIMAL_DAY[month.animal] : null
  const hourDay = hour ? ANIMAL_DAY[hour.animal] : null
  const hourKind = hour ? diShiKind(hour.diShi) : 'shift'
  const dayKind = day ? diShiKind(day.diShi) : 'shift'
  const hidden = hiddenLife(result.pillars.flatMap((p) => p.hideGan))
  const hasKong = result.pillars.some((p) => p.xunKong)
  const naYin = day?.naYin ? toHangulChars(day.naYin) : ''
  const ming = palaceInfo(result.mingGong)
  const taiYuan = palaceInfo(result.taiYuan)
  const genderLabel = gender === 'female' ? '여성' : '남성'
  const nowRole = daYun ? pickLifeRole(daYun, null) : null
  const nowPortrait = daYun && nowRole ? daYunLife(daYun, result, nowRole) : null
  const daYunName = daYun ? `${daYun.stemKr}${daYun.branchKr}` : ''
  const sameCore = result.dayMaster.key === result.dominant.key

  return [
    {
      page: 1,
      title: '건강·생활 전체 구조',
      summary: `${name}님은 ${life.care} ${life.energy} 무리하기 쉬운 지점은 ${life.caution}입니다.`,
      visual: {
        kind: 'facts',
        items: [
          { label: '나를 나타내는 조합', value: combo },
          { label: '생활의 결', value: life.rhythm },
          { label: '잘 맞는 관리', value: life.care },
          { label: '빈칸이 생기는 지점', value: `${result.weakest.kr} · ${softEl.drain}` },
        ],
      },
      highlights: [
        `생활 리듬: ${life.rhythm}`,
        `잘 맞는 관리: ${life.care}`,
        `무리하기 쉬운 패턴: ${life.caution}`,
      ],
      body: [
        `당신을 나타내는 중심 기운을 일간이라고 합니다. 당신의 일간은 ${quotedWith(stemKr, eunNeun)} ${life.image}${euroRo(life.image)} 읽힙니다. '${combo}' 조합은 하루를 열고 닫는 첫 얼굴입니다.`,
        `${life.energy} ${strongEl.live}`,
        `${life.caution}이 반복되면 컨디션이 나빠졌다고 단정하기보다 일정이 회복 칸을 삼킨 신호로 읽는 편이 맞습니다.`,
        hourUnknown
          ? '출생시간이 입력되지 않아 시주와 관련된 하루 후반부 해석은 추정값입니다. 실제 취침 습관과 함께 읽어 주세요.'
          : '입력하신 출생 시간과 지역 시차를 반영해 계산했습니다.',
      ],
    },
    {
      page: 2,
      title: '일간으로 보는 생활 에너지',
      summary: `${life.energy} ${life.rest} 자기관리는 ${life.care}`,
      visual: {
        kind: 'facts',
        items: [
          { label: '기본 태도', value: stemKr },
          { label: '활동의 결', value: life.energy },
        ],
      },
      body: [
        `'${combo}'의 앞자리 ${quotedWith(stemKr, eunNeun)} 생활 에너지의 기본입니다. ${life.image}${iMeoro(life.image)} 바쁜 주에도 그 태도가 먼저 나옵니다.`,
        `${life.rhythm} ${life.rest}`,
        `${life.care} 일정을 한꺼번에 몰아서 처리하기보다 하루의 마감 시간을 미리 정해 두고 일정 사이에 비워 두는 시간을 확보하는 방식이 생활 리듬을 안정시키는 데 더 잘 맞을 수 있습니다.`,
        `${withEunNeun(result.dominant.kr)} ${strongEl.habit} ${withEunNeun(result.weakest.kr)} ${softEl.habit}`,
      ],
    },
    {
      page: 3,
      title: '오행 균형과 생활 습관',
      summary: `${strongEl.live} ${softEl.drain} 습관으로는 ${strongEl.habit}`,
      visual: {
        kind: 'bars',
        items: elementKeys.map((key) => ({
          label: `${ELEMENTS[key].kr} · ${ELEMENT_LIFE[key].habit}`,
          value: counts[key],
          color: ELEMENTS[key].color,
          tone: elementTone(counts[key], max, min),
        })),
      },
      body: [
        '오행은 나무, 불, 흙, 쇠, 물의 다섯 기운입니다. 생활에서는 활동과 휴식의 균형으로 읽습니다.',
        `${withEunNeun(result.dominant.kr)} 가장 두드러집니다. ${strongEl.live} ${strongEl.habit}`,
        `${withEunNeun(result.weakest.kr)} 상대적으로 적습니다. ${softEl.drain} ${softEl.habit}`,
        `${gwaWaIGaSafe(result.dayMaster.kr, result.dominant.kr)} 성격이 ${sameCore ? '같아서 자기 원칙으로 하루를 밀기 쉽습니다.' : '달라 환경의 공기가 컨디션을 크게 가릅니다.'}`,
      ],
    },
    {
      page: 4,
      title: '월주로 보는 생활 기반',
      summary: month && monthDay
        ? `월주 '${pillarCombo(month)}'는 ${monthDay.base}을 가리킵니다. 그 환경이 평소 리듬의 바닥이 됩니다.`
        : '월주를 특정하지 못해 일간의 생활 태도로 기반을 읽습니다.',
      visual: month
        ? {
            kind: 'facts',
            items: [
              { label: '생활 기반의 기운', value: pillarCombo(month) },
              { label: '잘 맞는 일상', value: monthDay?.base ?? '환경에 따라 갈림' },
            ],
          }
        : undefined,
      body: [
        '월주는 태어난 달의 기둥으로 계절과 환경의 결이 섞인 생활 기반으로 읽습니다. 어떤 하루가 반복될 때 힘이 나는지가 중요합니다.',
        month && monthDay
          ? `'${pillarCombo(month)}'에는 ${month.animal}의 리듬이 있습니다. ${monthDay.base}에서 활동이 편하고 그 결이 깨지면 같은 일도 더 무겁게 느껴질 수 있습니다.`
          : `${life.rhythm} 이 태도가 평소 생활환경과 맞닿아 있습니다.`,
        '기반을 바꾸라는 뜻이 아닙니다. 일하는 장소의 소음, 식사 시각, 이동 횟수처럼 조절 가능한 환경부터 손보는 것이 실천입니다.',
      ],
    },
    {
      page: 5,
      title: '시주로 보는 하루의 리듬',
      summary: hourUnknown
        ? '출생시간이 없어 시주 해석은 추정값입니다. 실제 취침과 개인 시간의 습관을 함께 보세요.'
        : hourDay
          ? `하루의 후반부는 ${hourDay.night} 개인적인 시간이 지켜질 때 다음 날이 덜 흔들립니다.`
          : '하루의 후반부는 실제 취침 습관으로 보완해 읽습니다.',
      visual: hour
        ? {
            kind: 'facts',
            items: [
              { label: '하루 후반의 기운', value: hourUnknown ? '추정값' : pillarCombo(hour) },
              {
                label: '밤의 결',
                value: hourUnknown
                  ? '생활 습관으로 보완'
                  : hourKind === 'expand'
                    ? '움직임이 남는 편'
                    : hourKind === 'hold'
                      ? '쌓아 쉬려는 편'
                      : '전환이 잦은 편',
              },
            ],
          }
        : undefined,
      body: [
        '시주는 태어난 시간의 기둥으로 하루의 후반부, 휴식, 수면, 혼자만의 시간을 보는 자리입니다.',
        hourUnknown
          ? '출생시간이 입력되지 않아 시주 관련 해석은 추정값입니다. 실제로는 밤에 새 일을 여는 시각이 힌트입니다.'
          : hourKind === 'expand'
            ? `'${hour ? pillarCombo(hour) : ''}' 리듬은 저녁에도 할 일이 남아 보이기 쉽습니다. ${hourDay ? hourDay.night : '취침 시각을 먼저 적고 그 앞의 일만 남기는 편이 낫습니다.'}`
            : hourKind === 'hold'
              ? `'${hour ? pillarCombo(hour) : ''}' 리듬은 저녁에 쌓아 둔 긴장을 천천히 내려놓습니다. 화면을 켠 채 쉬면 회복이 얕아지니 끄는 시각을 정해 두세요.`
              : `'${hour ? pillarCombo(hour) : ''}' 리듬은 밤에도 전환이 잦습니다. 장소와 자극을 바꾸지 말고 같은 자리에서 하루를 닫는 편이 낫습니다.`,
        '수면의 질을 의학적으로 판단하지 않습니다. 다만 마감 시각이 없으면 개인 시간이 일정에 삼켜집니다.',
      ],
    },
    {
      page: 6,
      title: '합으로 보는 생활 균형',
      summary: he.length
        ? '서로 끌어당기는 기운이 있어 습관도 혼자보다 약속된 리듬으로 유지하기 쉽습니다.'
        : '뚜렷한 합이 약해 여러 사람과 맞추기보다 스스로 통제할 수 있는 시간표가 편할 수 있습니다.',
      highlights: he.length
        ? ['함께 지키는 취침 알람이 혼자 결심보다 오래갑니다.', '일정을 나눌 때는 끝나는 시각도 같이 적으세요.']
        : ['남의 일정에 맞추기보다 나의 마감 시각을 먼저 두세요.', '습관은 작게 혼자 반복하는 편이 덜 흔들립니다.'],
      body: [
        he.length
          ? '천간합과 지지육합과 삼합은 서로 다른 기운이 맞닿아 이어지는 관계입니다. 실제 사주에 이 결이 있어 생활에서는 누군가와 같은 시간에 걷거나 밥을 먹을 때 습관이 유지되기 쉽습니다.'
          : '뚜렷한 합이 없다고 생활이 무너진다는 뜻이 아닙니다. 다만 여럿이 맞추는 일정표보다 내가 끝내는 시각이 분명한 하루가 편합니다.',
        he.length
          ? '환경 적응도 혼자 버티기보다 역할을 나눈 루틴에서 나옵니다. 다만 협력 일정이 밤까지 이어지면 회복 칸이 사라지니 끝나는 선을 같이 말하세요.'
          : '일정 관리는 공유 캘린더를 늘리기보다 나의 취침 칸을 잠가 두는 것부터입니다.',
      ],
    },
    {
      page: 7,
      title: '생활 변화와 긴장의 신호',
      summary: chong.length
        ? '서로 어긋나는 기운이 있어 일정이 뒤집히거나 휴식과 활동의 균형이 한쪽으로 기울기 쉽습니다. 특정 질병의 예고가 아닙니다.'
        : '강한 충돌 관계가 뚜렷하지 않아 큰 사건보다 조금씩 밀리는 취침이 불균형의 신호가 됩니다.',
      highlights: chong.length
        ? ['갑작스러운 일정 변경', '쉬는 날이 사라지는 주', '긴장 뒤에 회복을 건너뛰는 밤']
        : ['작은 미룸이 쌓여 리듬이 무너지는 주', '끝나는 시각이 없는 하루'],
      body: [
        chong.length
          ? '충과 형과 해는 기운이 어긋나 마찰이 나기 쉬운 관계입니다. 생활에서는 약속 시간이 바뀌거나 집중과 휴식이 한 덩어리로 섞이는 장면으로 나타나기 쉽습니다. 건강 문제로 직접 연결하지 않습니다.'
          : '강한 충돌 관계가 보이지 않습니다. 억지로 위기운을 만들 필요는 없습니다.',
        chong.length
          ? '변화가 필요할 때의 신호는 일정이 회복 칸을 반복해서 지울 때입니다. 그날의 새 일을 거절하고 마감 시각만 지키세요.'
          : '불균형은 대개 큰 사고보다 취침을 조금씩 미루는 습관에서 옵니다. 그 시간을 일정표에 회복이라고 적는 것이 전략입니다.',
      ],
    },
    {
      page: 8,
      title: '12운성으로 보는 활력 리듬',
      summary:
        dayKind === 'expand' || hourKind === 'expand'
          ? '속도를 내기 쉬운 구간과 생활을 정돈해야 하는 구간이 함께 있습니다. 활동은 낮에만 늘리세요.'
          : '속도를 내기보다 생활을 정돈하고 회복을 쌓는 리듬이 더 또렷합니다.',
      body: [
        '12운성은 같은 일간이 시기마다 힘을 받기 쉬운 리듬입니다. 여기서는 활력을 높일 때와 하루를 정돈할 때로 번역합니다.',
        dayKind === 'expand'
          ? '나를 나타내는 기운에서는 활동을 넓히는 힘이 살아 있습니다. 새 습관을 넣을 여지는 있으나 밤 일정까지 늘리면 리듬이 무너집니다.'
          : '나를 나타내는 기운에서는 지키는 결이 더 또렷합니다. 초조하게 활동량을 키우기보다 취침과 식사 시각을 고정하는 편이 맞습니다.',
        hourUnknown
          ? '하루 후반의 페이스는 시주가 추정값이라 참고용입니다. 실제로는 저녁 이후 새 알림을 끄는지가 힌트입니다.'
          : hourKind === 'hold'
            ? '하루의 후반에는 쌓아 쉬는 페이스가 강해 정돈이 활력입니다. 속도를 내기보다 끄는 연습을 하세요.'
            : '하루의 후반에도 움직임이 남아 짧은 전환이 필요합니다. 다만 전환을 화면 자극으로 하지 마세요.',
      ],
    },
    {
      page: 9,
      title: '지장간으로 보는 숨은 생활 패턴',
      summary: hidden.length
        ? `겉으로 바로 안 보여도 이미 있는 자기관리 습관이 있습니다. ${joinKr(hidden)}`
        : '숨은 패턴보다 이미 보이는 취침과 마감 시각을 다듬는 편이 먼저일 수 있습니다.',
      highlights: hidden.length
        ? hidden.map((item) => `${withEunNeun(item)} 낮의 페이스와 따로 밤에 나타날 수 있습니다.`)
        : ['지금은 보이는 일정표의 빈 칸을 지키는 것이 우선일 수 있습니다.'],
      body: [
        '지장간은 지지 안에 숨어 겉으로 바로 안 보이는 천간입니다. 이름은 몰라도 평소 잘 안 드러나는 생활 습관으로 읽으면 됩니다.',
        hidden.length
          ? `${joinKr(hidden)}이 그 지점입니다. 낮에는 잘 관리하는 것처럼 보여도 밤의 마지막 한 시간이 그 습관을 드러냅니다. 그 한 시간을 일정에 회복으로 표시해 보세요.`
          : '숨은 습관이 뚜렷하지 않으면 억지로 새 루틴을 만들기보다 이미 지키는 식사 시각을 자산으로 삼으세요.',
        '의학적인 긴장이 아니라 자기관리가 새는 지점입니다. 패턴을 알면 그 시간대만 막을 수 있습니다.',
      ],
    },
    {
      page: 10,
      title: '납음으로 보는 생활의 결',
      summary: naYin
        ? `납음은 기둥 조합이 만드는 전통적 질감입니다. '${naYin}'의 결로 하루의 분위기를 읽으며 의학적 사실로 보지 않습니다.`
        : '납음을 특정하지 못해 일간의 생활 태도로 결을 읽습니다.',
      body: [
        '납음은 간지 조합이 빚는 전통 명리의 상징입니다. 생활 방식과 분위기의 결로만 사용하고 검사 결과처럼 읽지 않습니다.',
        naYin
          ? `'${naYin}'의 질감이 '${combo}' 위에 얹혀 있습니다. ${life.rhythm} 이 결이 환경의 정돈이나 온기 또는 정적을 가리키는 상징일 뿐 몸 상태를 확정하지 않습니다.`
          : `${life.rhythm} 분위기의 결은 일간의 태도에서 이어집니다.`,
        `${strongEl.habit} 결을 지키려면 거창한 의식보다 반복되는 시각이 필요합니다.`,
      ],
    },
    {
      page: 11,
      title: '공망으로 보는 생활의 빈틈',
      summary: hasKong
        ? '어떤 자리가 비어 보이기 쉬운 흐름이 있습니다. 질환이 아니라 휴식과 일정 관리가 빠지기 쉬운 빈칸으로 읽습니다.'
        : '뚜렷하게 비는 자리는 잘 보이지 않습니다. 빈칸보다 끝나는 시각이 없는 하루를 먼저 막으세요.',
      highlights: hasKong
        ? ['기대만 있고 회복이 없는 일정', '쉬는 날을 죄책감의 빈칸으로 두는 습관']
        : ['마감 시각이 없는 할 일', '취침 전 새 알림을 여는 습관'],
      body: [
        hasKong
          ? '공망은 어떤 자리가 비어 보이기 쉬운 흐름입니다. 생활에서는 해야 할 일만 적히고 회복이 적히지 않는 장면으로 나타날 수 있습니다. 특정 건강 문제로 해석하지 않습니다.'
          : '뚜렷한 공망이 보이지 않습니다. 억지로 결핍을 만들지 말고 이미 있는 일정의 끝선을 점검하세요.',
        '자기관리의 빈틈은 대개 거창한 실패가 아닙니다. 이동 사이, 회의 뒤, 취침 전 30분처럼 이름이 없는 시간이 새는 지점입니다. 그 구간에 회복이라고 이름을 붙이면 빈칸이 일정으로 바뀝니다.',
        he.length
          ? '함께 움직이는 습관이 있어도 상대의 일정에 내 회복을 맡기지 마세요. 끝나는 시각은 내가 잠급니다.'
          : '혼자 지키는 시간표에서는 할 일보다 먼저 취침 칸을 넣는 것이 빈틈을 막는 방법입니다.',
      ],
    },
    {
      page: 12,
      title: '현재 대운의 생활 흐름',
      summary: daYun && nowPortrait
        ? `지금 십 년의 역할은 ${nowPortrait.label}입니다. ${nowPortrait.headline}`
        : '현재 십 년 흐름을 특정하지 못해 기본 생활 태도를 기준으로 읽어 주세요.',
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
        `대운은 대략 십 년 단위로 바뀌는 삶의 배경입니다. 입력하신 성별(${genderLabel})을 반영해 계산된 현재 대운을 기준으로 읽습니다. 몸 상태가 바뀐다는 뜻이 아니라 같은 당신이 하루를 다루는 공기가 바뀝니다.`,
        daYun && nowPortrait
          ? `지금 구간은 '${daYunName}'입니다. ${life.care} 태도 위에 ${nowPortrait.pair}의 기운이 배경을 이룹니다. ${nowPortrait.headline} ${nowPortrait.detail}`
          : '현재 십 년을 특정하지 못했습니다.',
        nowRole === 'activity'
          ? '지금은 활동량을 조금 늘릴 여지는 있으나 밤의 마감 시각은 그대로 두세요. 낮 일정만 한 칸 늘리는 일이 실제 자기관리입니다.'
          : nowRole === 'tidy'
            ? '지금은 새 습관보다 이미 있는 일과 쉼의 선을 고치는 일이 먼저입니다. 할 일 목록을 줄이는 것이 자기관리입니다.'
            : nowRole === 'recover'
              ? '지금은 성과보다 회복 칸에 이름을 붙이는 일이 우선입니다. 쉬는 날을 비워 두지 말고 일정에 회복이라고 적으세요.'
              : '지금은 하루의 순서를 한 가지만 바꿔 보는 재설계가 맞습니다. 취침 시각이나 식사 간격 중 하나만 옮기세요.',
      ],
    },
    {
      page: 13,
      title: '앞으로의 생활 관리 흐름',
      summary: (() => {
        if (!upcoming[0] || !nowRole) {
          return '이후 큰 구간이 많이 남아 있지 않다면 지금 지키는 마감 시각이 더 중요할 수 있습니다.'
        }
        const nextRole = pickLifeRole(upcoming[0], nowRole)
        const next = daYunLife(upcoming[0], result, nextRole, daYun)
        return `다음 큰 구간은 ${upcoming[0].startAge}세부터이며 역할은 ${next.label}입니다. ${next.headline}`
      })(),
      body: [
        upcoming.length
          ? '앞으로의 십 년은 나이와 연도로 나뉩니다. 각 구간에 서로 다른 생활 관리 역할을 둡니다.'
          : '이후 목록이 짧다면 새 활동보다 지금 리듬을 고정하는 전략이 우선입니다.',
        ...upcoming.map((d, index) => {
          const prevDaYun = index === 0 ? daYun : upcoming[index - 1]
          let prevRole: LifeRoleId | null = nowRole
          for (let i = 0; i < index; i += 1) {
            prevRole = pickLifeRole(upcoming[i], prevRole)
          }
          const role = pickLifeRole(d, prevRole)
          const portrait = daYunLife(d, result, role, prevDaYun)
          const shift = portrait.shift ? ` ${portrait.shift}` : ''
          return `${d.startAge}세부터 ${d.endAge}세(${d.startYear}~${d.endYear})는 ${portrait.pair}의 기운이 함께하며 역할은 ${portrait.label}입니다.${shift} ${portrait.headline} ${portrait.detail}`
        }),
      ],
    },
    {
      page: 14,
      title: '태원·명궁과 생활의 중심',
      summary: taiYuan || ming
        ? '태원은 생활을 시작하는 바탕이고 명궁은 하루를 이끄는 방향입니다. 둘을 자기관리의 중심축으로 읽으며 치료로 확장하지 않습니다.'
        : '태원과 명궁을 특정하지 못해 일간의 생활 태도를 중심축으로 읽습니다.',
      visual: {
        kind: 'facts',
        items: [
          { label: '태원', value: taiYuan?.kr ?? '참고 불가' },
          { label: '명궁', value: ming?.kr ?? '참고 불가' },
        ],
      },
      body: [
        '태원은 삶이 자리를 잡는 바탕으로 잠자리와 첫 식사처럼 하루를 여는 조건으로 읽습니다. 명궁은 삶의 방향이 놓이는 자리로 내가 하루를 어떤 순서로 이끌고 싶은지를 가리킵니다. 질병이나 치료를 대신하지 않습니다.',
        taiYuan
          ? `태원 '${taiYuan.kr}'${taiYuan.el ? `${eunNeun(taiYuan.kr)} ${ELEMENT_LIFE[taiYuan.el].live}` : `${eunNeun(taiYuan.kr)} ${life.care}`}`
          : '태원을 읽지 못하면 기상 시각부터 생활의 바탕으로 삼으세요.',
        ming
          ? `명궁 '${ming.kr}'${eunNeun(ming.kr)} 자기관리의 방향과 맞닿아 있습니다. ${ming.el ? ELEMENT_LIFE[ming.el].habit : life.care}`
          : `${life.care} 이 문장이 하루의 중심축이 됩니다.`,
        '중심축은 거창한 목표가 아닙니다. 잠드는 시각이 지켜질 때 다른 습관이 덜 흔들립니다.',
      ],
    },
    {
      page: 15,
      title: '나에게 맞는 건강·생활 전략',
      summary: `당신에게 가장 중요한 습관은 ${life.care}입니다. 무리하기 쉬운 패턴은 ${life.caution}입니다. 지금은 ${nowPortrait?.label ?? '마감 시각 지키기'}를 보고 장기적으로는 ${strongEl.habit}`,
      visual: {
        kind: 'facts',
        items: [
          { label: '핵심 습관', value: life.care },
          { label: '지금 십 년', value: nowPortrait?.label || '기본 리듬 유지' },
          { label: '밤의 과제', value: life.rest },
        ],
      },
      body: [
        `나에게 가장 중요한 생활 습관은 ${life.care}입니다. ${life.rhythm}`,
        `생활에서 무리하기 쉬운 패턴은 ${life.caution}입니다. ${chong.length ? '일정이 뒤집혀도 취침 칸은 지우지 마세요.' : '거절하지 못한 일이 회복 칸을 삼키지 않게 끝나는 시각을 먼저 적으세요.'}`,
        nowPortrait
          ? `현재 가장 우선해야 할 자기관리는 ${nowPortrait.label}입니다. ${nowPortrait.headline}`
          : '현재 가장 우선해야 할 것은 하루의 마감 시간을 정해 그 뒤에 새 일을 열지 않는 것입니다.',
        `장기적으로 유지하기 좋은 생활 방식은 ${strongEl.habit} ${life.rest} 당신은 '${combo}'의 결로 하루를 엽니다. 충분히 쉬라는 추상 조언 대신 마감 시각과 그 사이의 빈 칸을 일정에 이름으로 남기면 리듬이 오래갑니다.`,
      ],
      actions: [
        '하루의 마감 시간을 먼저 적고 그 뒤에 새 일을 열지 않기',
        life.caution.includes('수면') || life.caution.includes('취침')
          ? '취침 전 화면을 끄는 시각을 정해 두기'
          : '일정 사이에 비워 두는 시간을 이름으로 표시하기',
        nowRole === 'recover'
          ? '쉬는 날을 회복이라고 일정에 적기'
          : nowRole === 'activity'
            ? '낮 일정만 한 칸 늘리고 밤은 유지하기'
            : '할 일 목록을 세 가지로 줄이기',
        hourUnknown ? '밤에 새 일을 여는 시각을 기록해 추정 리듬을 보완하기' : '개인 시간이 시작되는 시각을 알람으로 두기',
        seun ? `${seun.year}년에는 활동을 늘릴지 리듬을 고칠지를 한 문장으로 정해 두기` : '올해 지키고 싶은 취침 시각을 한 문장으로 적기',
      ],
    },
  ]
}
