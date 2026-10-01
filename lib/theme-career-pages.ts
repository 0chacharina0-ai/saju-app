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

type WorkStem = {
  image: string
  solo: string
  collab: string
  lead: string
  pace: string
  duty: string
  strength: string
  caution: string
}

const STEM_WORK: Record<string, WorkStem> = {
  갑: {
    image: '큰 나무처럼 방향을 세우고 앞으로 뻗는 기운',
    solo: '혼자 큰 그림을 잡고 일을 밀 때 강점이 살아납니다',
    collab: '세부 조율보다 목표를 먼저 밝히는 편이라 업무 분담을 문서로 남기면 팀 프로젝트가 덜 흔들립니다',
    lead: '지시를 기다리기보다 먼저 방향을 정하고 움직이려 합니다',
    pace: '충분히 재기보다 실행으로 판을 여는 속도가 빠릅니다',
    duty: '책임을 맡으면 범위를 넓혀 떠안기 쉬워 우선순위를 먼저 자르는 편이 좋습니다',
    strength: '큰 목표를 세우고 앞에서 일을 이끌 때',
    caution: '혼자 전부를 끌어안아 팀의 속도를 놓치는 패턴',
  },
  을: {
    image: '덩굴처럼 사람과 상황에 맞춰 자라는 기운',
    solo: '완전히 고립된 자리는 힘이 빠지고 옆 사람과 호흡이 맞을 때 집중이 오래갑니다',
    collab: '상사와 동료 사이에서 온도를 맞추며 일을 이어 가는 조율이 강점입니다',
    lead: '강한 지시보다 합의를 만든 뒤 움직이는 편이 자연스럽습니다',
    pace: '바로 밀어붙이기보다 분위기와 조건을 살핀 뒤 실행합니다',
    duty: '책임을 맡으면 모두를 챙기려다 본인 업무가 밀릴 수 있어 범위부터 정하는 것이 필요합니다',
    strength: '이해관계를 맞춰 프로젝트를 앞으로 밀 때',
    caution: '거절을 미뤄 역할이 끝없이 늘어나는 패턴',
  },
  병: {
    image: '태양처럼 드러내고 자리를 밝히는 기운',
    solo: '성과가 보이지 않는 자리에서는 동력이 떨어지고 발표나 공유가 있을 때 속도가 납니다',
    collab: '팀의 분위기를 열고 거래처 앞에서 설득하는 장면이 잘 맞습니다',
    lead: '앞에서 방향을 말하고 사람들을 움직이는 주도성이 강합니다',
    pace: '검토를 길게 끌기보다 일단 보여 주고 고치는 실행이 익숙합니다',
    duty: '책임을 맡으면 노출이 커져 체면과 실무를 함께 지켜야 합니다',
    strength: '성과를 드러내고 지지를 모아 일을 키울 때',
    caution: '보이는 일에만 에너지를 써서 마감이 남는 패턴',
  },
  정: {
    image: '촛불처럼 한곳에 오래 집중해 태우는 기운',
    solo: '방해가 적은 자리에서 한 주제에 몰입할 때 실력이 드러납니다',
    collab: '큰 회의보다 소수와 깊게 다듬는 협업이 잘 맞습니다',
    lead: '앞에서 밀어붙이기보다 완성도로 신뢰를 쌓은 뒤 주도권이 생깁니다',
    pace: '빠르게 던지기보다 충분히 살펴 결과물의 질을 올리는 편입니다',
    duty: '책임을 맡으면 세부를 직접 만지려 해 위임 선을 정해 두는 편이 좋습니다',
    strength: '한 분야의 완성도로 평가받을 때',
    caution: '완벽을 기다리다 공유 시점을 놓치는 패턴',
  },
  무: {
    image: '산처럼 무게를 버티며 자리를 지키는 기운',
    solo: '흔들리는 조직보다 책임이 분명한 자리에서 오래 버틸 때 강합니다',
    collab: '팀의 기둥처럼 일정을 붙잡고 약속을 지키는 역할이 잘 맞습니다',
    lead: '화려한 지시보다 끝까지 책임지는 모습으로 리더 역할을 만듭니다',
    pace: '즉흥보다 기준이 선 뒤 움직이는 실행이 편합니다',
    duty: '책임을 맡으면 범위를 쉽게 내려놓지 못해 위임 연습이 필요합니다',
    strength: '안정적인 조직에서 핵심 책임을 오래 맡을 때',
    caution: '변화를 미루다 한 번에 직무가 흔들리는 패턴',
  },
  기: {
    image: '흙처럼 실무를 받아 살리는 기운',
    solo: '혼자 전면에 서는 자리보다 뒤에서 구조를 짜 줄 때 능률이 납니다',
    collab: '업무 분담과 지원처럼 팀이 돌아가게 하는 역할이 강점입니다',
    lead: '강한 명령보다 실무를 정리해 결정을 돕는 방식으로 영향력을 냅니다',
    pace: '한 번에 밀어붙이기보다 단계를 나눠 점검하는 편입니다',
    duty: '책임을 맡으면 남의 일까지 받아 소모가 커질 수 있습니다',
    strength: '실무를 나누고 팀을 안정시킬 때',
    caution: '거절 없이 일을 받아 본인 평가가 흐려지는 패턴',
  },
  경: {
    image: '쇠처럼 기준을 세워 잘라 내는 기운',
    solo: '원칙이 있는 단독 판단에서 속도가 나고 애매한 지시 아래에서는 마찰이 생깁니다',
    collab: '역할과 기한을 분명히 나눈 팀 프로젝트가 잘 맞습니다',
    lead: '지시를 받기보다 기준을 정하고 결정을 닫는 주도성이 강합니다',
    pace: '오래 검토하기보다 빠르게 결론을 내고 실행에 옮깁니다',
    duty: '책임을 맡으면 기준이 엄해져 동료와 온도 차가 생길 수 있습니다',
    strength: '기준과 마감으로 성과를 닫을 때',
    caution: '성급한 결단으로 협의 과정이 생략되는 패턴',
  },
  신: {
    image: '보석처럼 품질을 가려 가치를 밝히는 기운',
    solo: '전문 영역을 깊게 파는 자리에서 평가가 좋아집니다',
    collab: '품질 기준을 나누는 소수 협업이 잘 맞고 대충 넘어가는 조직문화와는 어긋납니다',
    lead: '권한으로 밀기보다 완성도로 신뢰를 얻은 뒤 주도합니다',
    pace: '속도보다 결과물의 완성도를 먼저 봅니다',
    duty: '책임을 맡으면 기준이 높아져 위임이 어려울 수 있습니다',
    strength: '전문성과 품질로 인정받을 때',
    caution: '기준이 흔들리면 결정을 미루거나 반대로 과하게 자르는 패턴',
  },
  임: {
    image: '큰 물처럼 부서와 현장을 잇는 기운',
    solo: '한 칸에만 묶이면 답답하고 이동과 조율이 있는 일에서 힘이 납니다',
    collab: '거래처와 내부 팀을 연결하거나 여러 직무를 잇는 협업이 잘 맞습니다',
    lead: '고정된 지시보다 상황을 읽고 판을 옮기는 주도성이 있습니다',
    pace: '한곳에 오래 붙기보다 흐름을 바꿔 가며 실행합니다',
    duty: '책임을 맡으면 범위가 넓어져 우선순위를 자주 다시 정해야 합니다',
    strength: '부서와 현장을 연결해 일을 흐르게 할 때',
    caution: '새 일만 열고 마감을 남에게 미루는 패턴',
  },
  계: {
    image: '이슬처럼 정보와 아이디어를 스며 넣는 기운',
    solo: '조용히 자료를 읽고 방향을 찾는 집중이 강점입니다',
    collab: '큰 자리의 발언보다 핵심만 정리해 전달하는 협업이 잘 맞습니다',
    lead: '앞에서 밀어붙이기보다 정보로 결정을 돕는 방식이 자연스럽습니다',
    pace: '즉흥 실행보다 살펴본 뒤 움직이는 편입니다',
    duty: '책임을 맡으면 드러나는 평가에 부담을 느껴 공유가 늦어질 수 있습니다',
    strength: '정보와 아이디어로 조용히 판을 바꿀 때',
    caution: '준비가 끝날 때까지 역할을 미뤄 기회가 지나가는 패턴',
  },
}

const ELEMENT_WORK: Record<ElementKey, { env: string; drain: string; focus: string }> = {
  wood: {
    env: '성장과 기획이 있는 팀에서 에너지가 살아납니다',
    drain: '성장 없이 같은 절차만 반복하는 조직에서는 소모가 커질 수 있습니다',
    focus: '기획과 사람 성장처럼 키우는 일이 직무 전문성과 잘 맞습니다',
  },
  fire: {
    env: '성과가 공유되고 움직임이 있는 조직에서 에너지가 살아납니다',
    drain: '대기만 길고 피드백이 없는 자리에서는 동력이 떨어질 수 있습니다',
    focus: '표현과 실행처럼 드러나는 일이 평가와 인정으로 이어지기 쉽습니다',
  },
  earth: {
    env: '책임 범위가 분명하고 안정적인 조직에서 에너지가 살아납니다',
    drain: '규칙이 자주 바뀌는 변화 중심 조직에서는 소모가 커질 수 있습니다',
    focus: '관리와 운영처럼 기반을 지키는 일이 잘 맞습니다',
  },
  metal: {
    env: '기준과 완성도가 존중되는 조직에서 에너지가 살아납니다',
    drain: '대충 넘기는 문화에서는 갈등과 소모가 커질 수 있습니다',
    focus: '품질과 원칙처럼 정리하는 일이 전문성으로 쌓입니다',
  },
  water: {
    env: '정보와 사람 그리고 현장이 오가는 조직에서 에너지가 살아납니다',
    drain: '창구가 막힌 고정 자리에서는 답답함이 커질 수 있습니다',
    focus: '연결과 분석처럼 흐르게 하는 일이 커리어를 넓힙니다',
  },
}

const ANIMAL_ORG: Record<string, { fit: string; image: string }> = {
  쥐: { fit: '전환이 빠른 조직', image: '빈틈을 찾아 일을 옮기는 실무자' },
  소: { fit: '꾸준히 쌓는 안정적인 조직', image: '약속을 지키는 운영의 중심' },
  호랑이: { fit: '개척이 있는 현장', image: '먼저 판을 여는 추진 역할' },
  토끼: { fit: '조율이 필요한 팀', image: '온도를 맞추는 조정 역할' },
  용: { fit: '큰 변화가 있는 조직', image: '큰 그림을 그리는 기획 역할' },
  뱀: { fit: '준비 후 움직이는 전문 팀', image: '뒤에서 판을 읽는 전략 역할' },
  말: { fit: '활동량이 있는 현장', image: '속도를 내는 실행 역할' },
  양: { fit: '서로를 받쳐 주는 팀', image: '실무를 받쳐 주는 지원 역할' },
  원숭이: { fit: '전환과 응대가 많은 조직', image: '막힌 일을 풀어 주는 조율 역할' },
  닭: { fit: '완성도 기준이 있는 조직', image: '품질을 지키는 검수 역할' },
  개: { fit: '신뢰와 책임이 분명한 조직', image: '약속을 지키는 관리 역할' },
  돼지: { fit: '마감을 존중하는 조직', image: '일을 닫아 주는 마무리 역할' },
}

type CareerRoleId = 'skill' | 'expert' | 'influence' | 'lead' | 'stable' | 'pivot' | 'advise'

const CAREER_ROLES: Record<CareerRoleId, { label: string; headline: string; detail: string }> = {
  skill: {
    label: '실력 확장',
    headline: '맡은 일의 폭을 넓혀 실력을 키우기 좋은 구간입니다.',
    detail: '한 칸에만 머물기보다 인접 업무를 배워 결과물의 종류를 늘리는 쪽이 평가로 이어질 수 있습니다.',
  },
  expert: {
    label: '전문성 구축',
    headline: '한 분야의 기준을 세워 전문성을 굳히기 좋은 구간입니다.',
    detail: '일을 많이 열기보다 반복되는 성과의 질을 올려 직무 전문성으로 남는 편이 유리합니다.',
  },
  influence: {
    label: '조직 내 영향력 확대',
    headline: '결과물이 팀 밖까지 알려져 영향력이 커질 수 있는 구간입니다.',
    detail: '혼자 완성하기보다 공유와 설득으로 의사결정에 가까워지는 자리가 중요합니다.',
  },
  lead: {
    label: '리더십',
    headline: '사람을 이끌고 책임을 나누는 리더 역할이 앞에 놓일 수 있는 구간입니다.',
    detail: '실무를 직접 다 쥐기보다 우선순위와 업무 분담을 정하는 힘이 성과가 됩니다.',
  },
  stable: {
    label: '직업적 안정',
    headline: '새 판을 열기보다 현재 직무의 신뢰를 굳히는 구간입니다.',
    detail: '이직보다 책임 범위를 안정적으로 지키는 쪽이 평가와 인정으로 이어질 수 있습니다.',
  },
  pivot: {
    label: '새로운 분야 전환',
    headline: '익숙한 직무 옆의 새 분야를 시험해 보기 좋은 구간입니다.',
    detail: '전부를 버리기보다 작은 프로젝트로 전환 가능성을 확인한 뒤 역할을 옮기는 편이 안전합니다.',
  },
  advise: {
    label: '경험을 활용한 자문과 관리',
    headline: '직접 실행보다 경험으로 판을 설계하고 자문하는 역할이 맞는 구간입니다.',
    detail: '실무를 붙잡는 대신 기준과 방향을 넘겨 주는 관리가 커리어의 다음 층이 될 수 있습니다.',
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

function shiLabels(pillar: Pillar) {
  return [pillar.shiShenGan, ...pillar.shiShenZhi].filter(Boolean)
}

function isOfficer(label: string) {
  return /관|官|살|杀|殺|칠살|정관|편관/.test(label)
}

function isOutput(label: string) {
  return /식|食|상|伤|傷|식신|상관/.test(label)
}

function isResource(label: string) {
  return /인|印|정인|편인/.test(label)
}

function isPeer(label: string) {
  return /비|比|겁|劫|비견|겁재/.test(label)
}

function pillarsBy(result: SajuResult, test: (label: string) => boolean) {
  return result.pillars.filter((pillar) => shiLabels(pillar).some(test))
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

function hiddenCareer(stems: string[]) {
  const keys = stems
    .map((g) => toHangulChars(g))
    .map((kr) => {
      if (kr === '갑' || kr === '을') return '사람을 키우거나 기획을 오래 붙잡은 경험'
      if (kr === '병' || kr === '정') return '아직 본업 평가에 올리지 않은 표현력이나 전문 감각'
      if (kr === '무' || kr === '기') return '이미 쌓인 실무 내공과 신뢰를 붙잡는 힘'
      if (kr === '경' || kr === '신') return '기준과 품질로 일을 가리는 기술'
      if (kr === '임' || kr === '계') return '부서를 잇거나 정보를 모아 판을 읽는 힘'
      return ''
    })
    .filter(Boolean)
  return [...new Set(keys)].slice(0, 2)
}

function performancePath(result: SajuResult, officer: Pillar[], output: Pillar[], resource: Pillar[], peer: Pillar[]) {
  if (output.some((p) => p.key === 'hour')) {
    return {
      kind: 'delivery',
      label: '결과물을 마감까지 닫을 때 실력이 성과로 바뀌는 편',
      detail: '아이디어만으로는 점수가 나지 않고 제출과 공유가 이뤄질 때 평가와 인정으로 이어질 가능성이 높습니다.',
    }
  }
  if (officer.some((p) => p.key === 'month')) {
    return {
      kind: 'title',
      label: '조직의 평가와 직함이 성과를 증명해 주는 편',
      detail: '혼자 잘했다고 느끼기보다 상사와 조직의 기준에 맞춰 결과가 남을 때 커리어가 앞으로 갑니다.',
    }
  }
  if (output.some((p) => p.key === 'day')) {
    return {
      kind: 'craft',
      label: '본인이 만든 산출물이 곧 평가가 되는 편',
      detail: '직함보다 결과물의 완성도가 신뢰를 만듭니다. 보여 줄 수 있는 일을 주기적으로 남기는 것이 유리합니다.',
    }
  }
  if (officer.some((p) => p.key === 'day')) {
    return {
      kind: 'duty',
      label: '책임과 권한이 커질 때 실력이 드러나는 편',
      detail: '실무만 반복하기보다 결정 범위가 넓어질 때 성과가 직업적 위치로 연결되기 쉽습니다.',
    }
  }
  if (resource.length) {
    return {
      kind: 'learn',
      label: '배우고 정리한 내용을 전달할 때 성과가 되는 편',
      detail: '혼자 아는 상태로 두지 말고 매뉴얼이나 보고로 남길 때 실력이 조직에 보입니다.',
    }
  }
  if (peer.length) {
    return {
      kind: 'peer',
      label: '동료와 역할을 나눌 때 속도가 성과가 되는 편',
      detail: '혼자 완성도를 끌어올리기보다 업무 분담이 분명할 때 같은 시간도 결과로 남기 쉽습니다.',
    }
  }
  if (officer.length) {
    return {
      kind: 'eval',
      label: '평가 기준이 분명한 일에서 실력이 점수로 바뀌는 편',
      detail: '모호한 기여보다 목표와 기한이 적힌 업무에서 인정받기 쉽습니다.',
    }
  }
  return {
    kind: 'trust',
    label: '한 가지를 오래 반복해 신뢰가 성과가 되는 편',
    detail: '당장 눈에 띄는 점수보다 맡은 일을 끊기지 않게 이어 가는 힘이 직업적 위치로 쌓일 수 있습니다.',
  }
}

function rankedRoles(d: DaYunEntry): CareerRoleId[] {
  const gan = d.ganElement.key
  const zhi = d.zhiElement.key
  const has = (k: ElementKey) => gan === k || zhi === k
  if (has('fire') && has('earth')) return ['lead', 'influence', 'stable', 'expert']
  if (has('fire') && has('water')) return ['pivot', 'skill', 'influence', 'advise']
  if (has('wood') && has('water')) return ['skill', 'pivot', 'expert', 'advise']
  if (has('wood') && has('earth')) return ['stable', 'skill', 'expert', 'lead']
  if (has('water') && has('metal')) return ['expert', 'advise', 'influence', 'stable']
  if (has('earth') && has('metal')) return ['stable', 'expert', 'lead', 'advise']
  if (has('fire') && has('metal')) return ['influence', 'lead', 'expert', 'pivot']
  if (has('wood') && has('metal')) return ['expert', 'skill', 'influence', 'stable']
  if (has('fire') && has('wood')) return ['skill', 'influence', 'lead', 'pivot']
  if (has('earth') && has('water')) return ['advise', 'stable', 'pivot', 'skill']
  if (gan === 'earth' || zhi === 'earth') return ['stable', 'advise', 'expert', 'lead']
  if (gan === 'metal' || zhi === 'metal') return ['expert', 'influence', 'stable', 'lead']
  if (gan === 'wood' || zhi === 'wood') return ['skill', 'pivot', 'expert', 'influence']
  if (gan === 'fire' || zhi === 'fire') return ['influence', 'lead', 'skill', 'pivot']
  return ['advise', 'stable', 'expert', 'skill']
}

function pickRole(d: DaYunEntry, prev: CareerRoleId | null): CareerRoleId {
  const ranked = rankedRoles(d)
  return ranked.find((id) => id !== prev) ?? ranked[0]
}

function daYunCareer(d: DaYunEntry, result: SajuResult, role: CareerRoleId, previous?: DaYunEntry | null) {
  const pair = `${withGwaWa(d.ganElement.kr)} ${d.zhiElement.kr}`
  const meta = CAREER_ROLES[role]
  let extra = ''
  if (d.ganElement.key === result.weakest.key || d.zhiElement.key === result.weakest.key) {
    extra = ` 평소 약했던 ${result.weakest.kr}의 결이 배경에 들어와 익숙하지 않은 역할 연습이 필요할 수 있습니다.`
  }
  let shift = ''
  if (previous) {
    shift = `앞 구간과 달리 이번에는 ${meta.label} 쪽으로 무게가 옮겨 갑니다.`
  }
  return {
    role,
    label: meta.label,
    headline: meta.headline,
    detail: `${meta.detail}${extra}`,
    shift,
    pair,
  }
}

export function buildCareerDeepPages(
  result: SajuResult,
  name: string,
  hourUnknown: boolean,
  gender: 'male' | 'female',
): ThemeDeepPage[] {
  const day = result.pillars.find((p) => p.key === 'day')
  const month = result.pillars.find((p) => p.key === 'month')
  const hour = result.pillars.find((p) => p.key === 'hour')
  const combo = day ? pillarCombo(day) : result.dayMasterStemKr
  const stemKr = result.dayMasterStemKr
  const work = STEM_WORK[stemKr] ?? STEM_WORK.갑
  const officer = pillarsBy(result, isOfficer)
  const output = pillarsBy(result, isOutput)
  const resource = pillarsBy(result, isResource)
  const peer = pillarsBy(result, isPeer)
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
  const strongEl = ELEMENT_WORK[result.dominant.key]
  const softEl = ELEMENT_WORK[result.weakest.key]
  const path = performancePath(result, officer, output, resource, peer)
  const env = month ? ANIMAL_ORG[month.animal] : null
  const hourKind = hour ? diShiKind(hour.diShi) : 'shift'
  const dayKind = day ? diShiKind(day.diShi) : 'shift'
  const hidden = hiddenCareer(result.pillars.flatMap((p) => p.hideGan))
  const hasKong = result.pillars.some((p) => p.xunKong)
  const naYin = day?.naYin ? toHangulChars(day.naYin) : ''
  const sameCore = result.dayMaster.key === result.dominant.key
  const nowRole = daYun ? pickRole(daYun, null) : null
  const nowPortrait = daYun && nowRole ? daYunCareer(daYun, result, nowRole) : null
  const daYunName = daYun ? `${daYun.stemKr}${daYun.branchKr}` : ''
  const genderLabel = gender === 'female' ? '여성' : '남성'
  const genderNote = `입력하신 성별(${genderLabel})을 반영해 계산된 현재 대운을 기준으로 읽습니다.`

  const orgFit =
    result.dominant.key === 'earth' || result.dominant.key === 'metal'
      ? '안정적인 조직에서 책임 범위를 키우는 커리어'
      : result.dominant.key === 'wood' || result.dominant.key === 'fire'
        ? '변화가 있는 조직에서 역할을 넓히는 커리어'
        : '정보와 현장이 오가는 자리에서 연결하는 커리어'

  return [
    {
      page: 1,
      title: '커리어 전체 구조',
      summary: `${name}님은 ${work.strength} 강점이 살아납니다. 성과는 ${path.label}입니다. 장기적으로는 ${orgFit}가 유리합니다.`,
      visual: {
        kind: 'facts',
        items: [
          { label: '나를 나타내는 조합', value: combo },
          { label: '일할 때의 결', value: work.strength },
          { label: '성과가 되는 방식', value: path.label.replace('편', '').trim() },
          { label: '잘 맞는 판', value: orgFit },
        ],
      },
      highlights: [
        `일하는 방식: ${work.solo}`,
        `성과가 인정으로 연결되는 방식: ${path.detail}`,
        `장기 커리어: ${orgFit} 쪽이 오래 갑니다.`,
      ],
      body: [
        `당신을 나타내는 중심 기운을 일간이라고 합니다. 당신의 일간은 ${quotedWith(stemKr, eunNeun)} ${work.image}${euroRo(work.image)} 읽힙니다. '${combo}' 조합은 직장에서 처음 드러나는 일의 얼굴입니다.`,
        `${work.solo} ${strongEl.env} 반대로 ${softEl.drain}`,
        `${path.detail} ${sameCore ? '나를 나타내는 기운과 가장 두드러진 힘이 같아서 남의 평가 기준보다 스스로 정한 일의 방식으로 커리어를 밀기 쉽습니다.' : `나를 나타내는 ${result.dayMaster.kr}${gwaWa(result.dayMaster.kr)} 두드러진 ${result.dominant.kr}의 결이 달라 조직문화와 상사와의 관계가 성과의 크기를 가를 수 있습니다.`}`,
        hourUnknown
          ? '출생시간이 입력되지 않아 시주와 관련된 실행 해석은 추정값입니다. 실제 마감 습관과 함께 읽어 주세요.'
          : '입력하신 출생 시간과 지역 시차를 반영해 계산했습니다.',
      ],
    },
    {
      page: 2,
      title: '내가 일할 때 드러나는 성향',
      summary: `${work.lead} ${work.pace} 책임을 맡으면 ${work.duty}`,
      visual: {
        kind: 'facts',
        items: [
          { label: '기본 태도', value: stemKr },
          { label: '일의 결', value: work.strength },
        ],
      },
      body: [
        `'${combo}'의 앞자리 ${quotedWith(stemKr, eunNeun)} 업무 태도의 기본입니다. ${work.image}이므로 새 직무를 받아도 그 태도가 먼저 나옵니다.`,
        `${work.solo} ${work.collab}`,
        `${work.lead} ${work.pace}`,
        `${work.duty} 평가 면담에서는 맡은 일의 경계와 우선순위를 먼저 말하는 편이 도움이 됩니다.`,
      ],
    },
    {
      page: 3,
      title: '직업적 성과를 만드는 힘',
      summary: `당신은 ${path.label}입니다. ${path.detail}`,
      highlights: [
        ...(officer.length
          ? ['조직의 평가 기준과 직함이 성과를 바깥으로 증명해 줄 수 있습니다.']
          : []),
        ...(output.length
          ? ['만든 결과물을 제출하고 공유할 때 실력이 점수로 바뀌기 쉽습니다.']
          : []),
        ...(resource.length
          ? ['배운 내용을 정리해 전달할 때 기여가 보입니다.']
          : []),
        ...(peer.length
          ? ['동료와 업무 분담이 분명할 때 속도가 성과가 됩니다.']
          : []),
        ...(!officer.length && !output.length && !resource.length && !peer.length
          ? ['한 가지 직무를 오래 이어 신뢰를 쌓을 때 위치가 만들어집니다.']
          : []),
      ].slice(0, 3),
      body: [
        '관성은 평가와 책임 그리고 직업적 위치로 읽습니다. 식상은 아이디어와 결과물을 밖으로 내보내는 힘으로 읽습니다. 이름이 아니라 실제 업무에서 실력이 어떻게 점수가 되는지가 중요합니다.',
        officer.length
          ? `평가와 책임을 가리키는 기운이 ${joinKr(officer.map((p) => (p.key === 'month' ? '월주' : p.key === 'hour' ? '시주' : p.key === 'year' ? '연주' : '일주')))}에 있습니다. 상사와의 관계와 조직의 목표가 분명할 때 같은 일도 인정으로 남기 쉽습니다.`
          : '평가와 직함을 가리키는 기운이 약해 보여도 성과가 없다는 뜻은 아닙니다. 직함보다 결과물로 위치를 만드는 우회로가 있습니다.',
        output.length
          ? `결과물을 내보내는 기운이 있어 회의에서만 말하지 말고 문서와 산출물을 주기적으로 남기는 편이 유리합니다. 실제 업무에서는 초안을 빨리 공유한 뒤 고치는 방식이 점수로 이어질 가능성이 높습니다.`
          : `결과물을 밖으로 밀어내는 기운이 약하면 완성될 때까지 기다리다 평가 시점을 놓칠 수 있습니다. 마감일을 먼저 적고 중간 공유를 넣는 장치가 필요합니다.`,
        `${path.detail} ${work.strength} 태도와 겹치면 그 통로가 더 선명해집니다.`,
      ],
    },
    {
      page: 4,
      title: '오행으로 보는 업무 환경',
      summary: `${strongEl.env} ${softEl.drain} 일의 중심은 ${strongEl.focus}`,
      visual: {
        kind: 'bars',
        items: elementKeys.map((key) => ({
          label: `${ELEMENTS[key].kr} · ${ELEMENT_WORK[key].focus}`,
          value: counts[key],
          color: ELEMENTS[key].color,
          tone: elementTone(counts[key], max, min),
        })),
      },
      body: [
        '오행은 나무, 불, 흙, 쇠, 물의 다섯 기운입니다. 직장에서는 어떤 조직문화에서 에너지가 살고 어디서 소모되는지로 읽습니다.',
        `${withEunNeun(result.dominant.kr)} 가장 두드러집니다. ${strongEl.env} ${strongEl.focus}`,
        `${withEunNeun(result.weakest.kr)} 상대적으로 적습니다. ${softEl.drain} 부족한 기운을 억지로 흉내 내기보다 그 구멍을 제도와 일정으로 메우는 편이 낫습니다.`,
        result.dominant.key === 'earth' || result.dominant.key === 'metal'
          ? '변화가 많은 조직보다 기준이 유지되는 안정적인 조직에서 성과가 직업적 위치로 쌓이기 쉽습니다. 사람보다 관리와 실행의 균형이 중요합니다.'
          : result.dominant.key === 'wood' || result.dominant.key === 'fire'
            ? '안정만 강조하는 자리보다 기획과 실행이 살아있는 조직에서 평가가 빨라질 수 있습니다. 정보와 사람 그리고 실행이 한 사이클에 있어야 합니다.'
            : '창구가 막힌 자리보다 정보와 현장이 오가는 조직에서 커리어가 넓어집니다. 한 직무에만 묶이지 않는 연결이 중요합니다.',
      ],
    },
    {
      page: 5,
      title: '협업과 조직에서의 강점',
      summary: he.length
        ? '서로 끌어당기는 기운이 있어 혼자 일을 닫아 두기보다 업무 분담이 있는 팀에서 강점이 살아납니다.'
        : '뚜렷한 결합 관계가 약해 사람이 많은 판보다 역할이 분명한 소수 협업이 더 편할 수 있습니다.',
      highlights: he.length
        ? ['팀 프로젝트에서 조율과 연결이 성과로 남기 쉽습니다.', '도움을 받을 때는 범위를 먼저 말하는 편이 좋습니다.']
        : ['스스로 통제 가능한 업무 범위가 마음이 편할 수 있습니다.', '협업이 필요하면 인원을 작게 시작하는 편이 좋습니다.'],
      body: [
        he.length
          ? `합은 서로 다른 기운이 맞닿아 이어지는 관계입니다. 실제 사주에 이 관계가 있어 상사와의 호흡이나 거래처와의 조율이 커리어의 문이 되기 쉽습니다. 네트워크는 친목보다 일을 나누는 구조로 쓸 때 영향력이 됩니다.`
          : `뚜렷한 합이 없다고 협업을 못 한다는 뜻은 아닙니다. 다만 여러 이해관계를 한 테이블에 올리는 일보다 역할과 기한이 적힌 소수 협업이 평가가 선명합니다.`,
        he.length
          ? '팀에서 맡기 쉬운 역할은 판을 이어 주는 조율입니다. 도움을 받을 때는 부탁만 하지 말고 내가 닫을 부분과 상대가 닫을 부분을 같이 적으세요. 조건이 없는 호의는 나중에 업무 분담이 흐려집니다.'
          : '팀에서 맡기 쉬운 역할은 한 구간을 끝까지 책임지는 실무입니다. 네트워크를 넓히기보다 이미 있는 동료와의 약속을 지키는 쪽이 커리어에 도움이 됩니다.',
      ],
    },
    {
      page: 6,
      title: '조직 갈등과 변화의 신호',
      summary: chong.length
        ? '서로 부딪히는 기운이 있어 지시가 자주 바뀌거나 평가 기준이 흔들릴 때 스트레스가 커질 수 있습니다.'
        : '강한 충돌 관계가 뚜렷하지 않아 갈등보다 누적된 소모와 역할 모호함이 이직을 고민하게 할 수 있습니다.',
      highlights: chong.length
        ? ['갑작스러운 업무 변경', '상사와의 온도 차', '마감과 우선순위가 동시에 흔들리는 달']
        : ['역할이 끝없이 늘어나는 달', '피드백 없이 책임만 커지는 달'],
      body: [
        chong.length
          ? '충과 형과 해는 서로 다른 기운이 강하게 어긋나는 관계입니다. 실제로 이 관계가 있어 직장에서는 지시가 뒤집히거나 팀 프로젝트가 중간에 재정의되는 장면으로 나타나기 쉽습니다. 사람과의 전쟁이라기보다 일정과 권한이 어긋나는 신호로 읽습니다.'
          : '강한 충돌 관계가 보이지 않습니다. 억지로 갈등운을 만들 필요는 없습니다. 대신 맡은 일이 늘어나는데 평가가 안 따라오면 그 누적이 이직을 고민하게 하는 패턴이 될 수 있습니다.',
        chong.length
          ? '변화가 필요한 시점의 신호는 같은 업무를 해도 인정 경로가 막히거나 조직문화가 내 속도와 반복해서 어긋날 때입니다. 감정으로 사표를 쓰기보다 책임 범위와 성과 지표를 다시 적고 면담 자료를 만드는 편이 안전합니다.'
          : '이직을 떠올리는 패턴은 대개 큰 사건보다 작은 약속이 반복해서 깨질 때입니다. 직무 변경은 갈등 회피가 아니라 역할이 선명해지는 쪽으로 고르는 것이 좋습니다.',
      ],
    },
    {
      page: 7,
      title: '사회적 역할과 커리어 이미지',
      summary: env
        ? `${env.fit}에서 ${env.image}로 보이기 쉽습니다. 사람들에게는 ${work.strength} 강점이 먼저 드러납니다.`
        : `월주를 중심으로 보면 ${work.strength} 이미지가 사회생활에서 먼저 읽힙니다.`,
      visual: month
        ? {
            kind: 'facts',
            items: [
              { label: '세상과 맞닿는 기운', value: pillarCombo(month) },
              { label: '보이기 쉬운 역할', value: env?.image ?? '환경에 따라 갈림' },
            ],
          }
        : undefined,
      body: [
        '월주는 사회생활에서 맡기 쉬운 역할과 조직이 나를 읽는 첫 인상으로 봅니다. 직함 이름보다 사람들이 어떤 강점을 먼저 느끼는지가 중요합니다.',
        month && env
          ? `'${pillarCombo(month)}'에는 ${month.animal}의 리듬이 섞여 있습니다. ${env.fit}에서는 ${env.image}로 보이기 쉽고 그 이미지가 승진이나 역할 변경의 추천으로 이어질 수 있습니다.`
          : '월주 데이터를 읽지 못해 이미지는 일간의 태도와 함께 참고합니다.',
        officer.some((p) => p.key === 'month')
          ? '월주에 평가와 책임을 가리키는 기운이 있어 조직에서 믿을 수 있는 담당자로 먼저 읽힐 가능성이 있습니다. 위치를 만들기 쉬우니 그 신뢰에 맞는 보고 습관이 필요합니다.'
          : '바깥에서 보이는 역할과 속마음이 다를 수 있습니다. 먼저 드러나는 강점을 직무 설명에 올려 두면 면접과 평가에서 오해가 줄어듭니다.',
      ].filter(Boolean),
    },
    {
      page: 8,
      title: '실무와 실행 방식',
      summary: hourUnknown
        ? '출생시간이 없어 시주 해석은 추정값입니다. 실제 마감이 밀리는 주가 실행 리듬의 힌트입니다.'
        : hourKind === 'expand'
          ? '시작과 확장은 빠른 편이라 짧은 주기로 결과물을 확인하는 실행이 평가에 잘 맞을 수 있습니다.'
          : hourKind === 'hold'
            ? '꾸준히 쌓는 실행이 잘 맞습니다. 새 일을 많이 열기보다 하나를 닫는 속도가 성과를 가릅니다.'
            : '시작과 마감의 속도가 어긋나기 쉬워 마감일을 먼저 적는 실행이 필요합니다.',
      visual: hour
        ? {
            kind: 'facts',
            items: [
              { label: '실행의 기운', value: hourUnknown ? '추정값' : pillarCombo(hour) },
              {
                label: '실행의 결',
                value: hourUnknown
                  ? '생활 습관으로 보완'
                  : hourKind === 'expand'
                    ? '속도를 내는 편'
                    : hourKind === 'hold'
                      ? '쌓아 가는 편'
                      : '전환이 잦은 편',
              },
            ],
          }
        : undefined,
      body: [
        '시주는 계획을 실제 업무 장면으로 옮기는 손입니다. 집중 방식과 마감 그리고 장기 프로젝트를 다루는 리듬이 여기에 있습니다.',
        hourUnknown
          ? '출생시간이 입력되지 않아 시주 관련 해석은 추정값입니다. 매주 같은 요일에 진행 중인 일의 상태를 적는 습관으로 보완해 주세요.'
          : hourKind === 'expand'
            ? `'${hour ? pillarCombo(hour) : ''}' 리듬은 시작이 빠릅니다. 장기 프로젝트는 주 단위 산출물을 정해 두지 않으면 끝이 밀립니다. 짧은 마감이 있는 업무에서 집중이 오래갑니다.`
            : hourKind === 'hold'
              ? `'${hour ? pillarCombo(hour) : ''}' 리듬은 쌓아 가는 편입니다. 새 요청을 많이 받기보다 하나를 닫는 속도가 평가를 가릅니다. 장기 프로젝트는 단계를 나눠 중간 검수를 넣는 편이 맞습니다.`
              : `'${hour ? pillarCombo(hour) : ''}' 리듬은 전환이 잦습니다. 시작과 마감이 어긋나기 쉬우니 마감일을 먼저 적고 그다음에 착수하는 편이 좋습니다.`,
        output.some((p) => p.key === 'hour')
          ? '결과물을 내보내는 기운이 시주에 있어 제출하지 않은 완성도는 점수가 되지 않습니다. 공유 시점을 일정에 박아 두세요.'
          : '실행이 약하다고 단정하지는 않습니다. 버는 방식과 평가 사이에 마감이라는 다리가 있을 뿐입니다.',
      ],
    },
    {
      page: 9,
      title: '숨겨진 커리어 자원',
      summary: hidden.length
        ? `겉으로 바로 안 보여도 이미 가진 직업적 능력이 있습니다. ${joinKr(hidden)}처럼 아직 평가 항목에 올리지 않은 힘이 있을 수 있습니다.`
        : '숨은 자원보다 이미 보이는 직무를 깊게 쓰는 편이 먼저일 수 있습니다.',
      highlights: hidden.length
        ? hidden.map((item) => `${withEunNeun(item)} 당장의 직함과 별개로 프로젝트나 부업 같은 옆길로 쓰일 수 있습니다.`)
        : ['지금은 보이는 직무의 완성도를 올리는 것이 우선일 수 있습니다.'],
      body: [
        '지장간은 지지 안에 숨어 겉으로 바로 안 보이는 천간입니다. 이름은 몰라도 당신이 스스로 사소하게 여기는 능력으로 읽으면 됩니다.',
        hidden.length
          ? `${joinKr(hidden)}처럼 이미 가지고 있는 힘이 있습니다. 실제 업무에서는 본업 평가표에 없는 이 힘을 작은 프로젝트에 한 칸 올려 보세요. 사람을 키운 경험은 온보딩과 멘토링으로 쓸 수 있고 정보를 모은 힘은 보고 체계를 만드는 일로 쓸 수 있습니다.`
          : '숨은 자원이 뚜렷하지 않으면 억지로 새 직함을 만들기보다 이미 하는 일의 품질을 자산으로 삼는 편이 낫습니다.',
        '반드시 숨은 재능이 대박이 된다는 뜻은 아닙니다. 다만 익숙한 태도만 쓰고 숨어 있는 힘을 안 쓰면 커리어의 길이 좁아 보일 수 있습니다.',
      ],
    },
    {
      page: 10,
      title: '커리어의 속도와 성장 리듬',
      summary:
        dayKind === 'expand' || hourKind === 'expand'
          ? '역할을 넓히는 구간과 지키는 구간이 함께 있습니다. 지금은 직무를 키우되 책임 범위는 문서로 남기는 편이 좋습니다.'
          : '속도를 내기보다 경험을 쌓아 강해지는 리듬이 더 또렷합니다. 무리한 승진보다 맡은 일의 깊이가 위치를 만듭니다.',
      body: [
        '12운성은 같은 일간이 시기마다 얼마나 힘을 받기 쉬운지를 보는 리듬입니다. 빠르고 느림보다 역할을 키울 때와 지킬 때로 나누면 충분합니다.',
        dayKind === 'expand'
          ? '나를 나타내는 기운에서는 역할을 넓히는 힘이 살아 있어 새 업무를 받아 성장하는 방식이 잘 맞을 수 있습니다. 다만 범위를 정하지 않으면 일이 늘어나기만 하고 평가가 흐려질 수 있습니다.'
          : '나를 나타내는 기운에서는 지키는 결이 더 또렷합니다. 초조하게 직함을 바꾸기보다 같은 직무에서 전문성을 쌓는 편이 맞을 수 있습니다.',
        hourUnknown
          ? '실행 리듬의 페이스는 시주가 추정값이라 참고용입니다. 생활에서 마감이 밀리는 주가 곧 힌트입니다.'
          : hourKind === 'hold'
            ? '일을 실제로 처리하는 리듬에서는 쌓는 페이스가 강해 꾸준함이 위치를 만듭니다. 안정적으로 유지하는 힘이 약점이 아니라 전략입니다.'
            : '일을 실제로 처리하는 리듬에서는 움직임이 빨라 짧은 주기로 성과를 확인하는 편이 맞습니다. 역할이 커지는 시기에는 위임을 함께 연습하세요.',
      ],
    },
    {
      page: 11,
      title: '현재 대운에서의 커리어',
      summary: daYun && nowPortrait
        ? `평소 당신은 ${work.strength} 움직이는 성향입니다. 지금 십 년의 역할은 ${nowPortrait.label}입니다. ${nowPortrait.headline}`
        : '현재 십 년 흐름을 특정하지 못해 기본 업무 성향을 기준으로 읽어 주세요.',
      visual: daYun
        ? {
            kind: 'facts',
            items: [
              { label: '지금 십 년', value: daYunName },
              { label: '해당 나이', value: `${daYun.startAge}세부터 ${daYun.endAge}세` },
              { label: '해당 연도', value: `${daYun.startYear}년부터 ${daYun.endYear}년` },
              { label: '이번 구간의 역할', value: nowPortrait?.label ?? '기본 구조 유지' },
            ],
          }
        : undefined,
      body: [
        `대운은 대략 십 년 단위로 바뀌는 삶의 배경입니다. ${genderNote} 성격이 바뀐다기보다 같은 당신이 어떤 공기 위에서 일하는지가 바뀝니다.`,
        daYun && nowPortrait
          ? `지금 구간은 '${daYunName}'입니다. ${work.strength} 태도 위에 ${nowPortrait.pair}의 기운이 배경을 이룹니다. ${nowPortrait.headline} ${nowPortrait.detail}`
          : '현재 십 년을 특정하지 못했습니다.',
        nowRole === 'stable'
          ? '지금은 현재 직무를 유지하며 신뢰를 굳히는 쪽이 중요합니다. 이직은 감정의 출구가 아니라 책임 범위가 더 선명해질 때만 검토하세요.'
          : nowRole === 'pivot'
            ? '지금은 새로운 역할을 준비하는 시기입니다. 전부를 옮기기 전에 작은 프로젝트로 전환 가능성을 확인하는 것이 실제 할 일입니다.'
            : nowRole === 'lead' || nowRole === 'influence'
              ? '지금은 직업적 책임과 영향력이 커질 수 있는 구간입니다. 실무를 더 많이 쥐기보다 의사결정에 가까운 보고와 업무 분담을 연습하세요.'
              : '지금은 실력을 키우거나 전문성을 쌓는 쪽이 앞에 있습니다. 직함보다 보여줄 결과물의 종류를 늘리는 것이 실제 할 일입니다.',
        seun
          ? `${seun.year}년은 그 십 년 위에 얹히는 한 해입니다. 올해는 유지할지 준비할지 한 문장으로 정한 뒤 월 단위를 보세요.`
          : '올해 흐름은 십 년 단위로만 참고합니다.',
      ],
    },
    {
      page: 12,
      title: '앞으로의 커리어 흐름',
      summary: (() => {
        if (!upcoming[0] || !nowRole) {
          return '이후 큰 구간이 많이 남아 있지 않다면 지금 맡은 일의 깊이를 키우는 쪽이 더 중요할 수 있습니다.'
        }
        const nextRole = pickRole(upcoming[0], nowRole)
        const next = daYunCareer(upcoming[0], result, nextRole, daYun)
        return `다음 큰 구간은 ${upcoming[0].startAge}세부터이며 역할은 ${next.label}입니다. ${next.headline}`
      })(),
      body: [
        upcoming.length
          ? '앞으로의 십 년은 나이와 연도로 나뉩니다. 같은 문장을 반복하지 않고 각 구간에 서로 다른 커리어 역할을 둡니다.'
          : '이후 목록이 짧다면 새로운 전환보다 지금 구간에서 전문성을 닫는 전략이 우선입니다.',
        ...upcoming.map((d, index) => {
          const prevDaYun = index === 0 ? daYun : upcoming[index - 1]
          let prevRole: CareerRoleId | null = nowRole
          for (let i = 0; i < index; i += 1) {
            prevRole = pickRole(upcoming[i], prevRole)
          }
          const role = pickRole(d, prevRole)
          const portrait = daYunCareer(d, result, role, prevDaYun)
          const shift = portrait.shift ? ` ${portrait.shift}` : ''
          return `${d.startAge}세부터 ${d.endAge}세(${d.startYear}~${d.endYear})는 ${portrait.pair}의 기운이 함께하며 역할은 ${portrait.label}입니다.${shift} ${portrait.headline} ${portrait.detail}`
        }),
      ],
    },
    {
      page: 13,
      title: '연도·월별 커리어 타이밍',
      summary: seun
        ? `${seun.year}년은 큰 결정을 한 해의 결로 읽고 달은 움직이기 좋은 때와 자료를 다듬는 때로만 나누면 충분합니다.`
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
          items.push(`${joinKr(active)}은 프로젝트 착수나 면접 그리고 새 업무 시작을 검토하기 쉬운 달입니다.`)
        }
        if (careful.length && careful.length <= 4) {
          items.push(`${joinKr(careful)}은 이직 확정이나 승진 요청처럼 되돌리기 어려운 결정은 자료를 더 다듬는 편이 좋습니다.`)
        }
        if (!items.length) {
          items.push('달마다 이름이 달라도 결이 크게 갈리지 않으면 한 해의 큰 역할만 지키면 됩니다.')
        }
        return items
      })(),
      body: [
        seun
          ? `${seun.year}년의 흐름은 십 년의 큰 배경 위에 한 해의 결을 얹습니다. 이직과 역할 변경은 그 한 해의 문장과 맞는지부터 보세요.`
          : '올해를 특정하지 못해 월 단위는 참고만 합니다.',
        `두드러진 ${result.dominant.kr}${gwaWa(result.dominant.kr)} 비슷한 달은 프로젝트와 면접처럼 밖으로 움직이는 일에 잘 맞을 수 있습니다. 약한 ${result.weakest.kr}${gwaWa(result.weakest.kr)} 비슷한 달은 중요한 결정을 미루고 평가 자료를 정리하는 쪽이 안전합니다.`,
        '12달을 모두 같은 무게로 보지 마세요. 의미가 선명한 달만 캘린더에 표시하면 충분합니다.',
      ],
    },
    {
      page: 14,
      title: '놓치기 쉬운 커리어 포인트',
      summary: hasKong
        ? '기대하는 인정과 실제로 남은 평가를 나누지 않으면 같은 노력이 가쁘게만 느껴질 수 있습니다.'
        : chong.length
          ? '지시가 바뀔 때 우선순위를 다시 적지 않는 것이 가장 놓치기 쉬운 맹점입니다.'
          : '맡은 일과 보여 주는 일을 한 줄로 섞으면 평가가 흐려질 수 있습니다.',
      highlights: hasKong
        ? ['약속된 성과만 다음 목표에 넣기', '기대 승진과 확정된 역할을 구분하기']
        : chong.length
          ? ['바뀐 지시를 다시 적기', '감정으로 사표를 쓰지 않기']
          : ['맡은 일과 보여 주는 일을 나누기', '중간 공유 시점을 일정에 넣기'],
      body: [
        hasKong
          ? '공망은 어떤 자리가 비어 보이기 쉬운 흐름입니다. 커리어에서는 기대했던 인정이나 승진이 실제보다 늦게 오는 장면으로 나타날 수 있습니다. 아직 확정되지 않은 직함을 계획에 넣지 마세요.'
          : '뚜렷하게 비는 자리는 잘 보이지 않습니다. 빈칸보다 반복되는 일정 충돌과 역할 모호함을 먼저 관리하는 편이 낫습니다.',
        naYin
          ? `납음은 일간의 조합이 만들어 내는 질감입니다. '${naYin}'의 결이 있어 일의 분위기와 실제 성과가 다르게 읽힐 수 있습니다. 면접과 평가에서는 추상적인 포부보다 마감한 사례를 먼저 말하세요.`
          : '일의 분위기와 숫자로 남은 성과가 다를 수 있으니 면담에서는 사례를 먼저 꺼내세요.',
        he.length
          ? '함께 일하는 경우에는 업무 분담을 말로만 두지 말고 적어 두는 것이 포인트입니다. 호의와 책임을 한 대화에 섞지 마세요.'
          : '스스로 일을 닫는 구조에서는 장기 목표와 이번 주 마감을 한눈에 섞지 않는 것이 포인트입니다.',
      ],
    },
    {
      page: 15,
      title: '나에게 맞는 커리어 전략',
      summary: `당신은 ${work.strength} 가장 강합니다. 조심할 패턴은 ${work.caution}입니다. 지금은 ${nowPortrait?.label ?? '기본 직무의 신뢰'}에 집중하고 장기적으로는 ${orgFit}를 키우는 편이 좋습니다.`,
      visual: {
        kind: 'facts',
        items: [
          { label: '강점', value: work.strength },
          { label: '지금 십 년', value: nowPortrait?.label || '기본 구조 유지' },
          { label: '성과의 결', value: path.label.replace('입니다', '').replace('편', '').trim() },
        ],
      },
      body: [
        `나는 ${work.strength} 가장 강합니다. ${path.detail}`,
        `커리어에서 가장 조심해야 할 패턴은 ${work.caution}입니다. ${chong.length ? '지시가 흔들릴 때 감정으로 자리를 바꾸지 말고 책임 범위부터 다시 적으세요.' : '일이 늘어날 때 거절 없이 받다 평가가 흐려지지 않게 경계를 정하세요.'}`,
        nowPortrait
          ? `현재 가장 집중해야 할 것은 ${nowPortrait.label}입니다. ${nowPortrait.headline} ${nowPortrait.detail}`
          : '현재 가장 집중해야 할 것은 이미 맡은 일의 완성도를 보여 주는 것입니다.',
        `장기적으로는 ${orgFit}를 만들어 가는 것이 좋습니다. 당신은 ${path.label}입니다. ${work.solo} 성과는 직함보다 마감한 일로 남고 위치는 한 번의 이동보다 반복된 신뢰로 쌓입니다. 지금 구간에서 보여줄 결과물 한 가지를 정하면 앞의 십 년이 같은 방향으로 이어집니다.`,
      ],
      actions: [
        `${path.kind === 'peer' || he.length ? '업무 분담과 마감 책임을 먼저 적기' : '보여줄 결과물 한 가지를 주기적으로 남기기'}`,
        work.caution.includes('거절') ? '새 요청을 받기 전에 현재 책임 범위를 말하기' : '혼자 전부를 쥐지 말고 우선순위를 자르기',
        nowRole === 'pivot' ? '작은 프로젝트로 전환 가능성을 시험하기' : nowRole === 'stable' ? '현재 직무의 신뢰를 문서로 남기기' : '이번 분기 평가에 올릴 성과 한 줄을 정하기',
        hourUnknown ? '매주 같은 날에 진행 상태를 적어 실행 리듬을 만들기' : '마감일을 먼저 적고 그다음에 착수하기',
        seun ? `${seun.year}년에는 유지할지 준비할지를 한 문장으로 정해 두기` : '올해 역할 설명을 한 문장으로 정리하기',
      ],
    },
  ]
}
