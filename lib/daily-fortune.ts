import { cleanText } from '@/lib/text-utils'
import { formatClockTime, shiChenLabel } from '@/lib/saju'

/** 정밀 사주 입력과 맞춰 둔 오늘의 운세 입력. 엔진 연동 시 그대로 SajuInput에 실을 수 있다. */
export type DailyFortuneInput = {
  gender: 'male' | 'female'
  year: number
  month: number
  day: number
  /** 실제 시 0~23. 모르면 -1 */
  hour: number
  /** 실제 분 0~59. 모르면 0 */
  minute: number
  calendar: 'solar' | 'lunar' | 'lunar-leap'
}

export type DailyFortuneSummary = {
  flow: string
  highlight: string
  bright: string
  cautionFlow: string
  howToSpend: string
}

export type DailyFortuneAreas = {
  love: string
  wealth: string
  career: string
  social: string
  study: string
  family: string
  health: string
}

export type DailyFortuneResult = {
  dateLabel: string
  overall: number
  summary: DailyFortuneSummary
  areas: DailyFortuneAreas
  bestTime: string
  worstTime: string
  color: string
  number: number
  direction: string
  advice: string
  caution: string
  usedProfile: string
}

function hashSeed(input: DailyFortuneInput, today: Date) {
  const g = input.gender === 'male' ? 1 : 2
  const c = input.calendar === 'solar' ? 3 : input.calendar === 'lunar' ? 5 : 7
  const h = input.hour < 0 ? 11 : input.hour
  const m = input.hour < 0 ? 0 : Math.min(59, Math.max(0, input.minute ?? 0))
  return (
    input.year * 13 +
    input.month * 17 +
    input.day * 19 +
    h * 23 +
    m * 47 +
    g * 29 +
    c * 31 +
    today.getFullYear() * 37 +
    (today.getMonth() + 1) * 41 +
    today.getDate() * 43
  )
}

function pick<T>(pool: T[], seed: number, salt: number): T {
  const idx = Math.abs(seed * 7 + salt * 13) % pool.length
  return pool[idx] as T
}

function clampScore(n: number) {
  return Math.max(58, Math.min(92, Math.round(n)))
}

const FLOW = [
  '오늘은 마음이 바깥으로 조금 더 열리는 흐름이에요. 평소보다 사람과 일이 겹쳐 들어올 수 있어서 선택이 많아질 가능성이 있어요. 다만 모든 요청을 받아 안을 필요는 없어요. 한 가지에 집중하는 태도가 하루를 가볍게 만들어 줄 수 있어요.',
  '오늘은 속도를 늦추고 안쪽을 살피기 좋은 흐름이에요. 눈에 띄는 성과보다 정리와 점검이 더 잘 맞을 수 있어요. 미뤄 둔 작은 일을 손보면 막혀 있던 기분이 풀릴 가능성이 있어요. 중요한 결단은 저녁에 한 번 더 읽어 보면 좋아요.',
  '오늘은 균형이 핵심인 날이에요. 일과 휴식 말과 침묵이 한쪽으로 기울면 피로가 빨리 올 수 있어요. 중간 지점을 지키면 관계와 업무가 함께 안정될 가능성이 있어요. 욕심을 조금 덜어 내는 것이 오히려 흐름을 열어 줄 수 있어요.',
  '오늘은 작은 기회가 스치듯 지나갈 수 있는 흐름이에요. 거창한 변화보다 대화 한 번 연락 한 통이 방향을 바꿀 가능성이 있어요. 너무 계산하면 타이밍을 놓칠 수 있어요. 부담 없는 한 걸음부터 살펴보면 좋아요.',
]

const HIGHLIGHT = [
  '가장 중요한 포인트는 말의 온도예요. 같은 내용도 부드럽게 전하면 오해가 줄고 협력이 살아날 수 있어요. 반대로 짧은 말이 날을 세우면 하루가 무거워질 수 있어요. 보내기 전에 한 문장만 다듬어 보세요.',
  '가장 중요한 포인트는 체력과 집중의 배분이에요. 오전에 핵심 일을 두고 오후에는 조율하면 성과가 더 잘 남을 수 있어요. 밤늦게 새 일을 열면 내일까지 피로가 이어질 수 있어요. 마감은 오늘 할 수 있는 범위만 정해 보세요.',
  '가장 중요한 포인트는 기대와 현실의 간격을 인정하는 일이에요. 완벽한 답을 찾으려 하면 마음이 조급해질 수 있어요. 70점짜리 선택을 실행하면 길이 보일 가능성이 있어요. 비교보다 내 보폭을 기준으로 두면 좋아요.',
  '가장 중요한 포인트는 경계를 지키는 일이에요. 도와주려다 내 시간이 비면 저녁에 후회가 남을 수 있어요. 거절도 관계의 일부로 말하면 신뢰가 오히려 단단해질 가능성이 있어요. 가능한 시간과 불가능한 시간을 분명히 해보세요.',
]

const BRIGHT = [
  '좋은 흐름은 오전 소통에서 시작될 수 있어요. 미뤄 둔 인사를 먼저 건네면 예상보다 따뜻한 반응이 돌아올 가능성이 있어요. 새로운 정보는 기록해 두면 나중에 쓸모가 커질 수 있어요. 혼자 끙끙대기보다 한 사람에게 물어보는 태도가 도움이 돼요.',
  '좋은 흐름은 손끝의 정리에서 피어날 수 있어요. 공간과 일정만 정돈해도 머리가 맑아질 가능성이 있어요. 작은 완료 경험이 자신감을 올려 줄 수 있어요. 완벽하지 않아도 끝낸 일을 인정해 주면 오후가 가벼워져요.',
  '좋은 흐름은 몸의 리듬을 존중할 때 따라와요. 식사와 물을 규칙적으로 챙기면 감정이 덜 출렁일 수 있어요. 짧은 산책이 막힌 생각을 풀어 줄 가능성이 있어요. 무리한 일정 대신 회복이 있는 하루가 행운을 붙잡아 줘요.',
]

const CAUTION_FLOW = [
  '주의할 흐름은 충동적인 결정이에요. 기분 좋은 제안일수록 숫자와 조건을 한 번 더 보면 좋아요. 오늘 밤 안에 답을 강요하는 말은 일단 보류해도 괜찮아요. 급할수록 호흡을 고르는 것이 손실을 줄여 줄 수 있어요.',
  '주의할 흐름은 오해와 추측이에요. 단톡이나 짧은 메시지에서 행간을 너무 읽으면 마음이 먼저 다칠 수 있어요. 사실 확인 한 번이 감정의 파도를 낮춰 줄 가능성이 있어요. 밤에 보낸 말은 아침에 다시 읽어 보세요.',
  '주의할 흐름은 과로와 비교예요. 남의 속도와 나를 겨루면 성취가 있어도 허전해질 수 있어요. 할 일을 세 가지로 줄이면 집중이 돌아올 가능성이 있어요. 쉬는 시간을 죄책감 없이 캘린더에 넣어 보세요.',
]

const HOW_TO = [
  '하루를 보내는 방법은 단순하면 좋아요. 오전에 가장 중요한 일 하나를 끝내고 오후에는 사람과 조율하세요. 저녁에는 화면을 조금 일찍 끄고 내일을 가볍게 적어 두면 마음이 정돈될 수 있어요. 잘한 점 한 가지를 스스로에게 말해 주는 것도 도움이 돼요.',
  '오늘은 이동과 만남을 너무 촘촘히 넣지 않는 편이 좋아요. 사이사이에 숨 고를 틈이 있어야 좋은 말이 나와요. 식사 시간을 지키면 집중력이 덜 무너질 수 있어요. 하루의 끝에는 감사한 일 하나를 떠올려 보세요.',
  '계획표보다 우선순위를 세 줄만 적어 보세요. 그 세 줄만 지켜도 오늘은 충분히 잘한 날이에요. 남는 에너지가 있으면 몸을 움직이거나 공간을 환기하면 좋아요. 새로운 약속은 내일 오전에 다시 판단해도 늦지 않아요.',
]

const LOVE = [
  '연애의 흐름은 솔직한 온도와 맞닿아 있어요. 마음을 숨기기보다 편한 한 문장을 건네면 거리가 조금 좁아질 수 있어요. 다만 상대의 답을 재촉하면 공기가 차가워질 수 있어요. 함께 식사하거나 짧은 산책을 제안해 보면 도움이 돼요.',
  '관계에서는 오해가 생기기 쉬운 날이에요. 침묵을 거절로 단정하지 말고 상황을 한 번 물어보면 좋아요. 다정함이 통할 가능성은 있어요. 비교나 과거 이야기를 꺼내기보다 오늘의 기분을 나누는 편이 안전해요.',
  '솔로라면 새로운 만남보다 내 취향을 정리하는 시간이 도움이 될 수 있어요. 연애 중이라면 작은 배려가 신뢰를 쌓을 가능성이 있어요. 거창한 이벤트보다 약속 시간을 지키는 태도가 더 크게 읽혀요. 감정의 파도가 오면 바로 결론 내지 마세요.',
]

const LOVE_M = [
  '표현이 서툴러도 행동이 먼저 가면 마음이 전해질 수 있어요. 무거운 고백보다 관심 있는 이유를 짧게 말하면 부담이 줄어요. 자존심 때문에 먼저 연락을 미루면 타이밍이 지나갈 수 있어요. 가벼운 안부가 오늘의 열쇠가 될 수 있어요.',
]

const LOVE_F = [
  '직관이 먼저 말을 걸어올 수 있는 날이에요. 불편한 기분을 무시하지 말고 속도를 조절하면 좋아요. 호감이 있어도 내 시간을 비워 가며 맞출 필요는 없어요. 나를 편하게 하는 사람과 더 오래 있어 보면 방향이 보여요.',
]

const WEALTH = [
  '금전 흐름은 평소보다 활발해질 수 있는 날이에요. 작은 수입이나 할인 정보가 눈에 들어올 가능성이 있어요. 다만 충동적인 지출은 한 번 더 살펴보는 것이 좋아요. 필요한 것과 갖고 싶은 것을 메모로 나누면 새는 돈이 줄어들 수 있어요.',
  '오늘은 큰 결정보다 가계 점검이 이득이에요. 구독이나 고정 지출을 확인하면 숨은 구멍이 보일 수 있어요. 투자 권유에는 시간을 두고 답해도 괜찮아요. 현금 흐름을 한 장으로 그려 보는 태도가 안정을 만들어요.',
  '들어오는 돈의 소식보다 나가는 돈의 속도가 빠를 수 있어요. 모임비나 배달비가 쌓이기 쉬운 날이에요. 한도를 정해 두면 저녁에 후회가 줄어들 가능성이 있어요. 아끼기만 하지 말고 가치 있는 한 곳에만 써 보세요.',
]

const CAREER = [
  '일의 흐름은 소통이 성패를 가를 수 있어요. 보고나 메일을 오전에 정리하면 오해가 줄 가능성이 있어요. 혼자 떠안으면 마감이 흔들릴 수 있어요. 도움을 구체적으로 요청하는 태도가 커리어에 도움이 돼요.',
  '집중이 잘 맞는 구간과 산만해지는 구간이 나뉠 수 있어요. 중요한 작업은 알림을 끄고 짧은 블록으로 진행해 보세요. 평가를 의식하면 실수가 늘 수 있어요. 완성도 80점에서 한번 공유하면 방향 수정이 빨라져요.',
  '회의와 조율이 많은 날이에요. 내 의견을 부드럽게 내되 근거를 한 줄만 붙여 보세요. 감정적으로 맞서면 관계가 일을 막을 수 있어요. 기록으로 남기면 나중에 내 기여가 더 잘 보여요.',
]

const SOCIAL = [
  '대인관계에서는 경청이 행운을 부릅니다. 상대 말을 끝까지 들으면 신뢰가 쌓일 가능성이 있어요. 가십에 끼면 오후에 피곤해질 수 있어요. 필요한 자리만 선택해 참석하는 것이 도움이 돼요.',
  '오늘은 새로운 얼굴과 스칠 수 있어요. 가벼운 인사가 다음 기회로 이어질 가능성이 있어요. 너무 잘 보이려 하면 에너지가 빨리 달아요. 있는 그대로의 말투가 더 오래 기억될 수 있어요.',
  '가까운 사람과의 온도 조절이 필요해요. 서운함을 쌓아 두면 작은 일로 터질 수 있어요. 사실만 짧게 전하면 관계가 정돈될 가능성이 있어요. 화해의 말은 밤에 보내지 말고 낮에 전해 보세요.',
]

const STUDY = [
  '배움의 흐름은 짧고 반복적인 학습이 잘 맞아요. 한 번에 몰아치면 기억이 잘 안 남을 수 있어요. 오전에 핵심만 외우고 저녁에 한 번 복습하면 효율이 오를 가능성이 있어요. 비교 공부보다 오답 정리가 도움이 돼요.',
  '시험이나 자격 준비 중이라면 컨디션 관리가 점수만큼 중요해요. 불안을 없애려 밤새우면 집중이 깨질 수 있어요. 실전처럼 시간을 재고 푸는 연습이 자신감을 줄 가능성이 있어요. 모르는 것은 오늘 한 사람에게 물어보세요.',
  '새로운 기술을 익히기 좋은 날이에요. 완벽히 이해되지 않아도 손으로 한 번 따라 하면 감이 올 수 있어요. 자료만 모으고 실행을 미루면 부담이 쌓여요. 25분만 타이머를 켜고 시작해 보세요.',
]

const FAMILY = [
  '가정과 생활의 흐름은 역할 나누기에 달려 있어요. 혼자 다 하려 하면 짜증이 먼저 날 수 있어요. 집안일이나 약속을 구체적으로 나누면 저녁 공기가 부드러워질 가능성이 있어요. 감사 표현 한 마디가 분위기를 바꿔 줄 수 있어요.',
  '생활 리듬이 흔들리기 쉬운 날이에요. 식사와 취침 시간을 지키면 감정 기복이 줄어들 수 있어요. 가족과의 일정은 겹치지 않게 달력을 맞춰 보세요. 작은 청소가 마음 정리로 이어질 가능성이 있어요.',
  '집이 충전소가 되어야 내일 밖에서의 운이 받쳐 줘요. 갈등을 테이블에서 길게 끌지 말고 주제 하나만 이야기해 보세요. 함께 식사하는 시간이 의외로 큰 처방이 될 수 있어요. 혼자만의 코너를 잠시라도 만들어 두면 좋아요.',
]

const HEALTH = [
  '건강 흐름은 무난하지만 목과 어깨가 먼저 신호를 줄 수 있어요. 같은 자세로 오래 앉으면 오후에 뻐근함이 올 수 있어요. 스트레칭과 수분 섭취가 컨디션을 지켜 줄 가능성이 있어요. 늦은 카페인은 수면을 밀어낼 수 있어요.',
  '소화와 컨디션이 감정과 같이 움직일 수 있어요. 자극적인 음식과 폭식은 저녁 컨디션을 흔들 수 있어요. 따뜻한 식사와 천천히 씹기가 도움이 돼요. 증상이 있으면 참지 말고 일찍 쉬는 쪽을 택하세요.',
  '활동량은 조금 올려도 좋은 날이에요. 다만 갑작스러운 고강도 운동은 무리가 될 수 있어요. 걷기나 가벼운 근력 운동이 기분까지 밝혀 줄 가능성이 있어요. 수면 시간을 한 시간만 앞당겨 보세요.',
]

const LUCK_POINTS = [
  '행운의 색이 보이는 작은 소품을 가방이나 책상에 두어 보세요. 좋은 시간대에는 미뤄 둔 연락 한 통을 먼저 보내 보세요. 숫자와 관련된 할 일이 있다면 그 개수만큼만 끝내 보는 것도 도움이 돼요. 방향을 바꿀 때 창가 쪽으로 자리를 옮겨 빛을 조금 더 받는 선택이 기운을 열어 줄 수 있어요.',
  '오늘은 첫 번째 할 일을 행운의 숫자만큼 쪼개 실행해 보세요. 예를 들어 숫자가 3이면 세 단계만 끝내도 충분해요. 식사 후에 5분만 걸으면 오후의 선택이 더 맑아질 수 있어요. 누군가에게 구체적인 감사 한 줄을 전하는 것이 오늘의 부적에 가까워요.',
  '중요한 말은 좋은 시간대에 맞춰 예약 발송하거나 그때 직접 전해 보세요. 주의 시간대에는 새 창을 열기보다 하던 일을 마무리하는 편이 나아요. 행운의 색이 들어간 옷이나 메모지를 쓰면 집중이 한곳으로 모일 수 있어요. 하루의 끝에 잘한 점 하나를 적어두면 내일이 가벼워져요.',
]

const CHECK_POINTS = [
  '보내기 직전 메시지에 상대 이름이 맞는지 한 번 더 보세요. 결제 화면에서는 금액과 구독 기간을 소리 내어 확인해 보세요. 약속 장소와 시간이 달력에 겹치지 않는지 비교해 보세요. 약이나 충전기처럼 저녁에 없으면 곤란한 물건이 가방에 있는지도 점검해 보세요.',
  '출근·외출 전에 열쇠 지갑 교통카드를 한자리에 모아 보세요. 중요한 파일은 보내기 전 미리보기 화면을 넘겨 보세요. 음료를 더 시키기 전에 이미 마신 양을 세어 보세요. 잠들기 전 내일 첫 일정의 시작 시각만 알람으로 확인해 두면 실수가 줄어들 수 있어요.',
  '대화가 길어지기 전에 지금 주제가 무엇인지 한 문장으로 정리해 보세요. 장바구니에 담은 물건은 필요 목록과 대조한 뒤 결제하세요. 약을 먹었다면 시간과 용량을 메모해 두세요. 문을 나서기 전 가스와 창문을 손으로 짚어 보는 습관이 오늘의 안전장치가 될 수 있어요.',
]

const COLORS = ['연두색', '네이비', '주황색', '보라색', '베이지', '아이보리', '청록색', '와인색']
const DIRECTIONS = ['동쪽', '서쪽', '남쪽', '북쪽', '남동쪽', '북서쪽']
const TIMES = [
  { best: '오전 9시 ~ 11시', worst: '오후 4시 ~ 6시' },
  { best: '오전 10시 ~ 12시', worst: '오후 3시 ~ 5시' },
  { best: '오후 1시 ~ 3시', worst: '오전 7시 ~ 9시' },
  { best: '오후 2시 ~ 4시', worst: '밤 10시 이후' },
  { best: '저녁 7시 ~ 9시', worst: '오전 8시 ~ 10시' },
  { best: '오전 8시 ~ 10시', worst: '새벽 1시 ~ 3시' },
]

function hourSlot(hour: number) {
  if (hour < 0) return 2
  return Math.floor(hour / 4) % TIMES.length
}

function calendarLabel(calendar: DailyFortuneInput['calendar']) {
  if (calendar === 'solar') return '양력'
  if (calendar === 'lunar') return '음력'
  return '음력 윤달'
}

function hourLabel(hour: number, minute: number) {
  if (hour < 0) return '출생시간 모름'
  return `출생시간 ${formatClockTime(hour, minute)} · 시간대 ${shiChenLabel(hour, minute)}`
}

export function generateDailyFortune(input: DailyFortuneInput, today = new Date()): DailyFortuneResult {
  const seed = hashSeed(input, today)
  const genderNudge = input.gender === 'female' ? 2 : -1
  const hourNudge = input.hour < 0 ? -3 : (input.hour % 12) - 5
  const calendarNudge = input.calendar === 'solar' ? 1 : 0
  const overall = clampScore(70 + (seed % 21) - 6 + genderNudge + Math.trunc(hourNudge / 2) + calendarNudge)

  const time = TIMES[(hourSlot(input.hour) + (today.getDate() % 3)) % TIMES.length]
  const lovePool = input.gender === 'male' ? [...LOVE, ...LOVE_M] : [...LOVE, ...LOVE_F]

  const lunarHint =
    input.calendar === 'solar'
      ? ''
      : '음력 기준으로 읽으면 감정의 물때가 조금 더 크게 느껴질 수 있어요. '

  return {
    dateLabel: `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`,
    overall,
    summary: {
      flow: cleanText(lunarHint + pick(FLOW, seed, 1)),
      highlight: cleanText(pick(HIGHLIGHT, seed, 2)),
      bright: cleanText(pick(BRIGHT, seed, 3)),
      cautionFlow: cleanText(pick(CAUTION_FLOW, seed, 4)),
      howToSpend: cleanText(pick(HOW_TO, seed, 5)),
    },
    areas: {
      love: cleanText(pick(lovePool, seed, 21)),
      wealth: cleanText(pick(WEALTH, seed, 31)),
      career: cleanText(pick(CAREER, seed, 32)),
      social: cleanText(pick(SOCIAL, seed, 33)),
      study: cleanText(pick(STUDY, seed, 34)),
      family: cleanText(pick(FAMILY, seed, 35)),
      health: cleanText(pick(HEALTH, seed, 36)),
    },
    bestTime: time.best,
    worstTime: time.worst,
    color: pick(COLORS, seed, 41),
    number: 1 + (Math.abs(seed) % 9),
    direction: pick(DIRECTIONS, seed, 42),
    advice: cleanText(pick(LUCK_POINTS, seed, 51)),
    caution: cleanText(pick(CHECK_POINTS, seed, 52)),
    usedProfile: cleanText(
      `${calendarLabel(input.calendar)} ${input.year}.${input.month}.${input.day} · ${hourLabel(input.hour, input.minute ?? 0)} · ${
        input.gender === 'male' ? '남성' : '여성'
      } 기준으로 오늘의 흐름을 구성했어요.`,
    ),
  }
}
