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

type StudyStem = {
  image: string
  energy: string
  rhythm: string
  rest: string
  care: string
  caution: string
}

const STEM_STUDY: Record<string, StudyStem> = {
  갑: {
    image: '큰 나무처럼 방향을 세우고 실력을 키우려는 기운',
    energy: '목표가 보이면 학습량이 한 번에 커집니다',
    rhythm: '큰 주제를 잡고 앞에서부터 쌓아 올리는 편입니다',
    rest: '멈추기보다 다음 범위를 그리며 쉬는 경향이 있습니다',
    care: '범위를 먼저 자르고 끝나는 시각을 정해 두는 방식이 잘 맞습니다',
    caution: '범위를 넓히다 복습 칸이 사라지는 패턴',
  },
  을: {
    image: '덩굴처럼 환경과 사람에 기대어 자라는 기운',
    energy: '옆 사람의 속도와 장소의 공기에 집중이 좌우됩니다',
    rhythm: '분위기가 편해야 공부가 굴러갑니다',
    rest: '혼자 있기보다 부드러운 자극이 있는 휴식이 편합니다',
    care: '거절하지 못한 일정을 줄이고 공부 칸을 지키는 방식이 잘 맞습니다',
    caution: '부탁을 다 받아 학습 시간이 밀리는 패턴',
  },
  병: {
    image: '태양처럼 드러내고 발표하며 배우려는 기운',
    energy: '반응이 오가는 자리에서 실력이 살아납니다',
    rhythm: '낮에 설명하고 밤에 정리가 밀리기 쉽습니다',
    rest: '너무 차가운 곳보다 사람이 있는 휴식이 편합니다',
    care: '보여 주는 학습과 혼자 복습을 같은 날에 섞지 않는 방식이 잘 맞습니다',
    caution: '보이는 공부만 남기고 취침 전 자극을 끊지 못하는 패턴',
  },
  정: {
    image: '촛불처럼 한곳에 오래 집중하는 기운',
    energy: '방해가 적으면 오래 버티고 소음이 많으면 빨리 소모됩니다',
    rhythm: '한 과목에 몰입하다 시간 감각을 놓치기 쉽습니다',
    rest: '짧은 전환보다 완전한 단절이 있는 휴식이 필요합니다',
    care: '집중 시간과 종료 알람을 짝으로 두는 방식이 잘 맞습니다',
    caution: '끝나기 전에 멈추지 못해 밤이 밀리는 패턴',
  },
  무: {
    image: '산처럼 자리를 지키며 실력을 버티는 기운',
    energy: '규칙이 있을 때 힘이 나고 갑작스러운 변동에 무거워집니다',
    rhythm: '같은 시간에 같은 과목을 반복할 때 실력이 안정됩니다',
    rest: '즉흥 휴식보다 정해진 종료 시각이 편합니다',
    care: '학습 시작과 종료 시각을 고정하는 방식이 잘 맞습니다',
    caution: '변화를 미루다 한 번에 계획이 무너지는 패턴',
  },
  기: {
    image: '흙처럼 일상을 받아 실력을 살리는 기운',
    energy: '돌봄과 실무가 겹치면 공부량은 많은데 정리가 늦습니다',
    rhythm: '남의 일정에 맞추다 자신의 복습이 뒤로 밀립니다',
    rest: '완벽한 휴가보다 짧은 빈 칸을 자주 두는 편이 낫습니다',
    care: '하루의 학습 목표를 세 가지로 줄이는 방식이 잘 맞습니다',
    caution: '거절 없이 일정을 받아 공부 칸이 사라지는 패턴',
  },
  경: {
    image: '쇠처럼 기준을 세워 실력을 자르려는 기운',
    energy: '목표가 분명하면 속도가 나고 애매하면 긴장이 커집니다',
    rhythm: '빠르게 처리하고 빠르게 끝내야 마음이 놓입니다',
    rest: '느슨한 휴식보다 끝나는 선이 있는 휴식이 편합니다',
    care: '학습과 쉼의 경계를 시각으로 적는 방식이 잘 맞습니다',
    caution: '기준이 엄해 쉬는 것 자체를 미루는 패턴',
  },
  신: {
    image: '보석처럼 질의 결을 가리며 배우는 기운',
    energy: '환경이 정돈되면 힘이 나고 어수선하면 금방 지칩니다',
    rhythm: '세부까지 손보고 나서야 하루를 닫으려 합니다',
    rest: '품질 낮은 휴식보다 짧더라도 깨끗한 공간이 필요합니다',
    care: '책상과 자료를 단순화하는 방식이 잘 맞습니다',
    caution: '완벽을 기다리다 시작이 늦어지는 패턴',
  },
  임: {
    image: '큰 물처럼 주제를 옮겨 가며 배우는 기운',
    energy: '움직임이 있으면 힘이 나고 한곳에 묶이면 답답합니다',
    rhythm: '장소를 바꾸며 공부를 이어 가기 쉽습니다',
    rest: '가만히 눕기보다 가벼운 전환이 있는 휴식이 편합니다',
    care: '이동 사이에 복습 칸을 넣는 방식이 잘 맞습니다',
    caution: '새 자료만 열고 정리 창을 남기지 않는 패턴',
  },
  계: {
    image: '이슬처럼 조용히 스며들어 실력을 채우는 기운',
    energy: '정보가 많을수록 속으로 소모가 커집니다',
    rhythm: '겉은 잔잔해도 밤에 생각이 길어지기 쉽습니다',
    rest: '자극을 끊은 정적 휴식이 필요합니다',
    care: '취침 전 화면을 끄는 시간을 정해 두는 방식이 잘 맞습니다',
    caution: '속으로만 정리하다 실제 제출을 미루는 패턴',
  },
}

const ELEMENT_STUDY: Record<ElementKey, { live: string; drain: string; habit: string }> = {
  wood: {
    live: '조금씩 자라게 두는 학습에서 실력이 살아납니다',
    drain: '성장 없이 같은 압박만 반복되면 리듬이 꺾입니다',
    habit: '하루를 한 덩어리로 밀지 말고 단계로 나누는 습관이 맞습니다',
  },
  fire: {
    live: '반응이 오가는 발표와 토론에서 학습량이 살아납니다',
    drain: '자극이 밤까지 이어지면 복습이 늦어집니다',
    habit: '해가 진 뒤에는 새 자료를 열지 않는 습관이 맞습니다',
  },
  earth: {
    live: '시작과 종료가 규칙적일 때 실력이 버팁니다',
    drain: '계획이 자주 바뀌면 집중이 무거워집니다',
    habit: '학습 시작과 종료 시각을 고정하는 습관이 맞습니다',
  },
  metal: {
    live: '범위와 채점 기준이 분명할 때 마음이 맑아집니다',
    drain: '마감이 흐려지면 긴장이 남습니다',
    habit: '끝나는 시각을 먼저 적는 습관이 맞습니다',
  },
  water: {
    live: '생각이 흐를 창구가 있을 때 공부가 정리됩니다',
    drain: '정보가 막히지 않고 밤새 들어오면 정리가 얕아집니다',
    habit: '취침 전 적고 덮는 짧은 기록이 맞습니다',
  },
}

const ANIMAL_STUDY: Record<string, { base: string; night: string }> = {
  쥐: { base: '전환이 빠른 학습', night: '짧은 단위로 쉬어야 밤에 생각이 덜 남습니다' },
  소: { base: '같은 리듬을 반복하는 학습', night: '종료 시각이 지켜질 때 실력이 됩니다' },
  호랑이: { base: '움직임을 먼저 여는 학습', night: '낮의 추진을 저녁에 강제로 끊어야 합니다' },
  토끼: { base: '자극이 부드러운 학습', night: '다툼과 소음을 저녁에서 빼는 편이 낫습니다' },
  용: { base: '변화가 있는 학습', night: '큰 계획을 잠 전에 열지 않는 편이 낫습니다' },
  뱀: { base: '관찰 후 움직이는 학습', night: '혼자 정리할 정적 시간이 필요합니다' },
  말: { base: '활동량이 있는 학습', night: '낮에 몸을 쓰고 밤에는 새 자료를 줄이는 편이 낫습니다' },
  양: { base: '돌봄이 섞인 학습', night: '남을 챙긴 뒤 나의 복습 칸을 따로 두어야 합니다' },
  원숭이: { base: '전환과 응대가 많은 학습', night: '자극적인 콘텐츠를 취침 전에 끊는 편이 낫습니다' },
  닭: { base: '정돈과 기준이 있는 학습', night: '마무리를 완벽히 하지 못해도 시각에 덮는 편이 낫습니다' },
  개: { base: '약속이 많은 학습', night: '책임 목록을 덮고 자는 연습이 필요합니다' },
  돼지: { base: '여유를 남기는 학습', night: '하루를 닫는 의식을 짧게라도 두는 편이 낫습니다' },
}

type StudyRoleId = 'expand' | 'drill' | 'exam' | 'reset'

const STUDY_ROLES: Record<StudyRoleId, { label: string; headline: string; detail: string }> = {
  expand: {
    label: '새 범위를 넓히기 좋은 시기',
    headline: '익숙한 과목 옆에 한 칸을 더 열어 보기 좋은 구간입니다.',
    detail: '전부를 바꾸지 말고 새 자료는 낮에만 열고 밤에는 복습만 하는 편이 안전합니다.',
  },
  drill: {
    label: '반복과 정리를 우선하기 좋은 시기',
    headline: '새 범위를 열기보다 이미 본 내용을 다시 쓰는 구간입니다.',
    detail: '할 일 목록을 줄이고 오답과 핵심만 한 장으로 만드는 일이 앞에 놓입니다.',
  },
  exam: {
    label: '시험과 제출에 맞추기 좋은 시기',
    headline: '실력을 점수와 결과로 옮기는 구간입니다.',
    detail: '완벽을 기다리지 말고 제출 시각을 먼저 적고 그 안에서 완성도를 올리는 편이 맞습니다.',
  },
  reset: {
    label: '학습 습관을 재설계하기 좋은 시기',
    headline: '익숙한 공부 순서를 바꿔 보기 좋은 구간입니다.',
    detail: '전부를 갈아엎지 말고 시작 시각이나 과목 순서 하나만 먼저 옮기는 편이 맞습니다.',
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

function hiddenStudy(stems: string[]) {
  const keys = stems
    .map((g) => toHangulChars(g))
    .map((kr) => {
      if (kr === '갑' || kr === '을') return '겉으로는 평온해 보여도 속으로 다음 범위를 계속 키우는 습관'
      if (kr === '병' || kr === '정') return '낮에는 잘 버티다 밤에 자료를 끊지 못하는 습관'
      if (kr === '무' || kr === '기') return '남을 챙긴 뒤에야 자신의 복습을 허락하는 습관'
      if (kr === '경' || kr === '신') return '기준에 못 미치면 덮지 못하는 습관'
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

function rankedStudyRoles(d: DaYunEntry): StudyRoleId[] {
  const gan = d.ganElement.key
  const zhi = d.zhiElement.key
  const has = (k: ElementKey) => gan === k || zhi === k
  if (has('fire') && has('earth')) return ['drill', 'exam', 'reset', 'expand']
  if (has('fire') && has('water')) return ['exam', 'reset', 'expand', 'drill']
  if (has('wood') && has('water')) return ['expand', 'exam', 'reset', 'drill']
  if (has('wood') && has('earth')) return ['drill', 'expand', 'exam', 'reset']
  if (has('water') && has('metal')) return ['exam', 'drill', 'reset', 'expand']
  if (has('earth') && has('metal')) return ['drill', 'reset', 'exam', 'expand']
  if (has('fire') && has('metal')) return ['exam', 'expand', 'drill', 'reset']
  if (has('wood') && has('metal')) return ['reset', 'drill', 'expand', 'exam']
  if (has('fire') && has('wood')) return ['expand', 'exam', 'drill', 'reset']
  if (has('earth') && has('water')) return ['reset', 'drill', 'expand', 'exam']
  if (gan === 'earth' || zhi === 'earth') return ['drill', 'exam', 'reset', 'expand']
  if (gan === 'metal' || zhi === 'metal') return ['drill', 'exam', 'reset', 'expand']
  if (gan === 'wood' || zhi === 'wood') return ['expand', 'reset', 'drill', 'exam']
  if (gan === 'fire' || zhi === 'fire') return ['exam', 'expand', 'drill', 'reset']
  return ['exam', 'drill', 'reset', 'expand']
}

function pickStudyRole(d: DaYunEntry, prev: StudyRoleId | null): StudyRoleId {
  const ranked = rankedStudyRoles(d)
  return ranked.find((id) => id !== prev) ?? ranked[0]
}

function daYunStudy(d: DaYunEntry, result: SajuResult, role: StudyRoleId, previous?: DaYunEntry | null) {
  const pair = `${withGwaWa(d.ganElement.kr)} ${d.zhiElement.kr}`
  const meta = STUDY_ROLES[role]
  let extra = ''
  if (d.ganElement.key === result.weakest.key || d.zhiElement.key === result.weakest.key) {
    extra = ` 평소 약했던 ${result.weakest.kr}의 결이 배경에 들어와 익숙하지 않은 학습 리듬 연습이 필요할 수 있습니다.`
  }
  const shift = previous ? `앞 구간과 달리 이번에는 ${meta.label} 쪽으로 무게가 옮겨 갑니다.` : ''
  return { role, label: meta.label, headline: meta.headline, detail: `${meta.detail}${extra}`, shift, pair }
}

export function buildStudyDeepPages(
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
  const study = STEM_STUDY[stemKr] ?? STEM_STUDY.갑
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
  const strongEl = ELEMENT_STUDY[result.dominant.key]
  const softEl = ELEMENT_STUDY[result.weakest.key]
  const monthDay = month ? ANIMAL_STUDY[month.animal] : null
  const hourDay = hour ? ANIMAL_STUDY[hour.animal] : null
  const hourKind = hour ? diShiKind(hour.diShi) : 'shift'
  const dayKind = day ? diShiKind(day.diShi) : 'shift'
  const hidden = hiddenStudy(result.pillars.flatMap((p) => p.hideGan))
  const hasKong = result.pillars.some((p) => p.xunKong)
  const naYin = day?.naYin ? toHangulChars(day.naYin) : ''
  const ming = palaceInfo(result.mingGong)
  const taiYuan = palaceInfo(result.taiYuan)
  const genderLabel = gender === 'female' ? '여성' : '남성'
  const nowRole = daYun ? pickStudyRole(daYun, null) : null
  const nowPortrait = daYun && nowRole ? daYunStudy(daYun, result, nowRole) : null
  const daYunName = daYun ? `${daYun.stemKr}${daYun.branchKr}` : ''
  const sameCore = result.dayMaster.key === result.dominant.key

  return [
    {
      page: 1,
      title: '학업·성장 전체 구조',
      summary: `${name}님은 ${study.care} ${study.energy} 무너지기 쉬운 지점은 ${study.caution}입니다.`,
      visual: {
        kind: 'facts',
        items: [
          { label: '나를 나타내는 조합', value: combo },
          { label: '배움의 결', value: study.rhythm },
          { label: '잘 맞는 학습', value: study.care },
          { label: '빈칸이 생기는 지점', value: `${result.weakest.kr} · ${softEl.drain}` },
        ],
      },
      highlights: [
        `학습 리듬: ${study.rhythm}`,
        `잘 맞는 방식: ${study.care}`,
        `무너지기 쉬운 패턴: ${study.caution}`,
      ],
      body: [
        `당신을 나타내는 중심 기운을 일간이라고 합니다. 당신의 일간은 ${quotedWith(stemKr, eunNeun)} ${study.image}${euroRo(study.image)} 읽힙니다. '${combo}' 조합은 공부를 열고 닫는 첫 얼굴입니다.`,
        `${study.energy} ${strongEl.live}`,
        `${study.caution}이 반복되면 실력이 없다고 단정하기보다 복습 칸이 일정에 없는 신호로 읽는 편이 맞습니다.`,
        hourUnknown
          ? '출생시간이 입력되지 않아 시주와 관련된 하루 후반부 해석은 추정값입니다. 실제 야간 학습 습관과 함께 읽어 주세요.'
          : '입력하신 출생 시간과 지역 시차를 반영해 계산했습니다.',
      ],
    },
    {
      page: 2,
      title: '일간으로 보는 학습 에너지',
      summary: `${study.energy} ${study.rest} 자기관리는 ${study.care}`,
      visual: {
        kind: 'facts',
        items: [
          { label: '기본 태도', value: stemKr },
          { label: '공부의 결', value: study.energy },
        ],
      },
      body: [
        `'${combo}'의 앞자리 ${quotedWith(stemKr, eunNeun)} 학습 에너지의 기본입니다. ${study.image}${iMeoro(study.image)} 바쁜 주에도 그 태도가 먼저 나옵니다.`,
        `${study.rhythm} ${study.rest}`,
        `${study.care} 범위를 한꺼번에 몰아서 처리하기보다 하루의 마감 시간을 미리 정해 두고 과목 사이에 비워 두는 시간을 확보하는 방식이 실력을 안정시키는 데 더 잘 맞을 수 있습니다.`,
        `${withEunNeun(result.dominant.kr)} ${strongEl.habit} ${withEunNeun(result.weakest.kr)} ${softEl.habit}`,
      ],
    },
    {
      page: 3,
      title: '오행 균형과 학습 습관',
      summary: `${strongEl.live} ${softEl.drain} 습관으로는 ${strongEl.habit}`,
      visual: {
        kind: 'bars',
        items: elementKeys.map((key) => ({
          label: `${ELEMENTS[key].kr} · ${ELEMENT_STUDY[key].habit}`,
          value: counts[key],
          color: ELEMENTS[key].color,
          tone: elementTone(counts[key], max, min),
        })),
      },
      body: [
        '오행은 나무, 불, 흙, 쇠, 물의 다섯 기운입니다. 학업에서는 새 범위와 복습의 균형으로 읽습니다.',
        `${withEunNeun(result.dominant.kr)} 가장 두드러집니다. ${strongEl.live} ${strongEl.habit}`,
        `${withEunNeun(result.weakest.kr)} 상대적으로 적습니다. ${softEl.drain} ${softEl.habit}`,
        `${gwaWaIGaSafe(result.dayMaster.kr, result.dominant.kr)} 성격이 ${sameCore ? '같아서 자기 원칙으로 공부를 밀기 쉽습니다.' : '달라 환경의 공기가 집중을 크게 가릅니다.'}`,
      ],
    },
    {
      page: 4,
      title: '월주로 보는 학습 기반',
      summary: month && monthDay
        ? `태어난 달의 결은 ${monthDay.base}입니다. 공부 환경의 토대가 여기서 잡힙니다.`
        : '월주를 특정하지 못해 일간의 학습 태도를 기반으로 읽습니다.',
      body: [
        '월주는 태어난 달의 기둥으로 환경과 기반을 가리킵니다. 학업에서는 어떤 공기가 있어야 오래 앉는지를 보여 줍니다.',
        month && monthDay
          ? `'${pillarCombo(month)}'의 결은 ${monthDay.base}입니다. ${monthDay.night}`
          : `${study.rhythm} 기반이 흐릿하면 장소를 먼저 고정하는 일이 공부입니다.`,
        dayKind === 'expand'
          ? '일간의 힘이 뻗는 흐름과 맞물리면 새 범위를 열기 쉬운 기반입니다. 그 힘을 밤에까지 밀지 마세요.'
          : '기반이 버티는 흐름이면 새 자료보다 같은 시각의 반복이 실력으로 남습니다.',
      ],
    },
    {
      page: 5,
      title: '시주로 보는 하루의 학습 리듬',
      summary: hourUnknown
        ? '출생시간이 없어 저녁 이후의 학습 리듬은 추정입니다. 실제 취침 시각과 함께 읽어 주세요.'
        : hour && hourDay
          ? `하루 후반부의 결은 ${hourDay.base}입니다. ${hourDay.night}`
          : '시주를 특정하지 못해 저녁 학습은 일간의 종료 습관으로 읽습니다.',
      body: [
        '시주는 태어난 시간의 기둥으로 하루의 후반과 마감 습관을 가리킵니다. 시험 전날 밤이 흔들리는 지점이 여기에 해당합니다.',
        hourUnknown
          ? '시간이 비어 있으면 야간 학습을 단정하지 않습니다. 대신 취침 전 한 시간을 복습이 아니라 덮는 시간으로 정해 보세요.'
          : hour && hourDay
            ? `'${pillarCombo(hour)}'의 결은 ${hourDay.base}입니다. ${hourDay.night}`
            : `${study.rest} 저녁의 과제는 새 범위를 여는 일이 아니라 덮는 일입니다.`,
        hourKind === 'expand'
          ? '저녁에 힘이 살아나는 흐름이면 낮에 미룬 범위를 밤에 몰아 넣기 쉽습니다. 밤에는 오답만 남기는 편이 안전합니다.'
          : '저녁이 버티는 흐름이면 마감 시각을 지키는 것이 실력입니다.',
      ],
    },
    {
      page: 6,
      title: '합으로 보는 함께 배우는 흐름',
      summary: he.length
        ? '함께 움직이는 학습이 잘 붙는 흐름이 있습니다. 스터디와 피드백이 실력을 밀어 줄 수 있습니다.'
        : '홀로 앉는 학습이 더 오래가는 흐름일 수 있습니다. 무리한 스터디보다 혼자 덮는 시간이 먼저입니다.',
      highlights: he.length
        ? he.slice(0, 3).map((item) => `${item.type}: ${item.desc || item.type}`)
        : ['혼자 정리하는 시간이 실력의 중심이 될 수 있습니다.'],
      body: [
        '합은 서로 끌어당기는 흐름입니다. 학업에서는 함께 배우는 자리와 피드백이 붙는 장면으로 읽습니다.',
        he.length
          ? `합의 결이 보이면 설명하고 질문하는 학습이 복습을 대신할 때가 있습니다. 다만 상대의 일정에 내 마감 시각을 맡기지 마세요.`
          : '뚜렷한 합이 보이지 않으면 억지로 스터디를 늘리기보다 혼자 쓰는 노트가 자산입니다.',
        `${study.care} 함께여도 끝나는 시각은 내가 잠급니다.`,
      ],
    },
    {
      page: 7,
      title: '충으로 보는 집중이 깨지는 지점',
      summary: chong.length
        ? '계획이 뒤집히기 쉬운 흐름이 있습니다. 실력이 없어서가 아니라 범위가 흔들려 복습이 비는 장면입니다.'
        : '크게 뒤집히는 충돌보다 작은 방해가 집중을 깎는 편일 수 있습니다.',
      highlights: chong.length
        ? ['계획이 바뀌어도 복습 칸은 지우지 않기', '새 자료를 밤에 열지 않기']
        : ['알림을 끊는 시간이 집중을 지킵니다.'],
      body: [
        '충과 형은 부딪히고 꼬이는 흐름입니다. 학업에서는 시험 일정 변경, 환경 소음, 갑작스러운 과제처럼 계획이 흔들리는 장면으로 나타납니다.',
        chong.length
          ? '충돌이 보이면 완벽한 계획보다 최소 단위의 복습을 고정하세요. 흔들려도 남는 한 장이 실력입니다.'
          : '큰 충이 없어도 작은 알림이 범위를 부숩니다. 시작하는 시각에 화면을 잠그는 일이 실제 공부입니다.',
        `${study.caution}이 충이 생활에서 드러나는 모습입니다.`,
      ],
    },
    {
      page: 8,
      title: '올해의 학습 공기',
      summary: seun
        ? `${seun.year}년의 세운은 올해 배움의 공기입니다. 새 범위를 열지 복습을 굳힐지 한 문장으로 정해 두면 흔들림이 줄어듭니다.`
        : '올해의 세운을 특정하지 못해 현재 십 년의 학습 역할로 읽습니다.',
      visual: seun
        ? {
            kind: 'facts',
            items: [
              { label: '올해', value: `${seun.year}년` },
              { label: '올해의 결', value: `${seun.ganZhi}` },
            ],
          }
        : undefined,
      body: [
        '세운은 한 해의 공기입니다. 학업에서는 시험과 성장이 열리는 타이밍의 배경으로 읽습니다.',
        seun
          ? `${seun.year}년은 '${seun.ganZhi}'의 결이 얹힙니다. ${nowPortrait ? nowPortrait.headline : study.care}`
          : `${study.care} 올해를 특정하지 못하면 이 문장이 기준이 됩니다.`,
        nowRole === 'exam'
          ? '올해는 제출과 시험에 맞추는 공기가 강합니다. 완벽을 기다리지 말고 마감 시각을 먼저 적으세요.'
          : nowRole === 'expand'
            ? '올해는 범위를 한 칸 넓히기 좋은 공기입니다. 새 자료는 낮에만 여세요.'
            : nowRole === 'drill'
              ? '올해는 새 범위보다 이미 본 내용을 다시 쓰는 공기가 맞습니다.'
              : '올해는 공부 순서 하나만 바꿔 보는 재설계가 맞습니다.',
      ],
    },
    {
      page: 9,
      title: '지장간으로 보는 숨은 학습 패턴',
      summary: hidden.length
        ? `겉으로 바로 안 보여도 이미 있는 공부 습관이 있습니다. ${joinKr(hidden)}`
        : '숨은 패턴보다 이미 보이는 시작과 종료 시각을 다듬는 편이 먼저일 수 있습니다.',
      highlights: hidden.length
        ? hidden.map((item) => `${withEunNeun(item)} 낮의 페이스와 따로 밤에 나타날 수 있습니다.`)
        : ['지금은 보이는 시간표의 빈 칸을 지키는 것이 우선일 수 있습니다.'],
      body: [
        '지장간은 지지 안에 숨어 겉으로 바로 안 보이는 천간입니다. 이름은 몰라도 평소 잘 안 드러나는 공부 습관으로 읽으면 됩니다.',
        hidden.length
          ? `${joinKr(hidden)}이 그 지점입니다. 낮에는 잘 하는 것처럼 보여도 밤의 마지막 한 시간이 그 습관을 드러냅니다. 그 한 시간을 일정에 복습 또는 덮기로 표시해 보세요.`
          : '숨은 습관이 뚜렷하지 않으면 억지로 새 루틴을 만들기보다 이미 지키는 시작 시각을 자산으로 삼으세요.',
        '실력이 없는 것이 아니라 공부가 새는 지점입니다. 패턴을 알면 그 시간대만 막을 수 있습니다.',
      ],
    },
    {
      page: 10,
      title: '납음으로 보는 학습의 결',
      summary: naYin
        ? `납음은 기둥 조합이 만드는 전통적 질감입니다. '${naYin}'의 결로 공부의 분위기를 읽으며 성적의 확정으로 보지 않습니다.`
        : '납음을 특정하지 못해 일간의 학습 태도로 결을 읽습니다.',
      body: [
        '납음은 간지 조합이 빚는 전통 명리의 상징입니다. 학습 방식과 분위기의 결로만 사용하고 등수처럼 읽지 않습니다.',
        naYin
          ? `'${naYin}'의 질감이 '${combo}' 위에 얹혀 있습니다. ${study.rhythm} 이 결이 환경의 정돈이나 온기 또는 정적을 가리키는 상징일 뿐 실력을 확정하지 않습니다.`
          : `${study.rhythm} 분위기의 결은 일간의 태도에서 이어집니다.`,
        `${strongEl.habit} 결을 지키려면 거창한 다짐보다 반복되는 시각이 필요합니다.`,
      ],
    },
    {
      page: 11,
      title: '공망으로 보는 학습의 빈틈',
      summary: hasKong
        ? '어떤 자리가 비어 보이기 쉬운 흐름이 있습니다. 재능이 아니라 복습과 제출이 빠지기 쉬운 빈칸으로 읽습니다.'
        : '뚜렷하게 비는 자리는 잘 보이지 않습니다. 빈칸보다 끝나는 시각이 없는 하루를 먼저 막으세요.',
      highlights: hasKong
        ? ['기대만 있고 복습이 없는 일정', '쉬는 날을 죄책감의 빈칸으로 두는 습관']
        : ['마감 시각이 없는 과제', '취침 전 새 자료를 여는 습관'],
      body: [
        hasKong
          ? '공망은 어떤 자리가 비어 보이기 쉬운 흐름입니다. 학업에서는 해야 할 범위만 적히고 복습이 적히지 않는 장면으로 나타날 수 있습니다. 재능의 결핍으로 해석하지 않습니다.'
          : '뚜렷한 공망이 보이지 않습니다. 억지로 결핍을 만들지 말고 이미 있는 일정의 끝선을 점검하세요.',
        '학습의 빈틈은 대개 거창한 실패가 아닙니다. 이동 사이, 수업 뒤, 취침 전 30분처럼 이름이 없는 시간이 새는 지점입니다. 그 구간에 복습이라고 이름을 붙이면 빈칸이 일정으로 바뀝니다.',
        he.length
          ? '함께 움직이는 습관이 있어도 상대의 일정에 내 복습을 맡기지 마세요. 끝나는 시각은 내가 잠급니다.'
          : '혼자 지키는 시간표에서는 새 범위보다 먼저 복습 칸을 넣는 것이 빈틈을 막는 방법입니다.',
      ],
    },
    {
      page: 12,
      title: '현재 대운의 성장 흐름',
      summary: daYun && nowPortrait
        ? `지금 십 년의 역할은 ${nowPortrait.label}입니다. ${nowPortrait.headline}`
        : '현재 십 년 흐름을 특정하지 못해 기본 학습 태도를 기준으로 읽어 주세요.',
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
        `대운은 대략 십 년 단위로 바뀌는 삶의 배경입니다. 입력하신 성별(${genderLabel})을 반영해 계산된 현재 대운을 기준으로 읽습니다. 지능이 바뀐다는 뜻이 아니라 같은 당신이 실력을 다루는 공기가 바뀝니다.`,
        daYun && nowPortrait
          ? `지금 구간은 '${daYunName}'입니다. ${study.care} 태도 위에 ${nowPortrait.pair}의 기운이 배경을 이룹니다. ${nowPortrait.headline} ${nowPortrait.detail}`
          : '현재 십 년을 특정하지 못했습니다.',
        nowRole === 'expand'
          ? '지금은 범위를 조금 늘릴 여지는 있으나 밤의 마감 시각은 그대로 두세요. 낮 학습만 한 칸 늘리는 일이 실제 성장입니다.'
          : nowRole === 'drill'
            ? '지금은 새 자료보다 이미 있는 오답을 고치는 일이 먼저입니다. 할 일 목록을 줄이는 것이 공부입니다.'
            : nowRole === 'exam'
              ? '지금은 실력보다 제출 칸에 이름을 붙이는 일이 우선입니다. 시험일을 비워 두지 말고 일정에 제출이라고 적으세요.'
              : '지금은 공부 순서를 한 가지만 바꿔 보는 재설계가 맞습니다. 시작 시각이나 과목 순서 중 하나만 옮기세요.',
      ],
    },
    {
      page: 13,
      title: '앞으로의 학업·성장 흐름',
      summary: (() => {
        if (!upcoming[0] || !nowRole) {
          return '이후 큰 구간이 많이 남아 있지 않다면 지금 지키는 마감 시각이 더 중요할 수 있습니다.'
        }
        const nextRole = pickStudyRole(upcoming[0], nowRole)
        const next = daYunStudy(upcoming[0], result, nextRole, daYun)
        return `다음 큰 구간은 ${upcoming[0].startAge}세부터이며 역할은 ${next.label}입니다. ${next.headline}`
      })(),
      body: [
        upcoming.length
          ? '앞으로의 십 년은 나이와 연도로 나뉩니다. 각 구간에 서로 다른 학습 역할을 둡니다.'
          : '이후 목록이 짧다면 새 범위보다 지금 리듬을 고정하는 전략이 우선입니다.',
        ...upcoming.map((d, index) => {
          const prevDaYun = index === 0 ? daYun : upcoming[index - 1]
          let prevRole: StudyRoleId | null = nowRole
          for (let i = 0; i < index; i += 1) {
            prevRole = pickStudyRole(upcoming[i], prevRole)
          }
          const role = pickStudyRole(d, prevRole)
          const portrait = daYunStudy(d, result, role, prevDaYun)
          const shift = portrait.shift ? ` ${portrait.shift}` : ''
          return `${d.startAge}세부터 ${d.endAge}세(${d.startYear}~${d.endYear})는 ${portrait.pair}의 기운이 함께하며 역할은 ${portrait.label}입니다.${shift} ${portrait.headline} ${portrait.detail}`
        }),
      ],
    },
    {
      page: 14,
      title: '태원·명궁과 배움의 중심',
      summary: taiYuan || ming
        ? '태원은 공부를 시작하는 바탕이고 명궁은 실력을 이끄는 방향입니다. 둘을 학습의 중심축으로 읽으며 성적 예측으로 확장하지 않습니다.'
        : '태원과 명궁을 특정하지 못해 일간의 학습 태도를 중심축으로 읽습니다.',
      visual: {
        kind: 'facts',
        items: [
          { label: '태원', value: taiYuan?.kr ?? '참고 불가' },
          { label: '명궁', value: ming?.kr ?? '참고 불가' },
        ],
      },
      body: [
        '태원은 삶이 자리를 잡는 바탕으로 책상과 첫 공부처럼 하루를 여는 조건으로 읽습니다. 명궁은 삶의 방향이 놓이는 자리로 내가 실력을 어떤 순서로 이끌고 싶은지를 가리킵니다. 시험 결과를 대신하지 않습니다.',
        taiYuan
          ? `태원 '${taiYuan.kr}'${taiYuan.el ? `${eunNeun(taiYuan.kr)} ${ELEMENT_STUDY[taiYuan.el].live}` : `${eunNeun(taiYuan.kr)} ${study.care}`}`
          : '태원을 읽지 못하면 시작 시각부터 학습의 바탕으로 삼으세요.',
        ming
          ? `명궁 '${ming.kr}'${eunNeun(ming.kr)} 성장의 방향과 맞닿아 있습니다. ${ming.el ? ELEMENT_STUDY[ming.el].habit : study.care}`
          : `${study.care} 이 문장이 하루의 중심축이 됩니다.`,
        '중심축은 거창한 목표가 아닙니다. 덮는 시각이 지켜질 때 다른 습관이 덜 흔들립니다.',
      ],
    },
    {
      page: 15,
      title: '나에게 맞는 학업·성장 전략',
      summary: `당신에게 가장 중요한 습관은 ${study.care}입니다. 무너지기 쉬운 패턴은 ${study.caution}입니다. 지금은 ${nowPortrait?.label ?? '마감 시각 지키기'}를 보고 장기적으로는 ${strongEl.habit}`,
      visual: {
        kind: 'facts',
        items: [
          { label: '핵심 습관', value: study.care },
          { label: '지금 십 년', value: nowPortrait?.label || '기본 리듬 유지' },
          { label: '밤의 과제', value: study.rest },
        ],
      },
      body: [
        `나에게 가장 중요한 학습 습관은 ${study.care}입니다. ${study.rhythm}`,
        `학업에서 무너지기 쉬운 패턴은 ${study.caution}입니다. ${chong.length ? '계획이 뒤집혀도 복습 칸은 지우지 마세요.' : '거절하지 못한 일이 복습 칸을 삼키지 않게 끝나는 시각을 먼저 적으세요.'}`,
        nowPortrait
          ? `현재 가장 우선해야 할 성장은 ${nowPortrait.label}입니다. ${nowPortrait.headline}`
          : '현재 가장 우선해야 할 것은 하루의 마감 시간을 정해 그 뒤에 새 자료를 열지 않는 것입니다.',
        `장기적으로 유지하기 좋은 학습 방식은 ${strongEl.habit} ${study.rest} 당신은 '${combo}'의 결로 공부를 엽니다. 열심히 하라는 추상 조언 대신 마감 시각과 그 사이의 복습 칸을 일정에 이름으로 남기면 실력이 오래갑니다.`,
      ],
      actions: [
        '하루의 마감 시간을 먼저 적고 그 뒤에 새 자료를 열지 않기',
        study.caution.includes('복습') || study.caution.includes('제출')
          ? '취침 전 화면을 끄는 시각을 정해 두기'
          : '과목 사이에 비워 두는 시간을 이름으로 표시하기',
        nowRole === 'exam'
          ? '시험일과 제출을 일정에 이름으로 적기'
          : nowRole === 'expand'
            ? '낮 학습만 한 칸 늘리고 밤은 복습만 하기'
            : '할 일 목록을 세 가지로 줄이기',
        hourUnknown ? '밤에 새 자료를 여는 시각을 기록해 추정 리듬을 보완하기' : '개인 공부가 시작되는 시각을 알람으로 두기',
        seun ? `${seun.year}년에는 범위를 늘릴지 정리를 굳힐지를 한 문장으로 정해 두기` : '올해 지키고 싶은 학습 종료 시각을 한 문장으로 적기',
      ],
    },
  ]
}
