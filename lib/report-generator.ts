import { ELEMENTS, type ElementKey, type SajuResult } from './saju'
import {
  buildWorkplaceSection,
  deepLife,
  extraBasicEpisodes,
  extraCareerEpisodes,
  extraHealthEpisodes,
  extraLuckEpisodes,
  extraWealthEpisodes,
  godPlain,
  palaceScene,
} from './report-life-depth'
import type { SajuFormValues } from '@/components/saju-form'
import type { AdditionalAnswers } from '@/components/additional-questions'
import {
  displayGanZhi,
  displayShiShen,
  withEulReul,
  withEunNeun,
  withEuroRo,
  withGwaWa,
  withIGa,
} from './text-utils'
import { ELEMENT_PARTNER, STEM_LOVE, spouseElementKey } from './theme-love-pages'

export type ReportEpisode = {
  label: string
  text: string
  evidence?: string
}

export type ReportSection = {
  step: number
  title: string
  subtitle: string
  toc: string[]
  keywords: string[]
  score: number
  intro: string
  highlight: string
  episodes: ReportEpisode[]
  insights: string[]
  innerVsOuter: { inner: string; outer: string; gap: string }
  microScenario: string
  closing: string
  layer?: 1 | 2 | 3
  isPriorityArea?: boolean
}

export type IntegratedSolution = {
  title: string
  items: { category: string; action: string; reason: string }[]
  closing: string
}

const STEM_TRAITS: Record<string, { nature: string; strength: string; weakness: string; love: string; money: string }> = {
  '甲': { nature: '방향을 정하면 곧게 밀고 나가려는 태도', strength: '앞에서 이끌고 혼자 책임지려는 힘', weakness: '한번 정한 길을 바꾸기 어려움', love: '이끌어 주거나 든든하게 지켜 주는 상대에게 마음이 가기 쉽습니다', money: '큰 그림으로 수입을 그리지만 작은 지출과 정리를 놓치기 쉽습니다' },
  '乙': { nature: '상황에 맞춰 길을 찾아가는 유연한 태도', strength: '사람과 조건을 조율하는 힘', weakness: '혼자 결론을 내기보다 기대려는 마음', love: '의지할 수 있고 흔들리지 않는 상대에게 마음이 가기 쉽습니다', money: '사람을 통해 일이 열리고 그 일이 수입으로 이어지기 쉽습니다' },
  '丙': { nature: '밝게 드러내고 분위기를 끌어올리는 태도', strength: '열정과 표현으로 자리를 밝히는 힘', weakness: '체면과 보여 주기가 지출을 키움', love: '자신이 빛날 수 있는 관계를 바라기 쉽습니다', money: '보이는 자리와 관계에 돈을 쓰기 쉽고 남는 칸을 나중에 보게 됩니다' },
  '丁': { nature: '은은하게 집중하며 깊이를 쌓는 태도', strength: '감각과 한 가지에 몰입하는 힘', weakness: '예민함이 길어지면 쉽게 지침', love: '마음을 천천히 나눠 주는 상대에게 마음이 가기 쉽습니다', money: '재능과 감각이 쓰임이 될 때 수입이 따라오기 쉽습니다' },
  '戊': { nature: '쉽게 흔들리지 않고 자리를 지키는 태도', strength: '신뢰와 끝까지 책임을 지는 힘', weakness: '변화가 필요할 때 움직임이 느림', love: '안정감을 주는 상대에게 마음이 가기 쉽습니다', money: '한 번에 크게 움직이기보다 자산과 신뢰를 쌓아 지키는 편이 맞습니다' },
  '己': { nature: '사람을 품고 계획을 촘촘히 세우는 태도', strength: '내실과 준비로 바탕을 만드는 힘', weakness: '걱정이 결정을 늦춤', love: '자신을 알아주고 인정해 주는 상대에게 마음이 가기 쉽습니다', money: '조금씩 모아 안정을 만드는 방식이 잘 맞습니다' },
  '庚': { nature: '불필요한 것을 잘라 내고 결론을 내는 태도', strength: '결단과 의리로 일을 밀어붙이는 힘', weakness: '말이 날카로워 상대가 상처받기 쉬움', love: '분명하고 자신 있는 상대에게 마음이 가기 쉽습니다', money: '기회가 오면 크게 움직이려 하므로 조건을 한 번 더 확인하는 편이 맞습니다' },
  '辛': { nature: '섬세하게 고르고 완성도를 따지는 태도', strength: '분별과 미감으로 품질을 올리는 힘', weakness: '비판이 먼저 나가 차가워 보이기 쉬움', love: '세련되고 생각이 깊은 상대에게 마음이 가기 쉽습니다', money: '전문성과 기술이 쓰일 때 수입이 안정되기 쉽습니다' },
  '壬': { nature: '넓게 흐르며 길을 바꾸는 태도', strength: '흐름을 읽고 판을 연결하는 힘', weakness: '정착이 늦고 관심이 흩어지기 쉬움', love: '자유를 존중해 주는 상대에게 마음이 가기 쉽습니다', money: '연결과 유통처럼 움직이는 일에서 수입이 붙기 쉽습니다' },
  '癸': { nature: '조용히 스며들어 본질을 살피는 태도', strength: '직관과 유연함으로 길을 찾는 힘', weakness: '혼자만의 시간에 마음이 가라앉기 쉬움', love: '말보다 마음을 알아주는 상대에게 마음이 가기 쉽습니다', money: '정보와 아이디어가 쓰임이 될 때 수입이 따라오기 쉽습니다' },
}

const BRANCH_ANIMAL: Record<string, string> = {
  '子': '쥐', '丑': '소', '寅': '호랑이', '卯': '토끼', '辰': '용', '巳': '뱀',
  '午': '말', '未': '양', '申': '원숭이', '酉': '닭', '戌': '개', '亥': '돼지',
}

const BRANCH_TRAIT: Record<string, string> = {
  '子': '기민함과 적응력이 뛰어나고 밤의 에너지를 품어요',
  '丑': '인내와 근면으로 묵묵히 추진하는 힘이 있어요',
  '寅': '용기와 모험심, 개척정신이 강해요',
  '卯': '부드러움과 예술성, 인간관계를 다루는 솜씨가 있어요',
  '辰': '포부가 크고 변화를 주도하는 큰 그림을 그려요',
  '巳': '지혜와 관찰력으로 은밀하게 추진하는 힘이 있어요',
  '午': '열정과 자유를 향한 활동성이 넘쳐요',
  '未': '온화함과 협력, 끈기로 주변을 감싸요',
  '申': '재치와 융통성 모험심으로 상황을 열어요',
  '酉': '꼼꼼함과 완벽주의 실천력으로 일을 완성해요',
  '戌': '의리와 충성 책임감으로 관계를 지켜요',
  '亥': '너그러움과 물질운 마무리력으로 결실을 맺어요',
}

const HEALTH_PARTS: Record<ElementKey, string> = {
  wood: '간·담과 신경계, 눈, 근육·인대',
  fire: '심장·소장과 혈액순환, 혈압, 시력',
  earth: '비장·위와 소화기, 입, 근육',
  metal: '폐·대장과 호흡기, 피부, 코',
  water: '신장·방광과 비뇨기, 뼈, 귀',
}

const HEALTH_ACTIONS: Record<ElementKey, string> = {
  wood: '매일 30분 가벼운 유산소 운동(걷기, 요가) 충분한 수면(7시간 이상) 녹색 채소 섭취, 주기적인 간 기능 검진, 스트레스 관리',
  fire: '혈압·심박수 정기 측정, 카페인·알코올 제한, 붉은 과일(석류, 딸기) 섭취, 무리한 발표·야근 피하기, 눈 휴식 습관화',
  earth: '규칙적 식사(하루 3끼) 위장 내시경 정기 검진, 단백질·식이섬유 섭취, 과식·야식 금지, 식후 20분 산책',
  metal: '미세먼지 마스크 착용, 금연, 심호흡·호흡 운동, 흰색 채소(배추, 무) 섭취, 피부 보습, 체온 유지',
  water: '하루 1.5L 이상 수분 섭취, 해조류·검은콩 섭취, 신장 기능 정기 검진, 충분한 휴식, 과도한 소금 섭취 제한',
}

const SOLUTION_PLACES: Record<ElementKey, string> = {
  wood: '산책로와 공원, 식물원, 서점',
  fire: '햇빛 드는 카페와 무대·발표 자리, 밝은 색 인테리어 공간',
  earth: '도자기 클래스와 정원, 안정적인 사무실 흙과 돌이 있는 곳',
  metal: '정돈된 서재와 체육관, 흰색 인테리어 공간',
  water: '강변과 바다 수영장, 차분한 카페, 어두운 조명의 휴식 공간',
}

const SOLUTION_FOODS: Record<ElementKey, string> = {
  wood: '녹색 채소와 시금치, 쑥, 보리, 견과류',
  fire: '붉은 과일(딸기, 석류)과 고추, 커피, 양갈비',
  earth: '고구마와 감자, 단호박, 황태, 인삼',
  metal: '배와 도라지, 무, 흰 쌀, 양파',
  water: '검은 콩과 해조류, 오징어, 블루베리, 물',
}

const SOLUTION_ACTIONS: Record<ElementKey, string> = {
  wood: '주 3회 30분 산책, 매월 새로운 것 하나 배우기, 실내 식물 가꾸기',
  fire: '매일 햇빛 15분 쐬기, 감정 일기 쓰기, 밝은 색 옷 입기',
  earth: '규칙적 식사 습관, 매일 5분 기록하기, 주 1회 정리정돈',
  metal: '아침 5분 호흡 운동, 매일 정리정돈, 주 1회 통계·데이터 다루기',
  water: '하루 8잔 물 마시기, 주 1회 독서, 매일 10분 명상, 주 1회 강변 산책',
}

const SOLUTION_PEOPLE: Record<ElementKey, string> = {
  wood: '성장과 배움을 즐기고 계획을 세우며 푸른색을 좋아하는',
  fire: '밝고 열정적이며 무대에서 빛나고 붉은색을 좋아하는',
  earth: '신뢰와 안정을 주고 묵묵히 일하며 노란색·갈색을 좋아하는',
  metal: '원칙과 질서를 중시하고 정돈되어 있으며 흰색을 좋아하는',
  water: '유연하고 깊이가 있으며 차분하게 들어주고 검은색·푸른색을 좋아하는',
}

const STEM_KR: Record<string, string> = {
  '甲': '갑', '乙': '을', '丙': '병', '丁': '정', '戊': '무',
  '己': '기', '庚': '경', '辛': '신', '壬': '임', '癸': '계',
}

const BRANCH_SOUND: Record<string, string> = {
  子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사',
  午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해',
}

function luckKr(gz: string): string {
  return displayGanZhi(gz)
}

const STEM_ELEMENT_MAP: Record<string, ElementKey> = {
  '甲': 'wood', '乙': 'wood', '丙': 'fire', '丁': 'fire', '戊': 'earth',
  '己': 'earth', '庚': 'metal', '辛': 'metal', '壬': 'water', '癸': 'water',
}

const BRANCH_ELEMENT_MAP: Record<string, ElementKey> = {
  '子': 'water', '丑': 'earth', '寅': 'wood', '卯': 'wood', '辰': 'earth', '巳': 'fire',
  '午': 'fire', '未': 'earth', '申': 'metal', '酉': 'metal', '戌': 'earth', '亥': 'water',
}

function getStemTrait(stem: string) {
  return STEM_TRAITS[stem] ?? STEM_TRAITS['甲']
}

function judgeStrength(result: SajuResult): { level: string; short: string; desc: string; index: number } {
  const dm = result.dayMaster.key
  const dmCount = result.elementCounts[dm]
  const total = Object.values(result.elementCounts).reduce((a, b) => a + b, 0)
  const ratio = total > 0 ? dmCount / total : 0.25

  if (ratio >= 0.35) return { level: '극왕', short: '스스로 움직이는 힘이 매우 큽니다', desc: '주변에서 모두 같은 선택을 하더라도 본인이 납득되지 않으면 쉽게 따라가기보다 스스로 판단한 뒤 결정하려는 경향이 강하게 나타날 수 있습니다. 추진은 빠르지만 한번 정한 방향을 바꾸라는 말을 들으면 답답함을 크게 느낄 수 있습니다.', index: 4 }
  if (ratio >= 0.28) return { level: '신강', short: '스스로 움직이는 힘이 큽니다', desc: '일의 이유를 이해했을 때 속도가 붙고 이유가 안 보이면 맞추기보다 자기 기준을 먼저 점검하려는 경향이 나타날 수 있습니다. 앞에서 이끄는 장면에서는 강점이 되지만 타협이 필요한 자리에서는 한 박자 듣는 연습이 도움이 됩니다.', index: 3 }
  if (ratio >= 0.20) return { level: '중화', short: '상황에 맞춰 속도를 조절하기 쉽습니다', desc: '한쪽으로 치우치지 않아 자리를 읽고 맞춰 움직이기 쉽습니다. 다만 큰 결정을 내려야 하는 순간에는 양쪽을 저울질하다 기한이 다가와서야 고르게 될 수 있습니다.', index: 2 }
  if (ratio >= 0.14) return { level: '신약', short: '협력할 때 힘이 더 잘 살아납니다', desc: '혼자 밀어붙이기보다 정보와 지지가 있을 때 실수가 줄어드는 경향이 나타날 수 있습니다. 능력이 부족하다는 뜻이 아니라 바깥 흐름의 영향을 더 잘 받는다는 뜻입니다.', index: 1 }
  return { level: '극약', short: '보호와 협력이 특히 중요합니다', desc: '갑작스러운 홀로 결정이나 이유 없는 압박이 반복되면 능률이 크게 떨어질 수 있습니다. 믿을 수 있는 사람과 역할을 나누고 스스로 채울 칸을 작게라도 정해 두면 흔들림이 줄어듭니다.', index: 0 }
}

function findYongSin(result: SajuResult): { yong: ElementKey; hi: ElementKey } {
  const dm = result.dayMaster.key
  const dmCount = result.elementCounts[dm]
  const total = Object.values(result.elementCounts).reduce((a, b) => a + b, 0)
  const ratio = total > 0 ? dmCount / total : 0.25

  if (ratio >= 0.25) {
    const weak = result.weakest.key
    return { yong: weak, hi: weak }
  }
  const generateMap: Record<ElementKey, ElementKey> = { wood: 'water', fire: 'wood', earth: 'fire', metal: 'earth', water: 'metal' }
  const yong = generateMap[dm]
  return { yong, hi: yong }
}

function ageGroupLabel(startAge: number, endAge: number): string {
  if (endAge <= 9) return '유아·아동기'
  if (startAge <= 12) return '사춘기 전'
  if (startAge <= 18) return '청소년기'
  if (startAge <= 29) return '20대'
  if (startAge <= 39) return '30대'
  if (startAge <= 49) return '40대'
  if (startAge <= 59) return '50대'
  return '60대 이후'
}

function isMinorStage(startAge: number): boolean {
  return startAge < 19
}

function ganZhiKr(p: { stemHanja: string; stemKr: string; branchHanja: string; branchKr: string }): string {
  return `${p.stemKr}${p.branchKr}`
}

function animalOf(branchHanja: string): string {
  return BRANCH_ANIMAL[branchHanja] ?? ''
}

const YANG_STEMS = '甲丙戊庚壬'

const GENERATES: Record<ElementKey, ElementKey> = {
  wood: 'fire',
  fire: 'earth',
  earth: 'metal',
  metal: 'water',
  water: 'wood',
}

const CONTROLS: Record<ElementKey, ElementKey> = {
  wood: 'earth',
  fire: 'metal',
  earth: 'water',
  metal: 'wood',
  water: 'fire',
}

const SHISHEN_KR: Record<string, string> = {
  日主: '일간',
  比肩: '비견',
  劫财: '겁재',
  劫財: '겁재',
  食神: '식신',
  伤官: '상관',
  傷官: '상관',
  偏财: '편재',
  偏財: '편재',
  正财: '정재',
  正財: '정재',
  七杀: '편관',
  七殺: '편관',
  偏官: '편관',
  正官: '정관',
  偏印: '편인',
  正印: '정인',
}

function stemPolarity(stem: string): '양' | '음' {
  return YANG_STEMS.includes(stem) ? '양' : '음'
}

export function stemYangEumLabel(stemHanja: string): string {
  const key = STEM_ELEMENT_MAP[stemHanja]
  const el = key ? ELEMENTS[key].kr : ''
  return el ? `${stemPolarity(stemHanja)}${el}` : stemPolarity(stemHanja)
}

function shiShenDisplay(raw: string): string {
  return displayShiShen(raw)
}

type TenGodLife = {
  trait: string
  work: string
  people: string
  choice: string
  advice: string
}

const TEN_GOD_LIFE: Record<string, TenGodLife> = {
  일간: {
    trait: '주변에서 모두 같은 선택을 하더라도 본인이 납득되지 않으면 쉽게 따라가기보다 스스로 판단한 뒤 결정하려는 경향이 나타날 수 있습니다. 다른 사람의 기대보다 내가 정말 원하는 것이 무엇인지 혼자 생각할 때 그 판단 기준이 가장 뚜렷해질 수 있습니다.',
    work: '직장에서는 일의 이유를 이해했을 때 더 적극적으로 움직이고 이유가 안 보이면 속도가 떨어질 수 있습니다.',
    people: '가까운 관계에서는 솔직한 자기 표현이 편하지만 상대가 나를 대신 정해 주려 하면 답답함을 느낄 수 있습니다.',
    choice: '결정할 때는 남들이 좋다고 한 길보다 내가 납득하는 길을 더 중요하게 생각할 수 있습니다.',
    advice: '자신의 기준을 지키되 중요한 선택 앞에서는 상대의 의도도 먼저 확인하면 강점이 더 잘 살아날 수 있습니다.',
  },
  비견: {
    trait: '비슷한 결의 사람과 나란히 서려는 마음이 나타날 수 있습니다. 혼자서도 움직이지만 동등한 관계에서 힘이 붙는 편입니다.',
    work: '직장에서는 위아래보다 동료와 역할을 나누는 장면에서 능률이 오를 수 있습니다. 독단으로 밀어붙이면 마찰이 날 수 있습니다.',
    people: '인간관계에서는 대등함을 중요하게 여겨 지나친 의존이나 지나친 통제 모두 불편할 수 있습니다.',
    choice: '결정할 때는 혼자 책임지려다 부담이 커질 수 있으니 나눌 일과 지킬 일을 구분하는 편이 낫습니다.',
    advice: '함께할 사람과 혼자 결정할 일을 미리 정해 두면 협력과 주체성이 같이 살아날 수 있습니다.',
  },
  겁재: {
    trait: '경쟁과 기선에서 밀리지 않으려는 힘이 나타날 수 있습니다. 기회가 보이면 먼저 움직이려는 경향이 나타날 수 있습니다.',
    work: '직장에서는 성과를 빨리 내고 싶어 속도가 붙지만 지분을 나누는 장면에서는 예민해질 수 있습니다.',
    people: '인간관계에서는 호탕하게 다가가다가도 손해가 보이면 거리를 두고 싶어질 수 있습니다.',
    choice: '돈이나 기회를 놓고 결정할 때 한발 빠르게 움직이려다 준비가 짧아질 수 있습니다.',
    advice: '속도는 강점으로 쓰되 큰 약속 앞에서는 하루를 미뤄 조건을 적으면 손해를 줄일 수 있습니다.',
  },
  식신: {
    trait: '재능을 밖으로 흘려보내는 일이 자연스럽게 느껴질 수 있습니다. 만들고 설명하고 돌보는 장면에서 숨이 트일 수 있습니다.',
    work: '직장에서는 결과물을 눈에 보이게 만들 때 능률이 오르고 반복만 남는 일은 쉽게 지칠 수 있습니다.',
    people: '인간관계에서는 상대를 편하게 해 주려는 마음이 있지만 거절을 늦게 하면 에너지가 샐 수 있습니다.',
    choice: '결정할 때는 즐거운 쓰임이 있는 쪽을 고르기 쉽고 딱딱한 의무만 남은 길은 미루기 쉽습니다.',
    advice: '표현의 통로를 한두 가지로 모아 두면 재능이 흩어지지 않고 생활의 리듬도 안정될 수 있습니다.',
  },
  상관: {
    trait: '자신의 생각을 표현하고 익숙한 방식을 그대로 따르기보다 스스로 판단하려는 성향이 눈에 띌 수 있습니다.',
    work: '직장에서는 상사의 지시를 무조건 따르기보다 이유를 이해하고 싶어하고 비효율이 보이면 개선하고 싶어할 수 있습니다.',
    people: '인간관계에서는 비교적 솔직하게 말할 수 있지만 상대가 지나치게 통제하려 하면 피로감을 느끼기 쉽습니다.',
    choice: '의사결정에서는 남들이 좋다고 하는 선택보다 자신이 납득하는 선택을 중요하게 생각할 수 있습니다.',
    advice: '모든 상황에서 자기 방식을 먼저 내기보다 상대의 의도를 확인한 뒤 의견을 내면 강점이 설득으로 이어질 수 있습니다.',
  },
  편재: {
    trait: '현실의 기회와 돈을 움직이는 감각이 나타날 수 있습니다. 한곳에 묶이기보다 여러 길을 살피는 편입니다.',
    work: '직장이나 사업에서는 새로운 판을 열고 사람을 통해 기회가 열릴 때 속도가 붙을 수 있습니다.',
    people: '인간관계에서는 넓게 만나기 쉽고 이해관계가 겹치면 감정이 빨리 움직일 수 있습니다.',
    choice: '돈과 관련된 선택에서 움직임이 커질 수 있어 한 번에 몰아넣으면 리듬이 흔들릴 수 있습니다.',
    advice: '기회는 살피되 들어오는 것과 나가는 것을 기록해 두면 움직임이 낭비로 바뀌지 않을 수 있습니다.',
  },
  정재: {
    trait: '현실의 과제와 돈을 차근히 다루려는 마음이 나타날 수 있습니다. 눈에 보이는 안정이 있어야 마음이 놓이는 편입니다.',
    work: '직장에서는 계획과 마감 정리가 분명할 때 능률이 오르고 막연한 약속은 스트레스를 줄 수 있습니다.',
    people: '가까운 관계에서는 실질적인 도움을 주고받으며 신뢰를 쌓으려는 모습이 나타날 수 있습니다.',
    choice: '돈과 관련된 선택에서 한 방을 노리기보다 지킬 수 있는 길을 고르기 쉽습니다.',
    advice: '안정을 지키되 기회가 왔을 때는 작은 실험 칸을 따로 두면 너무 움츠러들지 않을 수 있습니다.',
  },
  편관: {
    trait: '책임의 무게와 긴장감이 삶의 엔진이 될 수 있습니다. 압박이 있으면 오히려 집중이 살아나는 편입니다.',
    work: '직장에서는 난이도 있는 과제나 급히 수습해야 하는 장면에서 힘이 나오고 느슨한 자리는 답답할 수 있습니다.',
    people: '인간관계에서는 강하고 분명한 상대에게 끌리기 쉽고 애매한 태도는 오래 견디기 어려울 수 있습니다.',
    choice: '결정할 때 빠르고 단호해지기 쉬워 주변을 설득하는 시간이 짧아질 수 있습니다.',
    advice: '긴장을 동력으로 쓰되 쉬는 날을 일정에 넣으면 압박이 소모로 바뀌지 않을 수 있습니다.',
  },
  정관: {
    trait: '역할과 약속을 지키려는 마음이 나타날 수 있습니다. 자리가 분명할 때 마음이 안정되는 편입니다.',
    work: '직장에서는 책임 범위가 명확할 때 능률이 오르고 규칙이 자주 바뀌면 피로가 쌓일 수 있습니다.',
    people: '인간관계에서는 예의와 신뢰를 중시하고 약속을 어기는 상대에게는 거리가 생길 수 있습니다.',
    choice: '결정할 때는 안전한 절차와 명분이 있는 쪽을 고르기 쉽습니다.',
    advice: '책임은 강점으로 쓰되 혼자 다 짊어지지 말고 맡길 일을 정해 두면 오래 갈 수 있습니다.',
  },
  편인: {
    trait: '남과 다른 방식으로 배우고 직관으로 길을 찾으려는 성향이 나타날 수 있습니다. 혼자만의 시간이 필요할 수 있습니다.',
    work: '직장에서는 정해진 매뉴얼보다 자신만의 요령이 있을 때 능률이 오르고 간섭이 많으면 숨이 막힐 수 있습니다.',
    people: '인간관계에서는 소수와 깊게 지내기 쉽고 많은 사람 앞에서는 에너지가 빨리 닳을 수 있습니다.',
    choice: '결정할 때 논리보다 느낌이 먼저 올 수 있어 이유를 나중에 붙이는 버릇이 생길 수 있습니다.',
    advice: '직관은 살리되 큰 선택 앞에서는 한 줄로 이유를 적어 보면 혼자만의 확신이 흔들리지 않을 수 있습니다.',
  },
  정인: {
    trait: '배우고 기대며 주변의 지원을 받을 때 힘이 붙는 성향이 나타날 수 있습니다. 문서와 배움의 장면에서 안정감을 느끼기 쉽습니다.',
    work: '직장에서는 충분한 정보와 보호가 있을 때 실수가 줄고 갑작스러운 홀로 결정은 부담이 클 수 있습니다.',
    people: '인간관계에서는 든든한 사람에게 기대고 싶어지고 그 사람이 흔들리면 마음도 같이 흔들릴 수 있습니다.',
    choice: '결정할 때 조언과 자료를 모은 뒤에야 마음이 놓일 수 있습니다.',
    advice: '도움을 받는 것은 약점이 아닙니다. 스스로 채울 칸과 물을 칸을 나누면 의존이 아니라 성장이 됩니다.',
  },
}

function tenGodLife(raw: string): TenGodLife {
  const shown = shiShenDisplay(raw)
  return TEN_GOD_LIFE[shown] ?? {
    trait: '나와 주변이 맞물리는 방식에서 판단 속도가 드러날 수 있습니다. 익숙한 자리를 지킬지 새로운 방식을 쓸지가 선택의 갈림이 되기 쉽습니다.',
    work: '직장에서는 익숙한 역할을 반복할 때보다 자기 방식이 필요할 때 반응이 달라질 수 있습니다.',
    people: '인간관계에서는 상대의 태도에 따라 거리감이 빨리 정해질 수 있습니다.',
    choice: '결정할 때는 내가 편한 리듬을 먼저 떠올리기 쉽습니다.',
    advice: '성향을 문제로 보지 말고 잘 쓰는 장면과 조심할 장면을 나누면 도움이 됩니다.',
  }
}

function tenGodLifeMeaning(raw: string): string {
  return tenGodLife(raw).trait
}

function composeLifeText(trait: string, life: string, advice: string): string {
  return [trait, life, advice].filter((part) => part && part.trim()).join('\n\n')
}

function pillarEvidence(p: { key: string; stemKr: string; stemHanja: string; shiShenGan: string; branchKr: string; branchHanja: string; shiShenZhi?: string[] }): string {
  return `${palaceScene(p.key)} · ${godPlain(p.shiShenGan)}`
}

function describePalaceLife(
  p: { key: string; stemHanja: string; stemKr: string; shiShenGan: string; branchHanja: string; branchKr: string; shiShenZhi: string[] },
  timeUnknown: boolean,
): { text: string; evidence: string } {
  if (p.key === 'hour' && timeUnknown) {
    return {
      text: composeLifeText(
        '태어난 시각을 확인하지 못해 일의 후반이나 결과의 리듬은 참고로만 살핍니다.',
        '후반의 직업이나 자녀를 단정하기보다 지금 드러난 판단 방식을 일과 관계에 적용하는 편이 덜 흔들립니다.',
        '태어난 시각을 알게 되면 일의 후반과 결과의 리듬을 이어서 보는 것이 도움이 됩니다.',
      ),
      evidence: '태어난 시각을 확인하지 못함',
    }
  }
  const life = tenGodLife(p.shiShenGan)
  const tendency = godPlain(p.shiShenGan)
  const named = withEunNeun(tendency)

  if (p.key === 'year') {
    return {
      text: deepLife(
        `${named} 어린 시절이나 가족 분위기에서 비교적 일찍 익었을 수 있습니다. 집 안에서 무엇을 중요하게 여겼는지가 나중에 선택의 버릇으로 남기 쉽습니다.`,
        `${life.people} 오래된 지인이나 가족 앞에서는 그 버릇이 더 빨리 나옵니다.`,
        '명절이나 가족 모임에서 의견이 갈릴 때 내가 익힌 기준을 먼저 지키려 할 수 있습니다. 상대가 기대를 밀어 넣으면 어린 시절의 긴장과 비슷한 기분이 올라올 수 있습니다.',
        '잘 쓰이면 가정에서 배운 기준이 책임감으로 남습니다.',
        '지나치면 집 밖의 규칙도 집 안의 방식으로만 재단하게 됩니다.',
        '가족에게 배운 것과 지금 내가 원하는 것을 한 줄씩 나눠 적으면 과거의 버릇이 오늘의 선택이 되지 않습니다.',
      ),
      evidence: pillarEvidence(p),
    }
  }
  if (p.key === 'month') {
    return {
      text: deepLife(
        `${named} 학교나 직장처럼 규칙이 있는 자리에서 더 또렷해지기 쉽습니다. ${life.work}`,
        '보고와 회의에서는 일의 속도와 말하는 순서에서 그 습관이 먼저 보입니다.',
        `${life.choice} 마감이 다가오면 평소보다 그 판단이 더 빨리 나갑니다.`,
        '잘 쓰이면 조직 안에서 역할이 선명해지고 신뢰가 쌓입니다.',
        '지나치면 팀의 속도를 확인하지 않은 채 내 방식만 밀게 됩니다.',
        life.advice,
      ),
      evidence: pillarEvidence(p),
    }
  }
  if (p.key === 'day') {
    return {
      text: deepLife(
        `${named} 가까운 사람 앞에서 더 직접적으로 드러나기 쉽습니다. ${life.people}`,
        '연애나 동거처럼 거리가 좁아지면 사회에서 쓰는 얼굴보다 속마음이 먼저 나갑니다.',
        `${life.choice} 갈등이 생기면 설득보다 거리 조절이 먼저 될 수 있습니다.`,
        '잘 쓰이면 솔직함이 오래 가는 관계가 됩니다.',
        '지나치면 상대가 내 기준을 부담으로 느끼기 쉽습니다.',
        life.advice,
      ),
      evidence: pillarEvidence(p),
    }
  }
  return {
    text: deepLife(
      `${named} 시간이 갈수록 실제 활동과 결과에서 더 선명해지기 쉽습니다. ${life.work}`,
      '일의 후반이나 책임이 모이는 자리에서는 초반보다 같은 방식이 반복되기 쉽습니다.',
      `${life.choice} 마감과 성과가 드러나는 주에는 선택이 빨라질 수 있습니다.`,
      '잘 쓰이면 결과가 쌓이며 방향이 선명해집니다.',
      '지나치면 후반의 피로가 관계와 건강으로 번질 수 있습니다.',
      life.advice,
    ),
    evidence: pillarEvidence(p),
  }
}

export function fourPillarsReading(result: SajuResult, timeUnknown: boolean): string {
  const year = describePalaceLife(result.pillars[0], timeUnknown)
  const month = describePalaceLife(result.pillars[1], timeUnknown)
  const day = describePalaceLife(result.pillars[2], timeUnknown)
  const hour = describePalaceLife(result.pillars[3], timeUnknown)
  const first = (text: string) => text.split('\n\n')[0] ?? text
  return `${first(day.text)}\n\n${first(year.text)}\n\n${first(month.text)}\n\n${first(hour.text)}`
}

function luckCycleReading(dayStem: string, gan: string, zhi: string, _ganEl: ElementKey, _zhiEl: ElementKey, kind: '대운' | '연운' | '월운'): string {
  const god = tenGodBetween(dayStem, gan)
  const life = tenGodLife(god)
  const period = kind === '대운' ? '이 10년의 무대에서는' : kind === '연운' ? '이 한 해에는' : '이 달에는'
  const scale = kind === '월운' ? '한 달의 사건으로 확대하지 않습니다. 속도와 쉬는 날만 조절하면 충분합니다.' : kind === '연운' ? '한 해의 사건으로 인생을 단정하지 않습니다.' : '10년의 무대가 바뀐다고 성격이 바뀌는 것은 아닙니다. 잘 쓰는 장면이 달라집니다.'
  return deepLife(
    `${period} ${life.trait}`,
    `이 시기에는 판단의 속도와 생활의 속도가 겹쳐 ${godPlain(god)}이 더 자주 올라오기 쉽습니다. 성격이 바뀐다는 뜻이 아니라 잘 쓰는 장면이 달라진다는 뜻입니다.`,
    `${life.work} ${life.people} 재물에서는 ${life.choice} 가까운 관계에서는 대화의 속도가 달라질 수 있습니다.`,
    '잘 쓰면 이 시기의 주제가 일의 성과와 관계의 온도로 남습니다.',
    `과하면 같은 주제가 조급함과 소모가 됩니다. ${scale}`,
    life.advice,
  )
}

function luckEvidence(dayStem: string, gan: string, zhi: string, kind: string): string {
  const god = tenGodBetween(dayStem, gan)
  const ganEl = STEM_ELEMENT_MAP[gan]
  const zhiEl = BRANCH_ELEMENT_MAP[zhi]
  const ganName = ganEl ? ELEMENTS[ganEl].kr : '판단'
  const zhiName = zhiEl ? ELEMENTS[zhiEl].kr : '생활'
  return `${kind}의 ${ganName} 판단 리듬 · ${godPlain(god)} · ${zhiName} 생활 결`
}

function interactionTitle(type: string): string {
  if (type.includes('충')) return '가까울수록 부딪히기 쉬운 리듬'
  if (type.includes('형')) return '속으로 긴장이 쌓이기 쉬운 리듬'
  if (type.includes('해')) return '어긋나기 쉬운 리듬'
  if (type.includes('합')) return '사람이 모이기 쉬운 리듬'
  return '반복되기 쉬운 삶의 리듬'
}

function interactionLife(it: { type: string; desc: string; pillars: string[] }): { text: string; evidence: string } {
  const evidence = `${interactionTitle(it.type)}`
  if (it.type.includes('합')) {
    return {
      text: composeLifeText(
        '사람과 역할이 맞물리는 리듬이 나타날 수 있습니다. 혼자보다 함께할 때 일이 풀리는 느낌이 들 가능성이 있습니다.',
        '직장에서는 협업과 소개가 기회가 되기 쉽고 인간관계에서는 정이 오래 가는 편이 나타날 수 있습니다. 다만 사람 때문에 결정을 미루면 자기 기준이 흐려질 수 있습니다.',
        '함께하는 힘을 쓰되 중요한 약속은 혼자 한 번 더 점검하면 관계가 짐이 되지 않을 수 있습니다.',
      ),
      evidence,
    }
  }
  if (it.type.includes('충')) {
    return {
      text: composeLifeText(
        '가까워질수록 부딪히는 리듬이 나타날 수 있습니다. 잘못이 아니라 속도가 다른 힘이 한 자리에 모일 때 생기는 긴장입니다.',
        '직장이나 가까운 관계에서는 같은 주제가 반복해서 다툼이 되기 쉽습니다. 큰 이동이나 보증을 서두르면 피로가 커질 수 있습니다.',
        '마찰이 커지는 해에는 거리를 조금 두고 일정을 나누는 것이 관계를 지키는 방법이 될 수 있습니다.',
      ),
      evidence,
    }
  }
  if (it.type.includes('형')) {
    return {
      text: composeLifeText(
        '겉으로는 잘 맞춰 가는 듯해도 속으로는 긴장이 쌓일 수 있습니다.',
        '직장에서는 작은 절차가 반복해서 꼬이거나 몸이 먼저 지칠 수 있습니다. 위험한 현장이나 무리한 일정을 겹치면 회복이 느려질 수 있습니다.',
        '흐름이 거친 해에는 속도를 낮추고 잠을 지키는 편이 도움이 됩니다.',
      ),
      evidence,
    }
  }
  return {
    text: composeLifeText(
      '삶의 리듬이 한쪽으로 기울거나 반복되는 패턴이 나타날 수 있습니다.',
      '직장과 관계에서 같은 주제가 되풀이되면 감정만으로 밀어붙이기보다 한 박자 쉬는 것이 도움이 됩니다.',
      '패턴을 문제로 보지 말고 주의 신호로 보면 대응이 달라질 수 있습니다.',
    ),
    evidence,
  }
}

function listPillarLetters(pillars: SajuResult['pillars']): string {
  if (!pillars.length) return ''
  return pillars.map((p) => {
    const frame = p.key === 'year' ? '어린 시절' : p.key === 'month' ? '사회' : p.key === 'day' ? '가까운 관계' : '일의 후반'
    return `${frame} ${ganZhiKr(p)}`
  }).join(' · ')
}

function shiShenKind(raw: string): 'day' | 'peer' | 'output' | 'wealth' | 'officer' | 'resource' | 'other' {
  if (!raw) return 'other'
  if (/日主|일간|일주/.test(raw)) return 'day'
  if (/상관|伤官|傷官|식신|食神/.test(raw)) return 'output'
  if (/겁재|劫财|劫財/.test(raw)) return 'peer'
  if (/편재|정재|偏财|偏財|正财|正財/.test(raw) || ((/재|财|財/.test(raw)) && !/劫|겁/.test(raw))) return 'wealth'
  if (/편관|정관|七杀|七殺|偏官|正官/.test(raw)) return 'officer'
  if (/편인|정인|偏印|正印/.test(raw) || /인|印/.test(raw)) return 'resource'
  if (/비견|比肩/.test(raw) || /비|比/.test(raw)) return 'peer'
  return 'other'
}

function tenGodBetween(dayStem: string, otherStem: string): string {
  if (!dayStem || !otherStem) return ''
  if (dayStem === otherStem) return '比肩'
  const dEl = STEM_ELEMENT_MAP[dayStem]
  const oEl = STEM_ELEMENT_MAP[otherStem]
  if (!dEl || !oEl) return ''
  const samePol = stemPolarity(dayStem) === stemPolarity(otherStem)
  if (dEl === oEl) return samePol ? '比肩' : '劫财'
  if (GENERATES[dEl] === oEl) return samePol ? '食神' : '伤官'
  if (GENERATES[oEl] === dEl) return samePol ? '偏印' : '正印'
  if (CONTROLS[dEl] === oEl) return samePol ? '偏财' : '正财'
  if (CONTROLS[oEl] === dEl) return samePol ? '七杀' : '正官'
  return ''
}

function pillarsByKind(result: SajuResult, kind: ReturnType<typeof shiShenKind>) {
  return result.pillars.filter((p) => [p.shiShenGan, ...p.shiShenZhi].some((label) => shiShenKind(label) === kind))
}

function strengthBand(strength: { level: string; index: number }): 'strong' | 'weak' | 'neutral' {
  if (strength.index >= 3) return 'strong'
  if (strength.index <= 1) return 'weak'
  return 'neutral'
}

function strengthKeyword(band: 'strong' | 'weak' | 'neutral'): string {
  if (band === 'strong') return '스스로 움직이는 힘'
  if (band === 'weak') return '협력할 때 힘이 붙음'
  return '속도를 맞춰 가기'
}

function elementMeaning(key: ElementKey, count: number, total: number): string {
  const ratio = total > 0 ? count / total : 0
  const strong = ratio >= 0.28
  const meaning: Record<ElementKey, { strong: string; weak: string }> = {
    wood: {
      strong: '새로운 일을 열고 앞으로 나가려는 마음이 강할 수 있습니다. 직장에서는 착수가 빠르지만 성급함이 마찰이 되기도 합니다. 시작할 때 하루만 멈추고 이유를 적으면 추진력이 설득으로 바뀝니다.',
      weak: '시작이 더디거나 중간에 동력이 빠지는 느낌이 있을 수 있습니다. 작은 착수 습관 예를 들어 매일 같은 시간에 10분만 손대는 일이 도움이 될 수 있습니다.',
    },
    fire: {
      strong: '드러내고 전하는 힘이 클 수 있습니다. 발표와 관계에서는 존재감이 먼저 나가기 쉽고 쓰임이 커지면 쉽게 탈진할 수 있습니다. 쉬는 날을 일정에 넣는 것이 도움이 됩니다.',
      weak: '표현이 늦거나 소극적으로 보일 수 있습니다. 주 1회 의견을 먼저 말하는 연습이 숨통을 열어 줄 수 있습니다.',
    },
    earth: {
      strong: '지키고 지속하는 힘이 클 수 있습니다. 직장과 관계에서 신뢰를 쌓기 쉽지만 변화가 더디면 기회를 놓칠 수 있습니다. 기한을 정해 조금씩 움직이는 편이 맞습니다.',
      weak: '중심이 쉽게 흔들릴 수 있습니다. 매일 같은 식사와 같은 마감처럼 작은 루틴이 안정감을 만들어 줄 수 있습니다.',
    },
    metal: {
      strong: '판단의 기준이 분명하고 애매한 상황을 오래 끌기보다 결론을 내리고 싶어할 수 있습니다. 직장이나 인간관계에서는 상대의 의견을 충분히 듣기 전에 결론을 먼저 내지 않는 것이 도움이 됩니다.',
      weak: '결정이 흔들리거나 원칙을 지키기 어려울 수 있습니다. 중요한 선택 앞에 기준을 한 줄로 적어 두면 흔들림이 줄어들 수 있습니다.',
    },
    water: {
      strong: '흐름을 읽고 길을 바꾸는 힘이 클 수 있습니다. 방향이 여러 갈래로 흩어지면 정착이 어려울 수 있습니다. 한 시기에 지킬 목표를 하나만 두는 편이 맞습니다.',
      weak: '유연함이 부족해 고집으로 보일 수 있습니다. 다른 사람의 말을 끝까지 들은 뒤 답하는 습관이 숨통을 열어 줄 수 있습니다.',
    },
  }
  return strong ? meaning[key].strong : meaning[key].weak
}

function moneyField(key: ElementKey): string {
  const map: Record<ElementKey, string> = {
    water: '유통·정보·네트워크 기반 비즈니스',
    wood: '교육·콘텐츠·기획 분야',
    fire: '미디어·브랜딩·서비스업',
    earth: '부동산·자산 관리·신뢰 기반 거래',
    metal: '기술·금융·전문 서비스',
  }
  return map[key]
}

function careerField(key: ElementKey): string {
  const map: Record<ElementKey, string> = {
    water: '정보·유통·연결',
    wood: '교육·성장·기획',
    fire: '빛·표현·서비스',
    earth: '신뢰·관리·토대',
    metal: '기술·정밀·구조',
  }
  return map[key]
}

function idealPartner(key: ElementKey): string {
  const map: Record<ElementKey, string> = {
    water: '차분하고 지혜로우며 유연한 사람',
    wood: '성장하고 배우며 기획력 있는 사람',
    fire: '밝고 표현 많고 따뜻한 사람',
    earth: '안정적이고 신뢰 주는 사람',
    metal: '결단 있고 깔끔하고 전문적인 사람',
  }
  return map[key]
}

function spouseNature(key: ElementKey): string {
  const map: Record<ElementKey, string> = {
    wood: '성장형, 교육형, 기획력 있는 사람',
    fire: '밝고 표현 많고 활동적인 사람',
    earth: '안정적이고 신뢰 주는 사람',
    metal: '결단 있고 깔끔하고 원칙 있는 사람',
    water: '유연하고 지혜로우며 소통 잘 하는 사람',
  }
  return map[key]
}

function healthWarning(key: ElementKey): string {
  const map: Record<ElementKey, string> = {
    wood: '눈의 피로와 근육 경직, 짜증 증가',
    fire: '심계항진과 불면 입술 건조',
    earth: '소화불량과 식욕 변화, 만성 피로',
    metal: '피부 건조와 기침, 호흡 곤란',
    water: '요통과 부종, 이명',
  }
  return map[key]
}

function weaknessManifest(key: ElementKey): string {
  const map: Record<ElementKey, string> = {
    wood: '성장 정체',
    fire: '열정 부족',
    earth: '신뢰 부족',
    metal: '결단 지연',
    water: '유연성 결여',
  }
  return map[key]
}

function emotionalHook(stem: string, elementKey: ElementKey): string {
  const hooks: Record<ElementKey, string[]> = {
    wood: ['당신은 세찬 바람 속에서도 뿌리를 깊게 내리는 단단한 나무 같은 존재입니다.', '당신은 어떤 흙에 심겨도 자라나는 생명력이 넘치는 새싹 같은 사람입니다.'],
    fire: ['당신은 어둠을 밝히는 한 줄기 태양처럼 주변을 따뜻하게 비추는 존재입니다.', '당신은 꺼지지 않는 촛불처럼 가장 깊은 곳에서도 은은하게 빛나는 사람입니다.'],
    earth: ['당신은 모든 것을 품어내는 비옥한 대지처럼 누구에게도 안정감을 주는 존재입니다.', '당신은 묵직한 산처럼 어떤 풍파에도 흔들리지 않는 중심이 있는 사람입니다.'],
    metal: ['당신은 어떤 시련에도 날카롭게 빛나는 보석처럼 정제될수록 빛나는 존재입니다.', '당신은 단호하게 불필요한 것을 베어내는 칼날처럼 결단과 기준이 분명한 사람입니다.'],
    water: ['당신은 넓고 깊은 바다처럼 모든 것을 받아들이면서도 본질을 잃지 않는 존재입니다.', '당신은 이슬처럼 세상에 조용히 스며들어 닿는 곳마다 생명을 싹틔우는 사람입니다.'],
  }
  const list = hooks[elementKey]
  const idx = stem.charCodeAt(0) % list.length
  return list[idx]
}

export function generateDeepReport(
  values: SajuFormValues,
  result: SajuResult,
  additional: AdditionalAnswers
): { emotionalHook: string; sections: ReportSection[] } {
  const sections: ReportSection[] = []
  const trait = getStemTrait(result.dayMasterStem)
  const strength = judgeStrength(result)
  const band = strengthBand(strength)
  const yongSin = findYongSin(result)
  const currentDaYun = result.daYun[result.currentDaYunIndex]
  const currentLiuNian = currentDaYun?.liuNian[result.currentLiuNianIndex]
  const dayPillar = result.pillars[2]
  const yearPillar = result.pillars[0]
  const monthPillar = result.pillars[1]
  const hourPillar = result.pillars[3]
  const dayAnimal = animalOf(dayPillar.branchHanja)
  const yearAnimal = animalOf(yearPillar.branchHanja)
  const total = Object.values(result.elementCounts).reduce((a, b) => a + b, 0)
  const timeUnknown = values.hour < 0
  const thisYear = new Date().getFullYear()
  const thisMonth = new Date().getMonth() + 1
  const wealthPillars = pillarsByKind(result, 'wealth')
  const officerPillars = pillarsByKind(result, 'officer')
  const outputPillars = pillarsByKind(result, 'output')
  const resourcePillars = pillarsByKind(result, 'resource')
  const yongKr = ELEMENTS[yongSin.yong].kr
  const weakKr = result.weakest.label

  const yearLife = describePalaceLife(yearPillar, timeUnknown)
  const monthLife = describePalaceLife(monthPillar, timeUnknown)
  const dayLife = describePalaceLife(dayPillar, timeUnknown)
  const hourLife = describePalaceLife(hourPillar, timeUnknown)
  const dayMasterLife = tenGodLife('日主')

  sections.push({
    step: 1,
    layer: 1,
    title: '타고난 성향',
    subtitle: '내가 움직이기 쉬운 방식과 생활에서 나타나는 모습',
    toc: ['나와 가까운 관계', '어린 시절과 가족', '사회와 직장', '일의 후반', '에너지의 치우침', '사고방식', '행동 패턴', '강점과 약점', '관계 맺는 방식', '반복되는 삶의 패턴'],
    keywords: [strengthKeyword(band), result.dominant.label, trait.nature],
    score: Math.min(95, 60 + strength.index * 8),
    intro: `${values.name}님 사주는 ${values.calendar === 'solar' ? '양력' : '음력'} ${values.year}년 ${values.month}월 ${values.day}일${values.hour >= 0 ? ` ${String(values.hour).padStart(2, '0')}:${String((values.minute ?? 0)).padStart(2, '0')}` : ''} ${values.region} 기준으로 계산했습니다. 아래에서 어려운 용어 대신 실제 생활에서 반복되기 쉬운 판단 방식과 행동 패턴을 먼저 풀어 드립니다. 한 줄로 성격을 단정하지 않고 가까운 관계, 가족, 사회, 일의 후반이 어떻게 겹치는지를 이어서 읽습니다.`,
    highlight: dayMasterLife.trait,
    episodes: [
      {
        label: '나와 가까운 관계에서 나타나는 모습',
        text: dayLife.text,
        evidence: dayLife.evidence,
      },
      {
        label: '어린 시절과 가족 환경에서 나타나는 성향',
        text: yearLife.text,
        evidence: yearLife.evidence,
      },
      {
        label: '사회와 직장에서 보이는 모습',
        text: monthLife.text,
        evidence: monthLife.evidence,
      },
      {
        label: '시간이 갈수록 더 또렷해지는 모습',
        text: hourLife.text,
        evidence: hourLife.evidence,
      },
      {
        label: '겉으로 보이는 인상과 가까운 나의 차이',
        text: yearAnimal === dayAnimal
          ? composeLifeText(
            `겉으로 보이는 ${yearAnimal}띠의 인상과 가까운 생활의 리듬이 잘 맞물릴 수 있습니다. 첫인상과 속마음이 크게 어긋나지 않는 편입니다.`,
            '모임에서는 처음 받은 인상과 오래 지낸 뒤의 느낌이 비슷해 신뢰가 쌓이기 쉽습니다.',
            '그래도 가까운 사람 앞에서는 더 솔직한 얼굴이 나오니 그 차이를 문제로 보지 않아도 됩니다.',
          )
          : composeLifeText(
            `겉으로는 ${yearAnimal}띠의 인상이 먼저 보이고 가까운 생활에서는 ${dayAnimal}의 리듬이 더 깊게 느껴질 수 있습니다.`,
            '처음 만난 자리와 오래 함께하는 자리에서 반응이 달라 보일 수 있습니다. 어느 쪽이 가짜라기보다 층이 다른 것입니다.',
            '가까운 사람에게는 속 리듬을 조금씩 알려 주면 오해가 줄어들 수 있습니다.',
          ),
        evidence: `겉인상 ${yearPillar.branchKr} · 가까운 리듬 ${dayPillar.branchKr}`,
      },
      {
        label: '에너지가 모이는 곳과 비는 곳',
        text: composeLifeText(
          `${withIGa(result.dominant.label)} 생활의 전면에 잘 나오고 ${withIGa(result.weakest.label)} 상대적으로 적습니다.`,
          `${elementMeaning(result.dominant.key, result.elementCounts[result.dominant.key], total)}${result.dominant.key === result.weakest.key ? '' : ' ' + elementMeaning(result.weakest.key, result.elementCounts[result.weakest.key], total)}`,
          `부족한 ${withEulReul(result.weakest.label)} 억지로 흉내 내기보다 생활의 작은 습관으로 보충하면 기복이 완만해질 수 있습니다.`,
        ),
        evidence: `목 ${result.elementCounts.wood} · 화 ${result.elementCounts.fire} · 토 ${result.elementCounts.earth} · 금 ${result.elementCounts.metal} · 수 ${result.elementCounts.water}`,
      },
      ...extraBasicEpisodes({
        thinking: deepLife(
          dayMasterLife.choice,
          `생각하는 속도는 스스로 납득하는 데 걸리는 시간과 맞물립니다. ${strength.short}. ${band === 'strong' ? '이유가 보이면 판단이 먼저 행동으로 바뀌기 쉽습니다.' : band === 'weak' ? '정보가 모일 때 판단이 행동으로 바뀌기 쉽습니다.' : '자리를 읽고 난 뒤에 판단이 행동으로 바뀌기 쉽습니다.'}`,
          band === 'strong'
            ? '실제로는 이유를 납득하기 전에 결론이 먼저 그려질 수 있습니다. 회의에서는 침묵이 길면 답답함이 커집니다.'
            : band === 'weak'
              ? '실제로는 정보를 모은 뒤에야 마음이 놓입니다. 갑작스러운 결정은 생각이 멈추는 느낌이 들 수 있습니다.'
              : '실제로는 자리를 읽고 맞춰 생각하다가 중요한 순간에 결론이 늦어질 수 있습니다.',
          '잘 쓰이면 생각이 실행이 됩니다.',
          '지나치면 생각이 걱정이 되거나 고집이 됩니다.',
          dayMasterLife.advice,
        ),
        action: deepLife(
          `${trait.strength}이 행동의 첫 장면이 됩니다.`,
          `${trait.nature}가 편안할 때 행동이 자연스럽고 불편할 때 행동이 미뤄집니다.`,
          '실제 생활에서는 새로운 일 앞에서 속도가 갈립니다. 시작이 빠른 날과 미루는 날이 성격의 두 얼굴입니다.',
          '잘 쓰이면 행동이 신뢰를 만듭니다.',
          `${trait.weakness}이 반복되면 같은 행동이 오해가 됩니다.`,
          '이번 주 할 일에서 먼저 할 것과 미뤄도 되는 것을 나누면 행동이 소모가 되지 않습니다.',
        ),
        strengthLine: deepLife(
          `${withIGa(trait.strength)} 방향을 정해야 하는 장면에서 잘 살아납니다.`,
          '강점은 자랑이 아니라 잘 쓰는 장면이 있을 때 빛이 납니다.',
          '직장에서는 성과로 이어지고 가까운 관계에서는 상대를 안심시키는 힘이 됩니다.',
          '잘 쓰면 선택이 선명해집니다.',
          '과신하면 상대의 속도가 안 보입니다.',
          '강점을 쓰는 날을 주 3회만 의도해도 삶의 리듬이 달라집니다.',
        ),
        weaknessLine: deepLife(
          `${withEunNeun(trait.weakness)} 피로가 쌓일 때 커질 수 있습니다.`,
          '약점은 고칠 결함이 아니라 과할 때 나타나는 같은 힘의 그림자입니다.',
          '실제로는 같은 말로 다투거나 결정을 미루거나 혼자 짊어지는 장면으로 나타납니다.',
          '알아차리면 관계가 덜 상합니다.',
          '모른 척하면 이직과 이별 뒤에도 따라옵니다.',
          `부족한 ${withEulReul(weakKr)} 생활의 작은 습관으로 보충하면 기복이 완만해질 수 있습니다.`,
        ),
        relationLine: deepLife(
          dayMasterLife.people,
          '사람을 대하는 방식은 사회에서 익힌 습관과 가까운 관계의 속마음이 겹쳐 만들어집니다.',
          `${tenGodLife(monthPillar.shiShenGan).people} ${tenGodLife(dayPillar.shiShenGan).people}`,
          '잘 쓰이면 거리가 적당한 관계가 오래 갑니다.',
          '과하면 너무 맞추거나 너무 밀어붙입니다.',
          '상대의 속도를 한 번 확인하고 말하면 관계가 편해집니다.',
        ),
        patternLine: deepLife(
          '삶의 패턴은 사건이 아니라 속도의 반복입니다.',
          result.interactions.length
            ? '사람과 일이 모이거나 부딪히는 리듬이 원국에 있어 비슷한 장면이 다른 얼굴로 다시 오기 쉽습니다.'
            : '크게 모이거나 부딪히는 리듬은 뚜렷하지 않아 일정한 생활이 편할 수 있습니다.',
          '실제로는 비슷한 유형의 사람이나 비슷한 형태의 일 그리고 비슷한 갈등이 몇 년에 한 번씩 돌아옵니다.',
          '패턴을 보면 다음 선택이 달라집니다.',
          '패턴을 운명으로 보면 오늘의 손이 멈춥니다.',
          '최근 3년의 반복 장면 하나를 적어 보면 다음 장의 재물 연애 커리어가 더 잘 읽힙니다.',
        ),
      }),
    ],
    insights: [
      dayMasterLife.advice,
      `겉인상(${yearAnimal}띠)과 가까운 리듬(${dayAnimal})을 나누어 보면 오해가 줄어들 수 있습니다.`,
      `힘이 모이는 ${result.dominant.label}과 비는 ${result.weakest.label}을 알면 쉬는 방식과 일하는 방식을 맞추기 쉽습니다.`,
    ],
    innerVsOuter: {
      inner: `혼자 생각할 때는 ${trait.nature}가 편안하게 느껴질 수 있습니다. 다른 사람의 기대를 잠시 내려놓으면 판단이 더 또렷해지기 쉽습니다.`,
      outer: `밖에서는 ${trait.strength}이 묻어나는 사람으로 보이기 쉽습니다. 첫인상은 말투와 선택에서 그 힘이 먼저 읽히기 때문입니다.`,
      gap: `혼자일 때 편한 속도와 밖에서 기대받는 속도가 다를 때 피로가 쌓입니다. 원하는 것과 기대받는 것을 나누어 적고 매주 한 번은 편한 쪽으로 하루를 쓰면 간격이 줄어들 수 있습니다.`,
    },
    microScenario: `새로운 모임에서 당신은 ${trait.strength}이 말투와 선택으로 묻어날 수 있습니다. 그것이 연기가 아니라 타고난 리듬입니다.`,
    closing: '성향은 선고가 아닙니다. 잘 쓰는 장면과 조심할 장면을 알면 선택이 한결 쉬워집니다.',
  })

  sections.push({
    step: 2,
    layer: 1,
    title: '성격과 사람을 대하는 방식',
    subtitle: '스스로 움직이는 힘 · 사회에서 보이는 얼굴 · 가까운 관계의 리듬',
    toc: ['스스로 움직이는 힘', '직장과 사회', '가까운 관계', '강점과 약점'],
    keywords: [strengthKeyword(band), '사회에서의 얼굴', '가까운 관계의 리듬'],
    score: Math.min(92, 58 + strength.index * 8),
    intro: `${values.name}님의 성격은 스스로 움직이는 힘과 사회에서 익힌 습관 그리고 가까운 관계의 리듬이 겹쳐 만들어집니다. 겉과 속이 다를 수 있으니 두 얼굴을 모두 알아 두는 편이 덜 지칩니다.`,
    highlight: band === 'strong'
      ? `스스로 방향을 정하는 힘이 비교적 뚜렷합니다. 추진력이 크다는 뜻이지 매 순간 이기적이라는 뜻은 아닙니다.`
      : band === 'weak'
        ? `바깥 흐름의 영향을 더 잘 받을 수 있습니다. 협력이 중요하다는 뜻이지 능력이 부족하다는 뜻은 아닙니다.`
        : `한쪽으로 치우치지 않아 상황에 맞춰 속도를 바꾸기 쉽습니다. 결단이 필요할 때는 기준을 따로 적어 두는 편이 좋습니다.`,
    episodes: [
      {
        label: '스스로 움직이는 힘',
        text: band === 'strong'
          ? composeLifeText(
            '자기 주장이 먼저 나가기 쉽습니다. 회의에서 침묵이 길면 먼저 안을 내놓는 편이 편할 수 있습니다.',
            '직장에서는 방향이 안 보일 때 답답함을 크게 느끼고 인간관계에서는 돌려 말하기보다 바로 말하는 버릇이 생길 수 있습니다.',
            '중요한 선택에서는 한 박자 멈추고 상대의 말도 들은 뒤 결론을 내면 강점이 설득으로 이어질 수 있습니다.',
          )
          : band === 'weak'
            ? composeLifeText(
              '바깥 분위기를 먼저 읽고 맞추려는 마음이 있을 수 있습니다. 혼자 밀어붙이기보다 협력할 때 능률이 오를 수 있습니다.',
              '직장에서는 충분한 정보와 지지가 있을 때 실수가 줄고 갑작스러운 홀로 결정은 부담이 클 수 있습니다.',
              '기준을 한 줄로 정해 두면 흔들림이 줄어들고 도움을 요청하는 것도 약점이 아니라 전략이 됩니다.',
            )
            : composeLifeText(
              '상황에 맞춰 속도를 바꾸기 쉽습니다. 다만 결단이 필요한 순간에는 주저할 수 있습니다.',
              '직장과 관계에서는 자리를 읽고 맞춰 말하는 편이 편하지만 중요한 선택에서는 미루는 버릇이 생길 수 있습니다.',
              '큰 결정 앞에는 기한을 정해 두면 유연함이 미루기로 바뀌지 않습니다.',
            ),
        evidence: `${strengthKeyword(band)} · 스스로 움직이는 힘의 비중 ${(dmRatio(result) * 100).toFixed(0)}%`,
      },
      {
        label: '직장과 사회에서 보이는 모습',
        text: monthLife.text,
        evidence: monthLife.evidence,
      },
      {
        label: '가까운 사람을 대하는 방식',
        text: dayLife.text,
        evidence: dayLife.evidence,
      },
      {
        label: '잘 쓰이는 모습과 지치는 모습',
        text: composeLifeText(
          `${withIGa(trait.strength)} 스스로 방향을 정해야 하는 장면에서 잘 쓰입니다. ${withEunNeun(trait.weakness)} 피로가 쌓일 때 커질 수 있습니다.`,
          `직장에서는 강점이 성과로 이어지기 쉽고 인간관계에서는 약점이 오해로 번질 수 있습니다.`,
          `부족한 ${withEulReul(weakKr)} 생활에서 조금씩 보충하면 기복이 완만해질 수 있습니다. 예: ${SOLUTION_ACTIONS[result.weakest.key].split(',')[0]}`,
        ),
        evidence: `${strengthKeyword(band)} · 사회에서 보이는 습관 · 가까운 관계의 속마음`,
      },
    ],
    insights: [
      tenGodLife(monthPillar.shiShenGan).advice,
      `가까운 관계에서는 ${tenGodLife(dayPillar.shiShenGan).people}`,
      `약점은 부족한 ${weakKr}을 채우는 작은 습관으로 조절할 수 있습니다.`,
    ],
    innerVsOuter: {
      inner: `혼자 있을 때는 ${trait.nature}가 중심을 잡습니다. 이유가 보이면 마음이 놓이고 이유가 없으면 속도가 떨어지기 쉽습니다.`,
      outer: `밖에서는 ${trait.strength}이 묻어나는 사람으로 보이기 쉽습니다.`,
      gap: `혼자일 때의 나와 밖에서 맡는 역할이 다를 때 피로가 옵니다. 하루 잠시라도 편한 리듬으로 돌아가는 시간을 두면 숨이 트일 수 있습니다.`,
    },
    microScenario: band === 'strong'
      ? '갑자기 의견을 물어보면 먼저 자기 기준을 내놓는 편입니다. 그 속도가 강점이지만 한 번만 더 물으면 마찰이 줄어듭니다.'
      : band === 'weak'
        ? '갑자기 의견을 물어보면 잠시 헤아린 뒤 조심히 말하는 편입니다. 그 신중함은 능력이 부족한 것이 아닙니다.'
        : '갑자기 의견을 물어보면 자리를 읽고 맞춰 말하는 편입니다. 중요한 자리에서는 기준을 미리 적어 가면 주저함이 줄어듭니다.',
    closing: '성격은 한 줄에 갇히지 않습니다. 강점을 쓰는 장면과 약점을 돌보는 장면을 나누면 관계가 한결 편해집니다.',
  })

  const wealthElementKey: ElementKey =
    result.dayMaster.key === 'wood' ? 'metal'
    : result.dayMaster.key === 'fire' ? 'water'
    : result.dayMaster.key === 'earth' ? 'wood'
    : result.dayMaster.key === 'metal' ? 'fire'
    : 'earth'

  const wealthHighlight = band === 'weak'
    ? `돈을 다루는 감각은 있으나 한꺼번에 감당하기보다 흐름을 나누어 지키는 쪽이 덜 지칩니다.`
    : band === 'strong'
      ? `돈을 움직이는 힘이 있습니다. 다만 재물에만 기대 몸을 소모하지 않는 것이 도움이 됩니다.`
      : `돈을 무리 없이 다루되 한곳에 몰아가지 않는 운용이 잘 맞을 수 있습니다.`

  const wealthGod = wealthPillars[0] ? tenGodLife(wealthPillars[0].shiShenGan) : tenGodLife('정재')

  sections.push({
    step: 3,
    layer: (additional.concernAreas?.includes('재물/자산') || additional.currentConcern === '재테크') ? 2 : 3,
    isPriorityArea: additional.concernAreas?.includes('재물/자산') || additional.currentConcern === '재테크',
    title: '돈을 대하는 방식',
    subtitle: '들어오는 리듬 · 흔들릴 때 · 지키는 습관',
    toc: ['돈에 대한 태도', '잘 맞는 일의 방향', '흔들릴 때', '지키는 습관', '지금 시기의 돈 리듬', '버는 강점', '들어오는 방식', '새는 방식', '소비와 저축', '지키는 관리', '기회', '선명한 시기', '속도를 낮출 때', '활용법'],
    keywords: [ELEMENTS[wealthElementKey].kr, strength.level, wealthPillars.length ? '원국에 재물 통로' : '운에서 열리는 통로'],
    score: Math.min(92, 55 + result.elementCounts[wealthElementKey] * 10 + strength.index * 5),
    intro: `${values.name}님에게 돈은 무작정 많이 버는 주제가 아니라 자신이 잘할 수 있는 일을 통해 수입을 만들고 지키는 태도와 맞물립니다. 특정 투자 상품이 보장된다는 뜻이 아닙니다. 버는 방식, 쓰는 방식, 기회가 왔을 때의 속도까지 생활의 장면으로 풀어 드립니다.`,
    highlight: wealthHighlight,
    episodes: [
      {
        label: '돈을 대하는 태도',
        text: wealthPillars.length
          ? composeLifeText(wealthGod.trait, `${wealthGod.choice} ${wealthGod.work}`, wealthGod.advice)
          : composeLifeText(
            `원국에서 돈을 다루는 통로가 뚜렷하지 않습니다. 큰 기회가 한 번에 열리기보다 시기마다 조금씩 선명해질 수 있습니다.`,
            `당장 큰 투자를 단정하기보다 들어오는 속도와 나가는 속도를 기록하는 습관이 먼저 도움이 됩니다.`,
            `${ELEMENTS[wealthElementKey].label}의 리듬이 강해지는 시기에 기회를 나누어 보는 편이 맞습니다.`,
          ),
        evidence: wealthPillars.length ? wealthPillars.map((p) => pillarEvidence(p)).join(' / ') : `재물을 다루는 ${ELEMENTS[wealthElementKey].kr}의 리듬`,
      },
      {
        label: '잘 맞는 일의 방향',
        text: composeLifeText(
          trait.money,
          `${moneyField(yongSin.yong)}처럼 쓰임이 분명한 일에서 들어오는 리듬과 나가는 리듬이 맞물리기 쉽습니다. 한 직업을 운명으로 고정하는 뜻은 아닙니다.`,
          '일이 재미있는지보다 쓰임이 보이는지를 기준으로 보면 돈의 흐름이 덜 흔들릴 수 있습니다.',
        ),
        evidence: `잘 맞는 일의 결 ${yongKr}`,
      },
      {
        label: '흔들릴 때',
        text: result.interactions.find((it) => it.type === '지지충' || it.type === '지지형')
          ? composeLifeText(
            '흐름이 크게 꺾이는 해에는 큰 약속과 보증을 서두르지 않는 편이 안전합니다.',
            '직장에서는 보너스가 들어와도 바로 큰 지출이 겹치기 쉽고 인간관계에서는 돈 이야기가 감정을 흔들 수 있습니다.',
            '손실이 예정되었다는 뜻이 아니라 리듬이 거칠어질 수 있으니 결정을 나누어 보는 것이 도움이 됩니다.',
          )
          : composeLifeText(
            '원국에서 크게 부딪히는 리듬은 뚜렷하지 않습니다.',
            '다만 가까운 관계의 리듬과 부딪히는 해가 오면 지출이 감정적으로 커질 수 있습니다.',
            '큰 결정은 한 번에 몰아넣지 말고 두 번에 나누는 습관이 도움이 됩니다.',
          ),
        evidence: result.interactions.filter((it) => it.type === '지지충' || it.type === '지지형').map((it) => interactionTitle(it.type)).join(' · ') || '크게 부딪히는 리듬은 뚜렷하지 않음',
      },
      {
        label: '지키는 습관',
        text: band === 'weak'
          ? composeLifeText(
            '들어오는 돈을 바로 큰 모험에 넣기보다 일부를 남기는 습관이 흐름을 지킵니다.',
            '직장에서는 성과가 보여도 몸을 거는 방식의 투자는 피로가 먼저 올 수 있습니다.',
            '레버리지처럼 생활을 담보로 하는 선택은 피하는 편이 맞습니다.',
          )
          : band === 'strong'
            ? composeLifeText(
              '움직임이 큰 운용도 가능하나 한곳에 모두 넣지는 않는 편이 낫습니다.',
              '직장이나 사업에서는 기회가 겹쳐 보여도 실물과 현금성 자산을 나누어 두면 리듬이 덜 흔들립니다.',
              '움직일 힘과 지킬 칸을 함께 두면 강점이 낭비로 바뀌지 않을 수 있습니다.',
            )
            : composeLifeText(
              '한쪽으로 몰아가는 운용보다 들어오는 속도와 나가는 속도를 맞추는 기록이 도움이 됩니다.',
              '월급날과 자동이체 날을 한눈에 보게 해 두면 감정적인 지출이 줄어들 수 있습니다.',
              '매달 같은 시간에 숫자만 확인하는 습관이 균형을 지켜 줄 수 있습니다.',
            ),
      },
      {
        label: '지금 시기의 돈 리듬',
        text: currentDaYun
          ? luckCycleReading(result.dayMasterStem, currentDaYun.gan, currentDaYun.zhi, currentDaYun.ganElement.key, currentDaYun.zhiElement.key, '대운')
          : '현재 시기의 흐름 데이터가 없어 돈의 시기를 억지로 이어 읽지 않습니다.',
        evidence: currentDaYun
          ? luckEvidence(result.dayMasterStem, currentDaYun.gan, currentDaYun.zhi, '대운')
          : undefined,
      },
      ...extraWealthEpisodes({
        band,
        wealthElement: wealthElementKey,
        yong: yongSin.yong,
        moneyTrait: trait.money,
        hasWealth: wealthPillars.length > 0,
        hasClash: Boolean(result.interactions.find((it) => it.type === '지지충' || it.type === '지지형')),
        daYun: result.daYun,
        currentIndex: result.currentDaYunIndex,
        thisYear,
      }),
    ],
    insights: [
      band === 'weak'
        ? '돈이 들어와도 몸과 관계로 새기 쉬우니 자기 리듬을 먼저 안정시키는 편이 맞습니다.'
        : band === 'strong'
          ? '돈을 움직일 힘이 있으나 과한 소모는 피하는 편이 도움이 됩니다.'
          : '돈을 무리 없이 다루되 한곳에 몰아가지 않는 것이 도움이 됩니다.',
      wealthPillars.length
        ? '원국에서 돈을 다루는 통로가 보이므로 생활의 태도를 먼저 정리하면 기회가 왔을 때 잡기 쉽습니다.'
        : '원국에서 돈의 통로가 드물면 시기가 열릴 때를 기다리며 기록을 쌓는 편이 맞습니다.',
      `${moneyField(yongSin.yong)}처럼 쓰임이 보이는 일에서 흐름이 맞물리기 쉽습니다.`,
    ],
    innerVsOuter: {
      inner: '돈을 흐름으로 느끼며 막히고 열리는 감각이 있습니다.',
      outer: '밖에서는 잘 번다 또는 잘 쓴다는 평가가 갈릴 수 있습니다.',
      gap: '내면의 흐름 감각과 밖의 숫자 평가가 다를 수 있습니다. 수입과 지출을 기록하고 매달 자신에게 의미 있는 곳에 한 번은 쓰는 시간을 두면 간격이 줄어듭니다.',
    },
    microScenario: '월급이 들어온 날 나가는 항목이 겹치면 한숨이 먼저 나옵니다. 그날 10%만이라도 남기겠다는 한 줄이 몇 년 뒤 여유를 가릅니다.',
    closing: '돈은 한 번의 대박이 아니라 들어오는 리듬과 지키는 습관이 겹치는 결과입니다. 쓰임이 보이는 일을 하고 거친 해에는 지키는 것이 이 장의 핵심입니다.',
  })

  const officerGod = officerPillars[0] ? tenGodLife(officerPillars[0].shiShenGan) : null
  const outputGod = outputPillars[0] ? tenGodLife(outputPillars[0].shiShenGan) : null

  const isCareerPriority = additional.concernAreas?.includes('이직/커리어') || additional.currentConcern === '이직/커리어'
  sections.push({
    step: 4,
    layer: isCareerPriority ? 2 : 3,
    isPriorityArea: isCareerPriority,
    title: '직장과 커리어에서 나타나는 강점',
    subtitle: '역할의 무게 · 표현의 힘 · 함께 일하기 · 지금 시기의 리듬',
    toc: ['책임과 역할', '표현과 재능', '함께 일하기', '지금 시기의 일의 리듬', '오래 가는 일의 방향', '잘하는 일', '맞는 환경', '성공의 방식', '직업 기준', '커리어 변화', '현실 조언'],
    keywords: [strengthKeyword(band), officerPillars.length ? '역할의 힘' : '역할이 시기에 열림', outputPillars.length ? '표현의 힘' : '표현이 시기에 열림'],
    score: Math.min(90, 58 + strength.index * 7),
    intro: `${values.name}님의 일은 무엇을 하느냐보다 어떤 방식으로 하느냐에서 더 잘 드러납니다. 책임의 무게와 밖으로 내보내는 재능이 어떻게 겹치는지를 살핍니다. 특정 회사나 직함을 운명으로 고정하지 않고 오래 가는 일의 조건을 생활의 언어로 풀어 드립니다.`,
    highlight: band === 'strong'
      ? '책임과 표현을 함께 감당하기 쉽습니다. 한 우물에 깊이를 둘지 여러 길을 열어 둘지가 관건입니다.'
      : band === 'weak'
        ? '역할의 무게가 갑자기 커지면 압박이 될 수 있습니다. 안정된 틀 안에서 자율을 조금씩 넓히는 편이 맞습니다.'
        : '조직과 자율 사이를 오가기 쉽습니다. 한 시기에 둘 다 최대로 쥐려 하지 않는 것이 도움이 됩니다.',
    episodes: [
      {
        label: '직장에서 맡기 쉬운 역할',
        text: officerGod
          ? composeLifeText(officerGod.trait, `${officerGod.work} ${officerGod.choice}`, officerGod.advice)
          : composeLifeText(
            '원국에서 역할과 규율의 무게가 뚜렷하지 않습니다.',
            '직장에서는 조직의 규칙이 갑자기 커지는 시기에 압박을 더 크게 느낄 수 있습니다. 평소에는 자율이 편할 수 있습니다.',
            '없는 성향을 억지로 조직형이라고 부르기보다 시기가 열릴 때 책임의 범위를 나누어 받는 편이 맞습니다.',
          ),
        evidence: officerPillars.length ? officerPillars.map((p) => pillarEvidence(p)).join(' / ') : '역할과 규칙의 무게가 원국에서 뚜렷하지 않음',
      },
      {
        label: '재능을 밖으로 내는 방식',
        text: outputGod
          ? composeLifeText(outputGod.trait, `${outputGod.work} ${outputGod.people}`, outputGod.advice)
          : composeLifeText(
            '원국에서 표현과 재능을 밖으로 내는 통로가 뚜렷하지 않습니다.',
            '직장에서는 결과물이 눈에 보이는 일이 올 때 능률이 오를 수 있고 평소에는 속으로 쌓아 두는 편이 편할 수 있습니다.',
            '특정 창작 직업을 지정하기보다 시기가 열릴 때 표현의 통로를 하나 만들어 두는 것이 도움이 됩니다.',
          ),
        evidence: outputPillars.length ? outputPillars.map((p) => pillarEvidence(p)).join(' / ') : '표현과 재능을 밖으로 내는 통로가 원국에서 뚜렷하지 않음',
      },
      {
        label: '함께 일할 때와 혼자 일할 때',
        text: result.interactions.some((it) => it.type.includes('합'))
          ? composeLifeText(
            '사람과 역할을 나누는 환경에서 힘이 나기 쉽습니다.',
            '직장에서는 소개와 협업이 기회가 되고 혼자만의 전문 일도 가능하나 사람이 빠지면 속도가 떨어질 수 있습니다.',
            '함께하는 일과 혼자 깊게 파는 일을 한 주에 나누어 두면 어느 한쪽만 정답이 아니게 됩니다.',
          )
          : composeLifeText(
            '혼자 깊이를 파는 리듬이 편할 수 있습니다.',
            '직장에서는 회의가 많은 날보다 몰입할 시간이 있는 날에 능률이 오를 수 있습니다. 네트워크형이라고 부르기보다 필요한 사람만 가까이하는 편이 맞습니다.',
            '혼자 일하는 힘을 지키되 한 달에 한 번은 결과를 바깥에 보여주는 자리가 도움이 됩니다.',
          ),
        evidence: result.interactions.filter((it) => it.type.includes('합')).map((it) => interactionTitle(it.type)).join(' · ') || '사람이 모이는 리듬이 뚜렷하지 않음',
      },
      {
        label: '지금 시기의 일의 리듬',
        text: currentDaYun
          ? luckCycleReading(result.dayMasterStem, currentDaYun.gan, currentDaYun.zhi, currentDaYun.ganElement.key, currentDaYun.zhiElement.key, '대운')
          : '현재 시기의 흐름 데이터가 없어 일의 시기를 억지로 이어 읽지 않습니다.',
        evidence: currentDaYun
          ? luckEvidence(result.dayMasterStem, currentDaYun.gan, currentDaYun.zhi, '대운')
          : undefined,
      },
      {
        label: '오래 가는 일의 방향',
        text: composeLifeText(
          `${trait.strength}을 핵심으로 두는 일이 오래 갈 수 있습니다.`,
          `${careerField(yongSin.yong)}처럼 쓰임이 맞는 분야에서 능률이 오를 수 있습니다. 한 직함을 운명으로 고정하는 뜻은 아닙니다.`,
          '강점을 쓰는 장면과 지치는 장면을 나누면 한 직함에 갇히지 않고도 오래 갈 수 있습니다.',
        ),
      },
      ...extraCareerEpisodes({
        band,
        strength: trait.strength,
        weakness: trait.weakness,
        yong: yongSin.yong,
        hasOfficer: officerPillars.length > 0,
        hasOutput: outputPillars.length > 0,
        hasHe: result.interactions.some((it) => it.type.includes('합')),
        daYun: result.daYun,
        currentIndex: result.currentDaYunIndex,
        thisYear,
      }),
    ],
    insights: [
      officerPillars.length
        ? '역할과 책임의 무게가 원국에 있어 자리가 분명할 때 힘이 나기 쉽습니다.'
        : '역할의 무게는 시기가 열릴 때 더 선명해질 수 있습니다.',
      outputPillars.length
        ? '재능을 밖으로 내는 통로가 있어 결과물이 보이는 일이 잘 맞을 수 있습니다.'
        : '표현의 힘은 시기가 열릴 때 커질 수 있습니다.',
      `${careerField(yongSin.yong)} 방향으로 깊이를 쌓는 일이 오래 갈 수 있습니다.`,
    ],
    innerVsOuter: {
      inner: '일에서 자율과 안정 사이를 끊임없이 조율합니다.',
      outer: '밖에서는 조직형 또는 독립형 중 하나로 쉽게 분류됩니다.',
      gap: '내면의 자율 욕구와 밖의 안정 기대가 부딪힐 수 있습니다. 지금 하는 일에서 자율을 조금만 늘리는 목표와 안정과 자율이 겹치는 작은 프로젝트가 간격을 줄입니다.',
    },
    microScenario: band === 'strong'
      ? '리드해 달라는 말을 들으면 속도가 먼저 납니다. 팀의 호흡을 한 박자 기다리면 리더의 결이 됩니다.'
      : band === 'weak'
        ? '리드해 달라는 말을 들으면 부담이 큽니다. 그 부담을 성장의 초대로 받고 한 줄로 수락하는 연습이 경력을 만듭니다.'
        : '리드해 달라는 말을 들으면 자리를 읽고 움직입니다. 때로는 내가 하겠다고 한 줄로 선언할 필요가 있습니다.',
    closing: '직업은 무엇을 하느냐보다 어떤 방식으로 하느냐가 중요합니다. 쓰임이 맞는 일은 에너지가 되고 반대 방향의 일은 에너지를 빼앗을 수 있습니다.',
  })

  const isLovePriority = additional.concernAreas?.includes('연애/운명의 짝') || additional.currentConcern === '연애/결혼'
  const heTypes = result.interactions.filter((it) => it.type === '지지육합' || it.type === '지지삼합')
  const chong = result.interactions.find((it) => it.type === '지지충')
  const loveStem = STEM_LOVE[result.dayMasterStemKr] ?? STEM_LOVE.갑
  const lovePartner = values.gender === 'female' ? '남자' : '여자'
  const attractEl = monthPillar?.branchElement.key ?? result.dominant.key
  const matchEl = (() => {
    const from: Record<ElementKey, ElementKey> = {
      wood: 'water',
      fire: 'wood',
      earth: 'fire',
      metal: 'earth',
      water: 'metal',
    }
    return from[result.dayMaster.key]
  })()
  const spouseEl = spouseElementKey(result, values.gender)
  const attractP = ELEMENT_PARTNER[attractEl]
  const matchP = ELEMENT_PARTNER[matchEl]
  const spouseP = ELEMENT_PARTNER[spouseEl]
  const meetEl = outputPillars[0]?.branchElement.key ?? attractEl
  const meetP = ELEMENT_PARTNER[meetEl]
  sections.push({
    step: 5,
    layer: isLovePriority ? 2 : 3,
    isPriorityArea: isLovePriority,
    title: '배우자운과 관계의 흐름',
    subtitle: '연애 성향 · 끌리는 사람과 오래 가는 사람 · 인연의 경로와 가까운 시기',
    toc: ['연애에서 중요하게 여기는 것', '끌리기 쉬운 상대', '오래 가기 좋은 상대', '나의 행동 패턴', '주의할 점', '배우자에게 기대하기 쉬운 점', '결혼 후', '가까운 시기', '인연이 들어오는 흐름', '만나는 경로', '배우자의 분위기'],
    keywords: [heTypes.length ? '정이 오래 가는 편' : '거리 조절이 필요', additional.loveStatus || '인연의 리듬'],
    score: Math.min(88, 55 + (heTypes.length ? 15 : 5) + strength.index * 4),
    intro: `${values.name}님의 배우자운은 누가 나타날지를 찍는 글이 아닙니다. 내가 어떤 사랑을 하고 어떤 사람에게 끌리며 어떤 사람과 오래 가는지를 전체 사주 안에서 이어서 봅니다.${additional.loveStatus ? ` 현재 ${additional.loveStatus} 상태를 함께 살핍니다.` : ''}`,
    highlight: `${loveStem.value} ${heTypes.length ? '한 사람에게 정이 오래 가는 모습이 나타날 수 있습니다.' : '관계가 길어지면 거리 조절이 필요할 수 있습니다.'}`,
    episodes: [
      {
        label: '연애에서 중요하게 생각하는 부분',
        text: composeLifeText(
          loveStem.value,
          `${loveStem.start} ${loveStem.express}`,
          '잘 맞는 관계는 설렘만으로 고르지 말고 이 기준이 생활에서 지켜지는지로 보면 됩니다.',
        ),
      },
      {
        label: '내가 끌리기 쉬운 상대의 성향',
        text: composeLifeText(
          `${attractP.personality}인 ${lovePartner}에게 마음이 먼저 가기 쉽습니다.`,
          `겉으로 보이는 분위기는 ${attractP.look}입니다. 대화를 나눌수록 ${attractP.talk}`,
          '끌림은 첫 장의 답입니다. 오래 가는지는 다음에서 가릅니다.',
        ),
        evidence: monthPillar ? `월주 ${monthPillar.stemKr}${monthPillar.branchKr}` : '월주 참고',
      },
      {
        label: '실제로 오래 관계를 이어가기 좋은 상대',
        text: composeLifeText(
          attractEl === matchEl
            ? `끌리는 방향과 오래 가기 좋은 방향이 비슷합니다. 그래도 초반 설렘과 세 번째 만남 이후의 편안함은 따로 보면 됩니다.`
            : `처음에는 ${attractP.personality}인 사람에게 강하게 끌릴 수 있습니다. 오래 만나면 ${matchP.personality}인 사람에게서 편안함과 신뢰가 커지는 편입니다.`,
          `${matchP.trueScene} 그 장면이 반복될 때 ${loveStem.stable}이 만들어집니다.`,
          '기질이 비슷하다고 해서 반드시 인연이라는 뜻은 아닙니다.',
        ),
        evidence: `잘 맞는 일의 결 ${yongKr}`,
      },
      {
        label: '연애할 때 나타나는 나의 행동 패턴',
        text: composeLifeText(
          loveStem.pattern,
          loveStem.deepen,
          '좋아하는 마음을 한 가지 행동으로만 표현하지 말고 상대가 편한 속도인지를 한 번 물으면 오해가 줄어듭니다.',
        ),
      },
      {
        label: '관계에서 내가 주의해야 할 부분',
        text: chong
          ? composeLifeText(
            '가까워질수록 같은 주제로 부딪히는 리듬이 반복될 수 있습니다.',
            loveStem.hurt,
            '이것이 운명적 이별이라는 뜻은 아닙니다. 마찰이 커질 때는 거리를 조금 두는 것이 관계를 지키는 방법이 될 수 있습니다.',
          )
          : composeLifeText(
            loveStem.caution,
            loveStem.hurt,
            '참은 서운함을 한 번에 터뜨리지 말고 작은 단위로 말하면 관계가 덜 흔들립니다.',
          ),
        evidence: chong ? interactionTitle(chong.type) : '크게 부딪히는 리듬은 뚜렷하지 않음',
      },
      {
        label: '배우자에게 기대하기 쉬운 부분',
        text: composeLifeText(
          loveStem.expect,
          '기대는 잘못된 것이 아닙니다. 말하지 않은 기대가 실망이 됩니다.',
          '이번 관계에서 꼭 받고 싶은 것 하나를 문장으로 만들어 두면 싸움이 줄어듭니다.',
        ),
      },
      {
        label: '결혼 후 관계에서 나타날 수 있는 특징',
        text: composeLifeText(
          loveStem.married,
          `생활에서 잘 맞는 부분은 ${matchP.living} 부딪히기 쉬운 부분은 ${spouseP.clash}입니다.`,
          '연애의 설렘과 결혼 후의 생활을 한 기준으로 보지 않는 편이 집을 편하게 합니다.',
        ),
      },
      {
        label: '가까운 시기의 연애·결혼 흐름',
        text: (() => {
          const yongIdx = result.daYun.findIndex((dy) => dy.zhiElement.key === yongSin.yong || dy.ganElement.key === yongSin.yong)
          if (yongIdx >= 0) {
            const yongDaYun = result.daYun[yongIdx]
            const isPast = yongIdx < result.currentDaYunIndex
            if (isPast) {
              const nextYongIdx = result.daYun.findIndex((dy, i) => i > result.currentDaYunIndex && (dy.zhiElement.key === yongSin.yong || dy.ganElement.key === yongSin.yong))
              if (nextYongIdx >= 0) {
                const next = result.daYun[nextYongIdx]
                return composeLifeText(
                  `앞으로 ${next.startYear}~${next.endYear}년 무렵에 관계가 움직이기 쉬운 창이 열릴 수 있습니다.`,
                  '만남과 대화의 속도가 빨라질 수 있고 중요한 약속을 서두르면 마음이 앞설 수 있습니다.',
                  '혼인이 반드시 성사된다는 뜻은 아닙니다. 창이 열릴 때 만남을 늘리는 편이 억지로 결론을 내는 것보다 맞습니다.',
                )
              }
              return composeLifeText(
                '이미 지난 시기에 관계가 움직이기 쉬운 흐름이 있었습니다.',
                '과거를 미래의 인연 시기로 제시하지 않습니다. 지금의 관계 리듬을 먼저 살피는 편이 맞습니다.',
                '현재 시기를 기준으로 가까워질지 거리를 둘지를 나누어 보면 도움이 됩니다.',
              )
            }
            return composeLifeText(
              `${yongDaYun.startYear}~${yongDaYun.endYear}년 무렵은 관계가 움직이기 쉬운 창입니다.${yongIdx === result.currentDaYunIndex ? ' 지금 이 흐름 속에 계십니다.' : ''}`,
              '만남과 대화의 속도가 빨라질 수 있습니다. 직장이나 모임에서 사람이 늘어나도 모든 관계가 정답은 아닙니다.',
              '기준이 맞는 사람인지를 한 박자 확인하고 다가가는 편이 도움이 됩니다.',
            )
          }
          return composeLifeText(
            '앞으로의 큰 흐름에서 관계가 특별히 열리기 쉬운 창이 뚜렷하지 않습니다.',
            '없는 시기를 만들어 적령기를 지정하지 않습니다. 지금의 생활 리듬 안에서 만남을 조금씩 여는 편이 맞습니다.',
            '인연만 기다리기보다 스스로 잘 맞는 리듬을 키우는 것이 도움이 됩니다.',
          )
        })(),
      },
      {
        label: '관계가 깊어지기 쉬운 해',
        text: (() => {
          const marriageYears: string[] = []
          for (const dy of result.daYun) {
            for (const ln of dy.liuNian) {
              if (ln.year < thisYear) continue
              const lnZhi = ln.ganZhi[1]
              const hasHe = result.pillars.some((p) => {
                const branchHeMap: Record<string, string[]> = { 子: ['丑'], 丑: ['子'], 寅: ['亥'], 卯: ['戌'], 辰: ['酉'], 巳: ['申'], 午: ['未'], 未: ['午'], 申: ['巳'], 酉: ['辰'], 戌: ['卯'], 亥: ['寅'] }
                return branchHeMap[p.branchHanja]?.includes(lnZhi)
              })
              const hasSanHe = result.pillars.some((p) => {
                const sanHeMap: Record<string, string[]> = { 寅: ['午', '戌'], 午: ['寅', '戌'], 戌: ['寅', '午'], 申: ['子', '辰'], 子: ['申', '辰'], 辰: ['申', '子'], 巳: ['酉', '丑'], 酉: ['巳', '丑'], 丑: ['巳', '酉'], 亥: ['卯', '未'], 卯: ['亥', '未'], 未: ['亥', '卯'] }
                return sanHeMap[p.branchHanja]?.includes(lnZhi)
              })
              const isAdult = ln.age >= 22 && ln.age <= 55
              if (isAdult && (hasHe || hasSanHe)) {
                marriageYears.push(`${ln.year}년(${ln.age}세 · ${luckKr(ln.ganZhi)})`)
              }
            }
          }
          if (marriageYears.length === 0) {
            return composeLifeText(
              `올해(${thisYear}) 이후 관계가 특별히 맞물리기 쉬운 해가 뚜렷하지 않습니다.`,
              '과거 연도를 미래의 인연 시기로 제시하지 않습니다. 지금의 생활 리듬을 관계의 속도로 보는 편이 맞습니다.',
              '창이 보이지 않아도 매주 사람을 만나는 작은 습관이 도움이 될 수 있습니다.',
            )
          }
          const topYears = marriageYears.slice(0, 5)
          return composeLifeText(
            `올해 이후 관계가 깊어지거나 정리되는 리듬이 커질 수 있는 해는 ${topYears.join(' · ')}${marriageYears.length > 5 ? ' 등' : ''}입니다.`,
            '직장이나 연애에서 사람과 약속이 겹치기 쉬운 해입니다. 혼인이나 약혼이 정해진 것은 아닙니다.',
            '그 해에는 관계를 돌보되 중요한 결정은 한 박자 쉬고 확인하는 편이 도움이 됩니다.',
          )
        })(),
      },
      {
        label: '배우자를 만나는 경로에 대한 해석',
        text: composeLifeText(
          meetP.paths,
          `한 장소를 근거 없이 단정하지는 않습니다. ${meetP.meet}처럼 말이 오가거나 자주 마주치는 자리에서 인연이 열리기 쉽습니다.`,
          '이미 알던 사람과 환경이 바뀌며 관계가 달라지는 경우도 있습니다.',
        ),
      },
      {
        label: '배우자의 전반적인 분위기와 성향',
        text: composeLifeText(
          `사주에서 읽히는 분위기는 ${spouseP.look}입니다. 성격은 ${spouseP.personality}입니다.`,
          `${spouseP.jobs}처럼 비슷한 업무 환경과 인연이 있을 가능성이 있습니다. 반드시 그 직업이라는 뜻은 아닙니다.`,
          '아래 이미지는 그 분위기를 눈으로 떠올리기 쉽게 보여 주는 맛보기입니다. 실제 미래 배우자의 얼굴이 아닙니다.',
        ),
      },
    ],
    insights: [
      '가까운 관계의 성향을 중심으로 현실 과제와 약속의 무게를 함께 살핍니다.',
      '이미 지난 시기는 과거로만 두고 앞으로의 창과 섞지 않습니다.',
      '관계가 움직이기 쉬운 해도 가능성이며 혼인 확정이 아닙니다.',
    ],
    innerVsOuter: {
      inner: '주고 싶은 것과 받고 싶은 것 사이의 간격이 관계 패턴을 만듭니다.',
      outer: '밖에서는 주는 사람 또는 받는 사람으로 쉽게 읽힙니다.',
      gap: '내면의 욕구와 밖의 역할이 다르면 충족감이 떨어집니다. 원하는 것을 한 가지씩 말로 전하고 매주 관계 대화 시간을 두면 간격이 줄어듭니다.',
    },
    microScenario: additional.loveStatus === '썸·애매한 관계'
      ? '연락은 있으나 이름이 없는 관계입니다. 사람이 모이기 쉬운 해에는 깊어질 수 있고 부딪히기 쉬운 해에는 억지로 결론을 내지 않는 편이 낫습니다.'
      : additional.loveStatus === '재회 고민'
        ? '헤어진 사람을 다시 만날까 고민 중입니다. 부딪히는 리듬이 겹치는 해의 재회는 같은 속도가 반복되기 쉽습니다.'
        : additional.loveStatus === '이혼·사별'
          ? '관계의 상실 뒤에는 배움과 지원의 리듬이나 사람이 모이는 리듬이 열리는 시기에 마음이 다시 열리기 쉽습니다. 그 전에는 자기 리듬을 회복하는 것이 우선입니다.'
          : additional.loveStatus === '복잡한 애증 관계'
            ? '끊어지지도 깊어지지도 않는 관계입니다. 가까운 관계의 리듬이 부딪히면 이 애매함이 반복될 수 있습니다. 정리의 리듬을 기다리는 편이 억지 결정보다 낫습니다.'
            : '첫 만남에서 상대의 말을 듣는지 다음 할 말만 준비하는지가 호흡을 가릅니다.',
    closing: '연애는 누구를 만나느냐보다 내가 어떤 방식으로 만나느냐가 결과를 정합니다. 끌리는 사람과 오래 가기 좋은 사람을 구분하면 현실의 관계를 더 잘 고를 수 있습니다.',
  })

  const isRelationPriority = additional.concernAreas?.includes('인간관계') || additional.currentConcern === '가족관계'
  sections.push({
    step: 6,
    layer: isRelationPriority ? 2 : 3,
    isPriorityArea: isRelationPriority,
    title: '어린 시절과 가족에서 나타나는 성향',
    subtitle: '가정에서 익은 기준 · 성장기의 협력 · 모일 때와 부딪힐 때',
    toc: ['어린 시절과 가족 환경', '성장기와 가까운 또래', '사람이 모일 때', '주의하면 좋은 패턴'],
    keywords: [heTypes.length ? '정이 모이는 편' : '스스로 찾아가는 편'],
    score: Math.min(85, 58 + (heTypes.length ? 12 : 0) + strength.index * 4),
    intro: `${values.name}님의 가족 이야기는 어린 시절의 분위기와 성장기의 습관으로 풀어 드립니다. 어린 시절의 구체적 사건을 사실처럼 쓰지 않고 성향으로 살핍니다.`,
    highlight: shiShenKind(yearPillar.shiShenGan) === 'peer'
      ? '가까운 혈연과 자원이 겹치는 장면에서는 경계를 분명히 하는 편이 관계를 지킬 수 있습니다.'
      : yearLife.text.split('\n\n')[0],
    episodes: [
      {
        label: '어린 시절과 가족 환경에서 나타나는 성향',
        text: yearLife.text,
        evidence: yearLife.evidence,
      },
      {
        label: '성장기와 가까운 또래를 대하는 방식',
        text: monthLife.text,
        evidence: monthLife.evidence,
      },
      {
        label: '사람이 모일 때',
        text: heTypes.length
          ? interactionLife(heTypes[0]).text
          : composeLifeText(
            '인연은 스스로 찾아가는 리듬에 가까울 수 있습니다.',
            '가족 모임보다 스스로 고른 자리에서 숨이 트일 수 있습니다. 귀인이 직업을 정해 준다는 뜻은 아닙니다.',
            '잘 맞는 방향의 모임을 한 달에 한 번이라도 열어 두면 관계가 고립으로 바뀌지 않을 수 있습니다.',
          ),
        evidence: heTypes.length ? heTypes.map((it) => interactionTitle(it.type)).join(' / ') : '사람이 모이는 리듬이 뚜렷하지 않음',
      },
      {
        label: '주의하면 좋은 패턴',
        text: chong
          ? interactionLife(chong).text
          : composeLifeText(
            '크게 부딪히는 리듬은 뚜렷하지 않습니다.',
            '다만 금전이 얽히는 약속에서는 한 번 더 살펴보는 편이 관계를 지킵니다.',
            '부탁이 반복되면 선을 말로 남기는 것이 거절보다 관계를 지키는 방법이 될 수 있습니다.',
          ),
        evidence: chong ? interactionTitle(chong.type) : '크게 부딪히는 리듬은 뚜렷하지 않음',
      },
    ],
    insights: [
      '어린 시절의 분위기와 성장기의 습관을 성향으로 살핍니다. 특정 사건을 사실처럼 쓰지 않습니다.',
      '사람이 모이는 리듬과 부딪히는 리듬은 계산된 관계만 사용합니다.',
      '가족 짐은 경향이며 반드시 경제적 희생이 일어난다는 뜻이 아닙니다.',
    ],
    innerVsOuter: {
      inner: '책임감과 놓아 주고 싶은 마음 사이에서 선을 찾습니다.',
      outer: '밖에서는 헌신하는 사람으로 보이기 쉽습니다.',
      gap: '겉의 헌신과 속의 경계가 오래 어긋나면 번아웃이 옵니다. 할 수 있는 것과 할 수 없는 것을 나누어 전하고 한 달에 하루는 온전히 자신의 시간을 두세요.',
    },
    microScenario: shiShenKind(yearPillar.shiShenGan) === 'peer'
      ? '가족이 돈을 부탁하면 거절이 어렵습니다. 한 번의 예외가 패턴이 되지 않게 선을 말로 남기는 것이 관계를 지킵니다.'
      : '가족이 돈을 부탁하면 상황을 헤아린 뒤 결정합니다. 그 신중함이 건강한 경계입니다.',
    closing: '인간관계는 조화로 열리고 긴장으로 닫힐 수 있습니다. 잘 맞는 사람을 가까이 하고 마찰이 커지는 해에는 거리를 두는 것이 지혜입니다.',
  })

  const isHealthPriority = additional.concernAreas?.includes('건강') || additional.currentConcern === '휴식/방향성'
  sections.push({
    step: 7,
    layer: isHealthPriority ? 2 : 3,
    isPriorityArea: isHealthPriority,
    title: '몸과 생활 리듬에서 주의하면 좋은 점',
    subtitle: '지치기 쉬운 신호 · 거친 해 · 쉬는 습관',
    toc: ['지치기 쉬운 리듬', '흐름이 거칠 때', '생활 습관', '지금 시기의 휴식', '무리하기 쉬운 상황', '스트레스 패턴', '휴식 습관'],
    keywords: [weakKr + ' 리듬', '휴식', '무리하지 않기'],
    score: Math.max(45, 80 - (result.elementCounts[result.weakest.key] === 0 ? 25 : 10)),
    intro: `${values.name}님은 지칠 때 ${weakKr}의 리듬이 생활에서 먼저 신호가 오기 쉽습니다. 특정 질환이나 사고를 예고하지 않습니다. 무리하기 쉬운 패턴, 스트레스가 쌓이는 방식, 휴식과 습관, 속도를 낮추면 좋은 시기까지 일상에서 바로 쓸 수 있게 풀어 드립니다.`,
    highlight: `${weakKr}의 리듬이 상대적으로 적습니다. 특정 병이 생긴다는 뜻이 아니라 쉬고 물 마시고 잠을 지키는 생활이 더 도움이 될 수 있다는 뜻입니다.`,
    episodes: [
      {
        label: '지치기 쉬운 리듬',
        text: composeLifeText(
          `${withIGa(weakKr)} 적어 그 리듬이 담당하는 생활이 쉽게 흔들릴 수 있습니다.`,
          `전통적으로 ${withGwaWa(HEALTH_PARTS[result.weakest.key])} 연결해 보기도 하나 이것은 참고일 뿐 진단이 아닙니다. 직장에서는 야근이 겹치면 회복이 느려질 수 있습니다.`,
          '불편함이 반복되면 전문가의 검진을 받는 것이 사주 문장보다 앞섭니다.',
        ),
        evidence: `적은 오행 ${weakKr}`,
      },
      {
        label: '흐름이 거칠 때',
        text: result.interactions.find((it) => it.type === '지지형' || it.type === '지지충')
          ? composeLifeText(
            '흐름이 거친 해에는 무리한 일정과 위험한 현장을 피하는 편이 좋습니다.',
            '직장에서는 일정이 겹치면 몸이 먼저 신호를 보내고 인간관계에서는 예민함이 커질 수 있습니다.',
            '사고나 수술이 정해졌다는 뜻이 아닙니다. 속도를 낮추는 것이 도움이 됩니다.',
          )
          : composeLifeText(
            '크게 거친 리듬은 뚜렷하지 않습니다.',
            '가까운 관계의 리듬과 부딪히는 해가 오면 잠을 더 지키고 일정을 줄이는 편이 맞습니다.',
            '신호가 반복되면 한 가지 약속을 줄이는 것이 도움이 됩니다.',
          ),
        evidence: result.interactions.filter((it) => it.type === '지지형' || it.type === '지지충').map((it) => interactionTitle(it.type)).join(' · ') || '크게 거친 리듬은 뚜렷하지 않음',
      },
      {
        label: '생활에서 바로 쓸 수 있는 습관',
        text: composeLifeText(
          `지칠 때의 신호는 ${healthWarning(result.weakest.key)}처럼 일상에서 먼저 느껴질 수 있습니다.`,
          `신호가 반복되면 일정을 줄이고 쉽니다. ${HEALTH_ACTIONS[result.weakest.key]}`,
          '버티는 중이면 오늘 할 일에서 한 가지만 빼는 것이 도움이 됩니다.',
        ),
      },
      {
        label: '지금 시기의 휴식',
        text: currentDaYun
          ? composeLifeText(
            currentDaYun.zhi === dayPillar.branchHanja
              ? '자기 리듬이 과장되기 쉬운 시기라 휴식을 더 두는 편이 맞습니다.'
              : `부족한 ${weakKr}의 리듬을 생활에서 보충하는 시기로 볼 수 있습니다.`,
            '직장에서는 성과가 보여도 수면을 깎으면 다음 날이 무너질 수 있습니다.',
            '수술이나 사고를 이 시기로 예고하지 않습니다. 잠을 지키는 것이 가장 현실적인 도움입니다.',
          )
          : '현재 시기의 흐름 데이터가 없어 건강 시기를 억지로 이어 읽지 않습니다.',
        evidence: currentDaYun
          ? luckEvidence(result.dayMasterStem, currentDaYun.gan, currentDaYun.zhi, '대운')
          : undefined,
      },
      ...extraHealthEpisodes({
        weakKr,
        warning: healthWarning(result.weakest.key),
        action: HEALTH_ACTIONS[result.weakest.key],
        hasClash: Boolean(result.interactions.find((it) => it.type === '지지형' || it.type === '지지충')),
        band,
      }),
    ],
    insights: [
      `건강 장은 부족한 ${weakKr}과 거칠어지기 쉬운 리듬을 생활로만 읽습니다. 병명을 정하지 않습니다.`,
      `질환 사고 수술의 예고 문장은 쓰지 않습니다.`,
      `신호가 반복되면 사주보다 휴식과 전문가 상담이 먼저입니다.`,
    ],
    innerVsOuter: {
      inner: '몸의 신호를 믿는 감각이 있으나 바쁠 때는 무시하기 쉽습니다.',
      outer: '밖에서는 잘 버티는 사람으로 보이기 쉽습니다.',
      gap: '겉은 건강해 보여도 속이 버티기만 하면 에너지가 깎입니다. 매일 잠시 몸의 신호를 점검하고 버티는 중이면 일정에서 한 가지를 줄이세요.',
    },
    microScenario: '새벽까지 일하고 커피로 아침을 열면 약한 오행의 결에서 먼저 신호가 옵니다. 그 신호를 무시하지 않는 것이 운을 담는 그릇을 지키는 일입니다.',
    closing: '건강은 운을 담는 그릇입니다. 그릇이 얇아지면 좋은 시기도 버티기 어렵습니다. 부족한 리듬을 지키는 일이 곧 흐름을 지키는 일입니다.',
  })

  const daYunDetails = result.daYun.slice(result.currentDaYunIndex, result.currentDaYunIndex + 3)
  const importantYears = currentDaYun?.liuNian.filter((ln) => ln.year >= thisYear).slice(0, 8) ?? []
  const currentMonthYun = result.currentLiuYue.find((ly) => ly.month === thisMonth)

  sections.push({
    step: 8,
    layer: 1,
    title: '지금 시기와 앞으로의 흐름',
    subtitle: '지나온 무대 · 지금 10년 · 올해의 리듬 · 재물 연애 커리어와 잇는 시기',
    toc: [
      '인생 전체의 큰 흐름',
      '지나온 무대',
      ...daYunDetails.map((d) => `${d.startAge}~${d.endAge}세의 무대`),
      ...importantYears.map((y) => `${y.year}년`),
      '재물과 잇는 시기',
      '연애와 잇는 시기',
      '커리어와 잇는 시기',
      '바로 쓸 수 있는 습관',
    ],
    keywords: ['지금 10년의 흐름', '올해의 리듬', '작은 습관'],
    score: Math.min(90, 60 + (currentDaYun ? 5 : 0) + strength.index * 5),
    intro: `지금은 ${currentDaYun ? `${currentDaYun.startAge}~${currentDaYun.endAge}세 무렵의 큰 무대` : '확인된 시기'}를 지나고 있습니다. 10년 단위의 흐름은 성격이 바뀌는 것이 아니라 잘 쓰는 장면이 달라지는 시기입니다.`,
    highlight: currentDaYun
      ? luckCycleReading(result.dayMasterStem, currentDaYun.gan, currentDaYun.zhi, currentDaYun.ganElement.key, currentDaYun.zhiElement.key, '대운')
      : '현재 시기의 흐름 데이터가 없습니다.',
    episodes: [
      ...extraLuckEpisodes({
        daYun: result.daYun,
        currentIndex: result.currentDaYunIndex,
        thisYear,
        wealthElement: wealthElementKey,
        yong: yongSin.yong,
        dayStem: result.dayMasterStem,
        reading: (gan, zhi, ganEl, zhiEl, kind) => luckCycleReading(result.dayMasterStem, gan, zhi, ganEl, zhiEl, kind),
      }),
      ...daYunDetails.map((d) => ({
        label: `${d.startAge}~${d.endAge}세의 10년 무대 (${d.startYear}~${d.endYear}년)${d.index === result.currentDaYunIndex ? ' [현재]' : ''}`,
        text: `${luckCycleReading(result.dayMasterStem, d.gan, d.zhi, d.ganElement.key, d.zhiElement.key, '대운')}${d.index === result.currentDaYunIndex ? '\n\n지금 이 흐름 속에 계십니다.' : ''}${isMinorStage(d.startAge) ? '\n\n아직 미성년 구간이면 학업과 정서 건강의 리듬이 중심입니다. 성인의 혼인 직업 재물을 이 시기에 억지로 얹지 않습니다.' : `\n\n${d.startYear}년 전후와 ${d.endYear}년 전후는 속도가 바뀌는 참고점입니다. 공동 투자나 이직 혼인을 이 한 줄로 확정하지 않습니다.`}`,
        evidence: luckEvidence(result.dayMasterStem, d.gan, d.zhi, '대운'),
      })),
      ...importantYears.map((y, i) => {
        const gan = y.ganZhi[0]
        const zhi = y.ganZhi[1]
        const ganEl = STEM_ELEMENT_MAP[gan] ?? 'earth'
        const zhiEl = BRANCH_ELEMENT_MAP[zhi] ?? 'earth'
        return {
          label: `${y.year}년 ${y.age}세${y.year === currentLiuNian?.year ? ' (올해)' : ''}`,
          text: `${luckCycleReading(result.dayMasterStem, gan, zhi, ganEl, zhiEl, '연운')}\n\n이 해의 변화는 재물에서는 숫자와 약속으로 연애에서는 대화의 속도로 일에서는 역할의 범위로 나타날 수 있습니다. 한 해가 인생을 뒤집는다는 뜻은 아닙니다.${i === 0 ? '\n\n이 큰 흐름 안에서 앞쪽에 놓인 해라 선택의 무게가 오래 남을 수 있습니다.' : ''}`,
          evidence: luckEvidence(result.dayMasterStem, gan, zhi, '연운'),
        }
      }),
      ...(currentMonthYun
        ? [{
            label: `올해 ${currentMonthYun.month}월의 짧은 리듬`,
            text: `${luckCycleReading(result.dayMasterStem, currentMonthYun.ganZhi[0], currentMonthYun.ganZhi[1], STEM_ELEMENT_MAP[currentMonthYun.ganZhi[0]] ?? 'earth', BRANCH_ELEMENT_MAP[currentMonthYun.ganZhi[1]] ?? 'earth', '월운')}\n\n한 달의 사건으로 확대하지 않습니다. 이번 달의 속도와 쉬는 날만 조절하면 충분합니다.`,
            evidence: luckEvidence(result.dayMasterStem, currentMonthYun.ganZhi[0], currentMonthYun.ganZhi[1], '월운'),
          }]
        : []),
      {
        label: '바로 쓸 수 있는 습관',
        text: composeLifeText(
          '큰 한 방보다 매일의 작은 선택이 흐름을 지킵니다.',
          `1) ${SOLUTION_ACTIONS[yongSin.yong]} 2) ${HEALTH_ACTIONS[result.weakest.key].split(',')[0]} 3) ${SOLUTION_PLACES[yongSin.yong].split('과')[0]}에서 주 1회 시간을 보내기 4) 잘 맞는 색과 공간을 일상에 조금 두기 5) 밤 11시 이전 수면 6) ${SOLUTION_PEOPLE[yongSin.yong]} 사람과 월 1회 이상 만나기`,
          '한 번에 다 하려 하지 말고 이번 주에 하나만 고르면 충분합니다.',
        ),
        evidence: `잘 맞는 일의 결 ${yongKr} · 적은 결 ${weakKr}`,
      },
    ],
    insights: [
      '지금 10년의 무대와 올해의 리듬을 생활의 속도로 살핍니다.',
      '올해 이후의 해만 앞으로의 참고로 제시합니다.',
      '흐름을 여는 일은 큰 한 방이 아니라 매일의 작은 선택입니다.',
    ],
    innerVsOuter: {
      inner: '10년의 흐름을 의식하면 시대의 결을 읽는 감각이 생깁니다.',
      outer: '밖에서는 운을 타는 사람 또는 만드는 사람으로 읽힙니다.',
      gap: '흐름은 읽히는데 결과는 늦게 오면 기다림이 힘듭니다. 10년을 1년 목표로 나누고 분기마다 점검하면 간격이 줄어듭니다.',
    },
    microScenario: '대운이 바뀌는 해에 관심사가 달라진 적이 있다면 성격이 무너진 것이 아니라 무대의 글자가 바뀐 것일 수 있습니다. 이전 방식만 고집하면 새 글자를 타기 어렵습니다.',
    closing: `${values.name}님 사주는 이렇게 살라는 명령이 아니라 이런 방식으로 살면 길이 열리기 쉽다는 지도입니다. 흐름은 아는 사람에게 읽히고 지키는 사람에게 남습니다.`,
  })

  const peerPillars = pillarsByKind(result, 'peer')
  const peerGod = peerPillars[0] ? tenGodLife(peerPillars[0].shiShenGan) : tenGodLife('비견')
  const workOfficer = officerGod ?? tenGodLife('정관')
  const workOutput = outputGod ?? tenGodLife('식신')
  sections.push(buildWorkplaceSection({
    name: values.name,
    band,
    monthText: monthLife.text,
    officerText: workOfficer.work,
    peerText: peerGod.people,
    outputText: workOutput.work,
    hasOfficer: officerPillars.length > 0,
    hasPeer: peerPillars.length > 0,
    hasOutput: outputPillars.length > 0,
    hasHe: result.interactions.some((it) => it.type.includes('합')),
    hasChong: Boolean(result.interactions.find((it) => it.type.includes('충'))),
    strength: trait.strength,
    weakness: trait.weakness,
  }))

  const interactions = result.interactions
  sections.push({
    step: 9,
    layer: 1,
    title: '주의하면 좋은 삶의 패턴',
    subtitle: '모일 때와 부딪힐 때 · 생활에서 쓰는 방법',
    toc: interactions.length > 0 ? interactions.map((it) => interactionTitle(it.type)) : ['크게 흔들리지 않는 편'],
    keywords: interactions.length > 0 ? interactions.slice(0, 3).map((it) => interactionTitle(it.type)) : ['안정적인 리듬'],
    score: interactions.length > 0 ? Math.min(85, 60 + interactions.length * 5) : 70,
    intro: `계산된 관계만 생활의 패턴으로 풀어 드립니다. 없는 긴장 신호를 만들어 붙이지 않습니다.`,
    highlight: interactions.length > 0
      ? '사람과 일이 맞물리거나 부딪히는 리듬이 원국에 있습니다. 잘못이 아니라 속도가 다른 힘이 한 자리에 모일 때 생기는 패턴입니다.'
      : '크게 맞물리거나 부딪히는 리듬이 뚜렷하지 않아 흐름이 비교적 단순할 수 있습니다. 해가 바뀌어 긴장이 오면 그해 일정만 조금 줄이면 됩니다.',
    episodes: interactions.length > 0
      ? interactions.map((it) => ({
          label: interactionTitle(it.type),
          text: interactionLife(it).text,
          evidence: interactionLife(it).evidence,
        }))
      : [{
          label: '크게 흔들리지 않는 편',
          text: composeLifeText(
            '중심이 쉽게 흔들리지 않는 편입니다.',
            '직장과 관계에서 갑작스러운 충돌보다 일정한 리듬이 편할 수 있습니다. 긴장이 오는 해에는 해당 해의 일정만 조금 줄이면 됩니다.',
            '안정이 무덤덤함이 되지 않도록 변화를 작은 단위로 열어 두는 것이 도움이 됩니다.',
          ),
        }],
    insights: [
      '계산된 관계만 생활 패턴으로 살핍니다.',
      '부딪히는 해에는 큰 이동과 약속을 나누고 모이는 해에는 관계를 돌봅니다.',
    ],
    innerVsOuter: {
      inner: '반복되는 삶의 결을 글자의 만남으로 읽으려는 감각이 있습니다.',
      outer: '밖에서는 같은 일을 반복하는 사람 또는 배우는 사람으로 읽힙니다.',
      gap: '패턴은 보이는데 행동이 안 바뀌면 답답합니다. 읽어 낸 패턴으로 매주 작은 실험을 하고 결과를 적으면 간격이 줄어듭니다.',
    },
    microScenario: '가까울수록 마찰이 커질 때가 있습니다. 잘못이 아니라 속도가 다른 힘이 한 자리에 모이는 리듬입니다. 그 해에는 거리를 두는 것이 대응입니다.',
    closing: '모이고 부딪히는 리듬은 고정된 운명이 아니라 주의 신호입니다. 오는 시기를 알면 대응이 달라집니다.',
  })

  return {
    emotionalHook: emotionalHook(result.dayMasterStem, result.dayMaster.key),
    sections,
  }
}

function dmRatio(result: SajuResult): number {
  const dmCount = result.elementCounts[result.dayMaster.key]
  const totalCount = Object.values(result.elementCounts).reduce((a, b) => a + b, 0)
  return totalCount > 0 ? dmCount / totalCount : 0.25
}

export type ChapterGuideCopy = { intro: string; closing: string }

export function buildChapterGuides(
  values: SajuFormValues,
  result: SajuResult,
): Record<'self' | 'wealth' | 'love' | 'career' | 'work' | 'health' | 'luck' | 'summary', ChapterGuideCopy> {
  const strength = judgeStrength(result)
  const band = strengthBand(strength)
  const weakKr = result.weakest.label

  return {
    self: {
      intro: band === 'strong'
        ? '다른 사람이 같은 길을 가도 내가 납득한 뒤에 움직이는 편이에요. 그 기준이 선명할수록 선택이 오래 가요.'
        : band === 'weak'
          ? '혼자 밀어붙이기보다 정보와 지지가 있을 때 실수가 줄어드는 편이에요. 도움을 받는 것은 약점이 아니라 잘 쓰는 방식이에요.'
          : '자리를 읽고 속도를 바꾸는 힘이 있어요. 큰 결정 앞에서만 기준을 한 줄로 정해 두면 미루기가 줄어들어요.',
      closing: '큰 그림은 여기까지예요. 돈이 들어오는 방식보다 남는 방식이 먼저일 수 있어요.',
    },
    wealth: {
      intro: band === 'strong'
        ? '기회가 보이면 판을 키우고 싶어지는 마음이 먼저 올 수 있어요. 그래서 많이 버는 장면보다 번 돈이 실제로 남는 칸을 만드는 일이 더 중요해요.'
        : band === 'weak'
          ? '한 번에 크게 벌기보다 반복되는 수입이 보여야 마음이 놓이는 편이에요. 지키는 습관이 여유를 갈라요.'
          : '들어오는 속도와 나가는 속도를 맞춰 가려는 편이에요. 급하게 판을 키우기보다 쓰임이 보이는 일을 고를 때 돈이 남아요.',
      closing: '숫자의 리듬은 여기까지예요. 가까운 사람 앞에서는 판단의 속도가 달라질 수 있어요.',
    },
    love: {
      intro: band === 'strong'
        ? '가까운 사람에게는 내 기준이 먼저 나가기 쉬워요. 좋아하는 마음만으로 가까워지기보다 내가 편하게 나 자신으로 있을 수 있는 사람인지를 먼저 보게 돼요.'
        : band === 'weak'
          ? '가까운 관계에서는 든든한 사람에게 기대고 싶어질 수 있어요. 그 사람이 흔들리면 마음도 같이 흔들릴 수 있으니 내 칸을 따로 두는 것이 좋아요.'
          : '관계는 누구를 만나느냐보다 어떤 속도로 가까워지느냐에서 갈려요. 끌리는 사람과 오래 가기 좋은 사람은 다를 수 있어요.',
      closing: '인연의 온도는 여기까지예요. 일에서는 그 기준이 강점으로 바뀔 수 있어요.',
    },
    career: {
      intro: band === 'strong'
        ? '무조건 빠르게 움직인다기보다 스스로 납득한 방향이 정해졌을 때 오래 밀고 가는 힘이 있는 편이에요.'
        : band === 'weak'
          ? '갑작스러운 홀로 결정보다 역할과 정보가 보일 때 능력이 살아나요. 안정된 틀 안에서 자율을 넓히는 쪽이 맞아요.'
          : '조직과 자율 사이를 오가기 쉬워요. 한 시기에 둘 다 최대로 쥐려 하지 않는 것이 오래 가는 길이에요.',
      closing: '일의 방향은 여기까지예요. 같은 일도 누구와 하느냐에 따라 숨이 달라져요.',
    },
    work: {
      intro: band === 'strong'
        ? '조직 안에서는 이유를 알고 나면 속도가 붙어요. 지시만 있고 설명이 없으면 답답함이 먼저 올 수 있어요.'
        : '조직 안에서는 내 속도와 팀의 속도를 번역하는 일이 먼저예요. 맞추기만 하면 숨이 막히고 밀어붙이기만 하면 마찰이 나요.',
      closing: '사람 사이의 거리는 여기까지예요. 몸이 먼저 보내는 신호도 일의 일부예요.',
    },
    health: {
      intro: `지칠 때는 ${weakKr} 리듬이 약한 쪽에서 신호가 먼저 오기 쉬워요. 버티기보다 잠과 식사 그리고 쉬는 날을 일정에 넣는 편이 오래 가요.`,
      closing: '생활의 리듬은 여기까지예요. 시기가 바뀌면 잘 쓰는 장면도 달라져요.',
    },
    luck: {
      intro: '10년의 무대가 바뀐다고 성격이 바뀌는 것은 아니에요. 잘 쓰는 장면이 달라질 뿐이에요.',
      closing: '시기의 지도는 여기까지예요. 앞에서 본 결을 한 방향으로 모아 두면 선택이 가벼워져요.',
    },
    summary: {
      intro: `${values.name}님의 성향과 돈과 관계와 일이 한 사람의 속도로 이어질 때 리포트가 완성돼요. 아래는 생활에서 바로 쓸 방향이에요.`,
      closing: '',
    },
  }
}

export function generateIntegratedSolution(
  values: SajuFormValues,
  result: SajuResult
): IntegratedSolution {
  const yongSin = findYongSin(result)
  const yongKey = yongSin.yong
  const weakKey = result.weakest.key

  return {
    title: '생활에서 바로 쓸 방향',
    items: [
      {
        category: '지금 채우면 좋은 리듬',
        action: `${ELEMENTS[yongKey].kr}의 리듬을 일상에서 조금 더 열어 두세요`,
        reason: `판단과 생활이 막힐 때 ${ELEMENTS[yongKey].kr} 쪽으로 움직이면 숨이 트이기 쉽습니다. 반대로 ${ELEMENTS[weakKey].kr}만 반복되면 쉽게 지칠 수 있습니다.`,
      },
      {
        category: '가까이하면 힘이 되는 사람',
        action: `${ELEMENTS[yongKey].kr}의 리듬을 가진 사람과 가까이하세요`,
        reason: `${ELEMENTS[yongKey].kr} 기운의 사람은 ${SOLUTION_PEOPLE[yongKey]} 특징이 있습니다. 이런 사람과 함께 있으면 내가 부족한 리듬을 빌려 쓰기 쉽습니다.`,
      },
      {
        category: '공간과 환경',
        action: `${SOLUTION_PLACES[yongKey]}에서 주 1회 시간을 보내세요`,
        reason: `그 공간에 머물면 ${ELEMENTS[yongKey].kr}의 리듬이 생활로 들어와 막힌 느낌이 조금 풀릴 수 있습니다.`,
      },
      {
        category: '바로 할 수 있는 행동',
        action: `${withEulReul(SOLUTION_ACTIONS[yongKey])} 일상에 도입하세요`,
        reason: `생각만 바꾸기보다 몸을 움직이는 쪽이 ${ELEMENTS[yongKey].kr}의 리듬을 실제로 여는 가장 쉬운 방법입니다.`,
      },
    ],
    closing: `${values.name}님 개운은 한 번의 큰 행동이 아니라 매일의 작은 선택입니다. 잘 맞는 사람 공간 행동을 일상에 스며들게 하면 흐름이 자연히 열릴 수 있습니다.`,
  }
}

// 1:1 Q&A 독립 섹션 생성
export function generateQASection(
  values: SajuFormValues,
  result: SajuResult,
  additional: AdditionalAnswers
): { concernArea: string; loveStatus: string; question: string; answer: string } | null {
  if (!additional.concernAreas?.length && !additional.loveStatus && !additional.freeQuestion) return null

  const strength = judgeStrength(result)
  const band = strengthBand(strength)
  const yongSin = findYongSin(result)
  const currentDaYun = result.daYun[result.currentDaYunIndex]
  const currentLiuNian = currentDaYun?.liuNian[result.currentLiuNianIndex]
  const yongEl = ELEMENTS[yongSin.yong].kr
  const liuLabel = currentLiuNian ? `${currentLiuNian.year}년 ${luckKr(currentLiuNian.ganZhi)}` : '올해'

  const concernText = additional.concernAreas?.length ? `선택하신 관심 영역은 "${additional.concernAreas.join(', ')}"입니다. ${additional.currentConcern ? `현재 고민 중인 결정은 "${additional.currentConcern}"입니다. ` : ''}` : ''
  const loveText = additional.loveStatus ? `현재 관계 상태는 ${withEuroRo(`"${additional.loveStatus}"`)} 파악했습니다. ` : ''
  const questionText = additional.freeQuestion ? `남겨주신 질문: "${additional.freeQuestion}"에 대해 풀이드립니다. ` : ''

  let answer = `${concernText}${loveText}${questionText}\n\n`

  if (additional.concernAreas?.includes('연애/운명의 짝') || additional.loveStatus || additional.currentConcern === '연애/결혼') {
    answer += `연애와 결혼은 지금 시기의 리듬으로 속도를 가늠하는 편이 맞습니다.\n\n`
    if (additional.loveStatus === '솔로') {
      answer += `${values.name}님은 솔로인 점을 반영하면 ${yongEl}의 리듬이 살아나는 시기에 만남이 움직이기 쉬울 수 있습니다. ${liuLabel}에는 인연만 기다리기보다 스스로의 기준을 먼저 가다듬는 편이 맞습니다. 혼인이 정해졌다는 뜻은 아닙니다.`
    } else if (additional.loveStatus === '연애 중') {
      answer += `연애 중이시므로 올해의 리듬이 가까울수록 부딪히는지 정이 깊어지는지를 함께 살핍니다. 마찰이 커지는 해에는 변동이 있을 수 있고 모이는 해에는 관계가 깊어질 수 있습니다. ${liuLabel}의 속도를 관계의 참고로 보세요.`
    } else if (additional.loveStatus === '썸·애매한 관계') {
      answer += `썸처럼 애매한 관계이시므로 이 관계가 정이 모이는 시기인지 부딪히는 시기인지가 관건입니다.\n\n모이는 시기라면 자연스럽게 깊어지고 부딪히는 시기라면 억지로 결론짓기보다 시간을 두는 것이 좋습니다.`
    } else if (additional.loveStatus === '재회 고민') {
      answer += `재회를 고민 중이시므로 다시 정이 모이는 시기를 기다리는 것이 억지로 재회를 시도하는 것보다 나을 수 있습니다.\n\n부딪히는 시기에 재회를 시도하면 같은 패턴이 반복되기 쉽습니다. ${currentDaYun?.startYear ?? ''}~${currentDaYun?.endYear ?? ''}년 흐름 안에서 관계가 부드러워지는 해를 살피세요.`
    } else if (additional.loveStatus === '이혼·사별') {
      answer += `관계의 상실 뒤에는 마음을 보호하고 쉬는 리듬이 돌아올 때 다시 열리기 쉽습니다.\n\n그 전까지는 스스로의 리듬을 회복하는 것이 우선이며 새 인연은 그 이후에 자연스럽게 들어올 수 있습니다.`
    } else if (additional.loveStatus === '복잡한 애증 관계') {
      answer += `끊어지지도 깊어지지도 않는 관계이시므로 가까울수록 애매함이 반복될 수 있습니다.\n\n이때는 정리의 리듬을 기다리는 것이 억지로 결론을 내리는 것보다 나을 수 있습니다.`
    }
  } else if (additional.concernAreas?.includes('이직/커리어')) {
    answer += `일과 커리어는 지금 시기의 리듬으로 속도를 조절하는 편이 맞습니다.\n\n`
    answer += band === 'strong'
      ? '자기 주도의 일이 잘 맞을 수 있습니다. 경쟁이 커지거나 역할의 무게가 커질 때는 방향을 한 줄로 적어 두고 움직이는 것이 도움이 됩니다.'
      : band === 'weak'
        ? '안정된 틀 안에서 자율을 조금씩 넓히는 편이 맞습니다.'
        : '조직과 자율 사이를 한 시기에 둘 다 최대로 쥐려 하지 않는 것이 좋습니다.'
  } else if (additional.concernAreas?.includes('재물/자산')) {
    answer += `돈이 궁금하신 ${values.name}님은 ${yongEl}의 리듬과 맞닿은 활동에서 흐름이 열리기 쉽습니다.\n\n`
    answer += band === 'weak'
      ? '돈이 들어와도 몸과 관계로 새기 쉬우니 지키는 비중을 먼저 두세요.'
      : band === 'strong'
        ? '돈을 움직일 힘이 있으나 한곳에 몰아넣지는 마세요.'
        : '들어오는 속도와 나가는 속도를 맞춰 기록하는 편이 맞습니다.'
    answer += `\n\n${liuLabel}에는 불필요한 모험을 줄이고 흐름을 나누어 보세요.`
  } else if (additional.concernAreas?.includes('종합 운세')) {
    answer += `전반적인 흐름은 ${yongEl}의 리듬을 일상에서 여는 쪽이 숨이 트이기 쉽습니다.\n\n`
    answer += band === 'strong'
      ? '스스로 길을 열기 쉽습니다. 나누고 양보하는 리듬도 함께 두세요.'
      : band === 'weak'
        ? '협력과 지원을 통해 역량을 키우는 시기입니다. 조급하게 결과만 쫓기보다 기운을 쌓는 편이 맞습니다.'
        : '속도와 결단의 균형을 맞추는 것이 핵심입니다.'
  } else if (additional.concernAreas?.includes('건강')) {
    answer += `건강 측면에서 상대적으로 적은 ${result.weakest.label}의 리듬이 지칠 때 먼저 신호가 오기 쉽습니다. 특정 질환을 예고하지 않습니다.\n\n`
    answer += `${withEulReul(HEALTH_ACTIONS[result.weakest.key])} 생활에 조금씩 도입하고 신호가 반복되면 전문가와 상의하세요.`
  }

  if (additional.freeQuestion) {
    answer += `\n\n남겨주신 질문에 대한 답변: ${currentLiuNian?.year ?? '올해'}년 하반기는 ${yongSin.yong === result.dayMaster.key ? '스스로의 기준과 역량을 키우는' : `${yongEl}의 리듬을 생활에서 여는`} 방향으로 움직이시는 것이 유리할 수 있습니다.`
  }

  return {
    concernArea: additional.concernAreas?.join(', ') || '전반',
    loveStatus: additional.loveStatus || '해당 없음',
    question: additional.freeQuestion || '',
    answer,
  }
}
