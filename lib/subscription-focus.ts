export const INTEREST_OPTIONS = [
  { key: 'wealth', label: '돈·재물' },
  { key: 'study', label: '학업·시험' },
  { key: 'career', label: '커리어·취업' },
  { key: 'side', label: '부업·알바·새로운 수입' },
  { key: 'love', label: '연애·인연' },
  { key: 'people', label: '인간관계' },
  { key: 'family', label: '가족' },
  { key: 'life', label: '생활·컨디션' },
  { key: 'timing', label: '중요한 날짜·타이밍' },
] as const

export type InterestKey = (typeof INTEREST_OPTIONS)[number]['key']

export const SITUATION_OPTIONS = [
  { key: 'student', label: '학생' },
  { key: 'job_seeking', label: '취업 준비 중' },
  { key: 'employee', label: '직장인' },
  { key: 'freelancer', label: '프리랜서' },
  { key: 'business', label: '자영업/사업' },
  { key: 'other', label: '기타' },
] as const

export type LifeSituation = (typeof SITUATION_OPTIONS)[number]['key']

export const LOVE_STATUS_OPTIONS = [
  { key: 'solo', label: '솔로' },
  { key: 'crush', label: '썸·호감 있는 사람이 있음' },
  { key: 'dating', label: '연애 중' },
  { key: 'considering', label: '관계를 고민 중' },
  { key: 'married', label: '기혼' },
] as const

export type LoveStatus = (typeof LOVE_STATUS_OPTIONS)[number]['key']

export type FocusTopic = {
  key: InterestKey
  title: string
  flow: string
  scene: string
  tip: string
}

export type TimingItem = {
  day: number
  title: string
  why: string
  how: string
}

export type MonthlyFocusReport = {
  year: number
  month: number
  summaryParagraphs: string[]
  topics: FocusTopic[]
  timings: TimingItem[]
  advice: string
  interestKeys: InterestKey[]
  situation: LifeSituation | null
  loveStatus: LoveStatus | null
}

const INTEREST_KEY_SET = new Set<string>(INTEREST_OPTIONS.map((item) => item.key))
const SITUATION_KEY_SET = new Set<string>(SITUATION_OPTIONS.map((item) => item.key))

export function isInterestKey(value: string): value is InterestKey {
  return INTEREST_KEY_SET.has(value)
}

export function parseInterestKeys(values: unknown): InterestKey[] {
  if (!Array.isArray(values)) return []
  const next: InterestKey[] = []
  for (const item of values) {
    if (typeof item === 'string' && isInterestKey(item) && !next.includes(item)) {
      next.push(item)
    }
  }
  return next
}

export function parseLifeSituation(value: unknown): LifeSituation | null {
  if (typeof value !== 'string') return null
  if (SITUATION_KEY_SET.has(value)) return value as LifeSituation
  return null
}

export function interestLabel(key: InterestKey) {
  return INTEREST_OPTIONS.find((item) => item.key === key)?.label ?? key
}

export function situationLabel(value: LifeSituation | null) {
  if (!value) return ''
  return SITUATION_OPTIONS.find((item) => item.key === value)?.label ?? ''
}

export function loveStatusLabel(value: LoveStatus | null) {
  if (!value) return ''
  return LOVE_STATUS_OPTIONS.find((item) => item.key === value)?.label ?? ''
}

/** 선택 순서를 유지한 채 최대 4개. 비어 있으면 기본 균형 구성. 나이로 직업을 넣지 않는다. */
export function selectFocusKeys(interests: InterestKey[]): InterestKey[] {
  const picked = interests.filter((key, index) => interests.indexOf(key) === index)
  if (picked.length === 0) return ['wealth', 'life', 'timing']
  return picked.slice(0, 4)
}

function careerTopic(situation: LifeSituation | null): FocusTopic {
  if (situation === 'student') {
    return {
      key: 'career',
      title: '진로와 경험',
      flow: '이번 달은 나중에 무슨 일을 할지보다 지금 수업과 경험 안에서 내가 무엇을 잘 버티는지가 먼저 보이는 흐름입니다.',
      scene: '지원서를 급히 여러 장 쓰기보다 한 학기 안에 끝까지 남겨 둘 경험 하나에 마음이 모이기 쉽습니다.',
      tip: '진로를 지금 다 정하지 않아도 됩니다. 내가 오래 앉아 있던 장면 하나를 문장으로 남겨 두는 쪽이 잘 맞을 수 있습니다.',
    }
  }
  if (situation === 'job_seeking') {
    return {
      key: 'career',
      title: '취업과 준비',
      flow: '이번 달은 문을 많이 두드리기보다 한 번의 지원과 면접 준비를 선명히 하는 흐름이 잘 맞을 수 있습니다.',
      scene: '공고를 모아 두기만 하고 실제 지원이 밀리는 주가 생기기 쉽습니다. 사람과의 소개가 열려도 조건을 먼저 적는 편이 도움이 됩니다.',
      tip: '이미 직장에 있는 사람을 위한 이직 전략을 그대로 따르기보다 서류와 면접 리듬만 이번 달 기준으로 맞춰 보세요.',
    }
  }
  if (situation === 'freelancer') {
    return {
      key: 'career',
      title: '일과 건별 흐름',
      flow: '이번 달은 새 건을 많이 받기보다 진행 중인 일의 마감과 정산이 수입의 질을 가르기 쉬운 흐름입니다.',
      scene: '클라이언트와의 범위가 말로만 열려 있으면 일정과 대금이 함께 흔들릴 수 있습니다.',
      tip: '새 제안을 열기 전에 끝나는 날짜와 범위를 한 줄로 적어 두는 편이 잘 맞을 수 있습니다.',
    }
  }
  if (situation === 'business') {
    return {
      key: 'career',
      title: '사업과 운영',
      flow: '이번 달은 판을 넓히기보다 이미 있는 거래의 조건과 현금 리듬을 다잡는 쪽이 편할 수 있습니다.',
      scene: '새로운 채널을 동시에 열면 응대가 늘어 정작 남는 돈이 늦게 보일 수 있습니다.',
      tip: '한 건의 조건만 선명히 보고 나머지는 다음 달로 미루는 선택이 잘 맞을 수 있습니다.',
    }
  }
  if (situation === 'employee') {
    return {
      key: 'career',
      title: '업무와 성과',
      flow: '이번 달은 새 역할을 많이 맡기보다 이미 맡은 일의 마감이 평가와 보상에 닿기 쉬운 흐름입니다.',
      scene: '회의와 요청이 겹치면 중요한 한 건이 뒤로 밀리기 쉽습니다. 이직을 전제로 한 달은 아닙니다.',
      tip: '옮길지 말지보다 이번 주 안에 끝낼 결과물 하나를 정해 두는 편이 잘 맞을 수 있습니다.',
    }
  }
  return {
    key: 'career',
    title: '일과 진로',
    flow: '이번 달은 직업을 단정하지 않고 맡은 일의 마감과 다음 선택이 앞에 놓이기 쉬운 흐름입니다.',
    scene: '여러 방향을 동시에 열면 에너지가 흩어질 수 있습니다. 직장인만의 이직 이야기로 읽지 않아도 됩니다.',
    tip: '지금 손에 있는 일 하나를 끝내는 날짜를 먼저 적는 편이 잘 맞을 수 있습니다.',
  }
}

function wealthTopic(situation: LifeSituation | null): FocusTopic {
  if (situation === 'student') {
    return {
      key: 'wealth',
      title: '돈·재물',
      flow: '이번 달은 큰돈을 굴리기보다 들어온 돈과 나가는 돈이 같은 날에 스치며 마음이 급해지기 쉬운 흐름입니다.',
      scene: '교재나 모임처럼 작아 보이는 지출이 쌓이면 책상 앞에 앉아도 숫자가 마음에 남을 수 있습니다.',
      tip: '돈이 들어온 날 일부를 먼저 나누어 두고 큰 지출은 숫자만 적어 다음 날 보는 편이 잘 맞을 수 있습니다.',
    }
  }
  return {
    key: 'wealth',
    title: '돈·재물',
    flow: '이번 달은 벌이를 키우는 속도와 남기는 속도가 어긋나기 쉬운 흐름입니다.',
    scene: '수입이 생기면 바로 다음 계획이나 지출로 연결하기 쉽습니다. 통장에 머물 틈이 짧아질 수 있습니다.',
    tip: '들어온 직후 일부를 분리해 두고 큰 결정은 조건을 한 줄로 적어 보는 편이 잘 맞을 수 있습니다.',
  }
}

function loveTopic(situation: LifeSituation | null, loveStatus: LoveStatus | null): FocusTopic {
  const campus = situation === 'student'
  const status = loveStatus ?? 'solo'

  if (status === 'crush') {
    return {
      key: 'love',
      title: '연애·인연',
      flow: campus
        ? '이번 달은 마음에 둔 사람을 더 자주 떠올리게 되는 흐름입니다. 고백처럼 무겁게 나가기보다 수업이 끝난 뒤나 과제가 끝난 뒤 함께 걷는 짧은 시간이 관계를 열어 줄 수 있습니다.'
        : '이번 달은 이미 호감이 있는 사람과의 거리가 조금 좁혀지기 쉬운 흐름입니다. 마음을 한 번에 밝히기보다 함께하는 장면을 하나 더 만드는 쪽이 자연스럽습니다.',
      scene: campus
        ? '도서관이나 과제 톡에서 먼저 말을 붙이면 상대가 바빠 보여도 거절이라기보다 타이밍인 경우가 많습니다. 한 번 더 구체적인 약속을 보태 보는 주가 열릴 수 있습니다.'
        : '이미 아는 사이에서 새로운 만남을 찾기보다 그 사람과 마주치는 횟수가 의미를 갖기 쉽습니다.',
      tip: '먼저 움직여 볼 때는 미래 이야기보다 이번 주 안에 같이 할 작은 일 하나를 제안해 보는 편이 잘 맞을 수 있습니다.',
    }
  }

  if (status === 'dating') {
    return {
      key: 'love',
      title: '연애·인연',
      flow: campus
        ? '이번 달은 새로운 사람보다 지금 함께하는 사람과의 속도가 마음에 먼저 닿는 흐름입니다. 수업과 과제가 겹치면 연락이 뜸해져 오해가 생기기 쉽습니다.'
        : '이번 달은 새로운 인연보다 지금 관계의 온도와 일상의 말이 앞에 놓이기 쉬운 흐름입니다.',
      scene: '바쁜 주를 핑계로 미루면 마음이 식은 것처럼 읽힐 수 있습니다. 짧은 안부가 긴 설명보다 관계를 지켜 줍니다.',
      tip: '큰 약속보다 둘만 있는 시간을 한 번 만들어 보는 편이 이번 달 흐름에 잘 맞을 수 있습니다.',
    }
  }

  if (status === 'considering') {
    return {
      key: 'love',
      title: '연애·인연',
      flow: '이번 달은 관계를 붙잡을지 거리를 둘지 마음이 갈리기 쉬운 흐름입니다. 답을 급히 내기보다 함께 있을 때의 나와 떨어져 있을 때의 나를 비교해 보는 달이 맞습니다.',
      scene: '주변의 조언이 많아지면 내 마음이 더 흐려질 수 있습니다. 한 번의 긴 대화가 여러 번의 짧은 확인보다 선명할 수 있습니다.',
      tip: '이번 주 안에 상대와 나누고 싶은 말 한 줄을 먼저 적어 두고 감정으로만 결정을 닫지 않는 편이 도움이 됩니다.',
    }
  }

  if (status === 'married') {
    return {
      key: 'love',
      title: '연애·인연',
      flow: '이번 달은 새로운 설렘보다 일상 안의 온도와 말이 관계를 움직이기 쉬운 흐름입니다.',
      scene: '할 일이 겹치면 가까운 사람에게 남는 말이 짧아질 수 있습니다. 그날의 피곤이 마음에 대한 무관심처럼 읽히기 쉽습니다.',
      tip: '큰 이벤트보다 하루의 끝에서 서로의 하루를 묻는 짧은 시간이 이번 달을 지켜 줄 수 있습니다.',
    }
  }

  return {
    key: 'love',
    title: '연애·인연',
    flow: campus
      ? '이번 달은 혼자인 상태가 어색해서가 아니라 누군가와 맞춰 보고 싶은 마음이 먼저 올라오는 흐름입니다. 앱에서 사람을 찾기보다 수업이 끝난 뒤 복도나 조별 과제처럼 이미 얼굴이 있는 자리에서 말이 붙기 쉽습니다.'
      : '이번 달은 새로운 인연의 가능성이 열리는 시기입니다. 일부러 사람을 찾기보다 원래 가던 자리에서 대화가 조금 더 길어지기 쉬운 흐름입니다.',
    scene: campus
      ? '동아리 뒤풀이나 수업 앞 짧은 대기 시간에 눈이 마주치는 장면이 생기기 쉽습니다. 먼저 다가가는 쪽이 부담스러워도 과제나 수업 내용으로 시작하는 한 마디가 관계를 열어 줄 수 있습니다.'
      : '모임이 끝난 뒤 남는 시간이나 반복해서 마주치는 장소에서 관계가 자연스럽게 이어지기 쉽습니다.',
    tip: '이번 달에는 고백처럼 무겁게 나가기보다 상대의 하루를 물어보는 짧은 말부터 시작해 보는 편이 잘 맞을 수 있습니다.',
  }
}

function topicFor(
  key: InterestKey,
  situation: LifeSituation | null,
  loveStatus: LoveStatus | null,
): FocusTopic {
  if (key === 'career') return careerTopic(situation)
  if (key === 'wealth') return wealthTopic(situation)
  if (key === 'study') {
    return {
      key: 'study',
      title: '학업·시험',
      flow: '이번 달은 더 많이 펼쳐 두기보다 이미 손에 쥔 한 과목을 끝까지 밀어 주는 힘이 붙기 쉬운 때입니다.',
      scene: '새 문제집을 펼치면 마음이 잠깐 편해져도 시험 자리에서 쓸 힘이 줄어들 수 있습니다.',
      tip: '시험이나 과제 날짜를 먼저 적고 그 앞에는 이미 본 페이지만 다시 보는 편이 잘 맞을 수 있습니다.',
    }
  }
  if (key === 'side') {
    return {
      key: 'side',
      title: situation === 'student' ? '알바와 작은 수입' : '부업과 새로운 수입',
      flow: '이번 달은 새 일을 여러 개 열기보다 한 통로가 실제 대금으로 바뀌는지 확인하기 좋은 흐름입니다.',
      scene: '본업이나 학업 리듬이 흔들릴 만큼 시간을 나누면 수입보다 피로가 먼저 쌓일 수 있습니다.',
      tip: '시간 상한을 정해 두고 그 안에서만 시도하는 편이 잘 맞을 수 있습니다.',
    }
  }
  if (key === 'love') return loveTopic(situation, loveStatus)
  if (key === 'people') {
    return {
      key: 'people',
      title: '인간관계',
      flow: '이번 달은 사람이 도움을 줄 수 있으나 역할이 흐리면 시간과 마음이 함께 새기 쉬운 흐름입니다.',
      scene: '소개나 협업이 대화 중에 시작되면 누가 무엇을 하는지 모호해질 수 있습니다.',
      tip: '부탁과 대가와 기한을 한 줄로 말해 두는 편이 관계를 지키면서도 일을 선명하게 합니다.',
    }
  }
  if (key === 'family') {
    return {
      key: 'family',
      title: '가족',
      flow: '이번 달은 집안 일정과 개인 일정이 겹치며 선택이 갈리기 쉬운 흐름입니다.',
      scene: '중요한 대화를 이동 중에 끝내면 오해가 남고 돈이 얽히면 감정도 함께 흔들릴 수 있습니다.',
      tip: '가족 일정과 내 마감을 같은 날에 몰아 두지 않는 편이 잘 맞을 수 있습니다.',
    }
  }
  if (key === 'life') {
    return {
      key: 'life',
      title: '생활·컨디션',
      flow: '이번 달은 의욕이 앞서도 수면과 식사 리듬이 먼저 신호를 보내기 쉬운 흐름입니다.',
      scene: '할 일을 밤에 몰아 넣으면 다음 날 판단이 흐려질 수 있습니다.',
      tip: '무리한 주를 만들지 않도록 쉬는 날을 미리 달력에 표시해 두는 편이 도움이 됩니다.',
    }
  }
  return {
    key: 'timing',
    title: '중요한 날짜·타이밍',
    flow: '이번 달은 언제 움직이고 언제 한 번 더 생각하면 좋은지가 점수보다 쓸모 있는 정보가 됩니다.',
    scene: '기한에 쫓긴 서명이나 즉흥 약속이 같은 주에 겹치면 후회가 남기 쉽습니다.',
    tip: '무게 있는 날은 아래 타이밍을 기준으로 앞뒤로 여유를 두는 편이 잘 맞을 수 있습니다.',
  }
}

function buildSummary(
  month: number,
  keys: InterestKey[],
  situation: LifeSituation | null,
  loveStatus: LoveStatus | null,
): string[] {
  const primary = keys[0]
  const hasMoney = keys.includes('wealth') || keys.includes('side')
  const tail = '중요한 날짜 앞에서는 속도를 조금 늦추고 잠과 식사를 지키는 편이 다음 주를 지켜 줍니다.'
  const loveTail =
    '이번 달 후반으로 갈수록 누가 가까이 느껴지는지 그리고 내가 먼저 말을 건넬 장면이 더 선명해질 수 있습니다.'
  const status = loveStatus ?? 'solo'

  if (primary === 'love') {
    if (situation === 'student' && status === 'solo') {
      return [
        `${month}월은 혼자인 시간이 길어서가 아니라 누군가와 맞춰 보고 싶은 마음이 수업이 끝난 뒤에 더 선명해지는 달입니다.`,
        '새로운 인연이 반드시 들어오는 달은 아닙니다. 다만 조별 과제나 동아리 그리고 수업 앞 짧은 대화처럼 원래 있던 자리에서 사람이 조금 더 가까이 느껴질 수 있는 흐름입니다.',
        loveTail,
      ]
    }
    if (status === 'crush') {
      return [
        `${month}월은 이미 마음에 둔 사람이 하루의 끝에 더 자주 떠오르는 달입니다.`,
        '관계를 한 번에 확정하기보다 함께 있는 시간을 한 번 더 만드는 쪽이 자연스러운 만남에서 관계가 발전하기 쉬운 흐름입니다.',
        loveTail,
      ]
    }
    if (status === 'dating') {
      return [
        `${month}월은 새로운 사람보다 지금 함께하는 사람과의 속도가 마음에 먼저 닿는 달입니다.`,
        '바쁜 주를 핑계로 미루면 마음이 멀어진 것처럼 읽히기 쉽습니다. 짧은 안부가 긴 해명보다 관계를 지켜 줍니다.',
        loveTail,
      ]
    }
    if (status === 'considering') {
      return [
        `${month}월은 이 관계를 붙잡을지 거리를 둘지 마음이 갈리기 쉬운 달입니다.`,
        '답을 급히 내기보다 함께 있을 때의 나와 떨어져 있을 때의 나를 비교해 보는 달이 맞습니다.',
        loveTail,
      ]
    }
    if (status === 'married') {
      return [
        `${month}월은 새로운 설렘보다 일상 안의 온도와 말이 관계를 움직이기 쉬운 달입니다.`,
        '할 일이 겹쳐도 가까운 사람에게 남는 한 마디가 이번 달의 흐름을 지켜 줍니다.',
        loveTail,
      ]
    }
    return [
      `${month}월은 새로운 인연의 가능성이 열리는 시기입니다. 일부러 사람을 찾기보다 원래 가던 자리에서 대화가 길어지기 쉬운 달입니다.`,
      '마음이 급해져도 고백처럼 무겁게 나가기보다 상대의 하루를 물어보는 짧은 말부터 시작해 보는 편이 잘 맞을 수 있습니다.',
      loveTail,
    ]
  }

  if (situation === 'student') {
    if (primary === 'study') {
      return [
        `${month}월은 수업과 과제 사이를 오가며 내가 지금 잘하고 있는지 자꾸 확인하게 되는 달입니다.`,
        hasMoney
          ? '교재나 모임처럼 나가는 돈이 눈에 밟히면 공부 자리까지 불편해질 수 있습니다. 많이 벌려고 애쓰기보다 이미 펼쳐 둔 한 과목을 끝까지 밀어 보는 쪽이 마음이 편해집니다.'
          : '남들보다 늦은 것 같아 조급해져도 그건 게으름이 아니라 잘하고 싶은 마음이 큰 때입니다. 새 자료를 더 쌓기보다 이미 본 내용을 내 말로 다시 설명해 보는 쪽이 안정됩니다.',
        tail,
      ]
    }
    if (primary === 'wealth' || primary === 'side') {
      return [
        `${month}월은 공부 리듬과 나가는 돈이 같은 주에 겹치며 마음이 먼저 흔들리기 쉬운 달입니다.`,
        '작아 보이는 지출이 쌓이면 책상 앞에 앉아도 집중이 잘 안 될 수 있습니다. 이번 달은 수입을 키우기보다 나가는 손을 한 번 멈춰 보는 달이 맞습니다.',
        tail,
      ]
    }
    if (primary === 'career') {
      return [
        `${month}월은 나중에 무슨 일을 할지 걱정이 공부 자리를 밀어내기 쉬운 달입니다.`,
        '진로를 지금 다 정하지 않아도 됩니다. 수업과 경험 안에서 내가 오래 버티는 순간을 보는 달이 맞습니다.',
        tail,
      ]
    }
    if (primary === 'people') {
      return [
        `${month}월은 사람 사이에서 마음이 흔들려 공부 리듬이 잠깐 어긋나기 쉬운 달입니다.`,
        '혼자 버티는 주가 길어져도 약해진 달이 아닙니다. 말 한마디가 필요한 때와 책상 앞에 앉아야 하는 때를 나누어 보는 쪽이 나를 지켜 줍니다.',
        tail,
      ]
    }
    return [
      `${month}월은 해야 할 일이 많아 보여도 속으로는 잠깐 쉬고 싶은 마음이 먼저 올라오는 달입니다.`,
      '수업과 과제 사이에서 숨이 짧아져도 그건 노력이 부족한 달이 아닙니다. 하루에 끝낼 한 가지만 붙잡는 쪽이 마음이 가라앉습니다.',
      tail,
    ]
  }

  if (situation === 'job_seeking') {
    return [
      `${month}월은 공고를 더 모으기보다 한 번의 지원에 마음이 묶이기 쉬운 달입니다.`,
      '떨어질까 봐 문을 여러 개 열어 두면 준비가 얇아질 수 있습니다. 내가 가고 싶은 곳 하나를 선명히 보는 쪽이 힘이 납니다.',
      tail,
    ]
  }

  if (situation === 'employee') {
    return [
      `${month}월은 새 일을 더 맡기보다 이미 맡은 일의 마감이 마음에 무게로 내려앉는 달입니다.`,
      '회의와 요청이 겹쳐도 중요한 한 건을 지키면 이번 달이 흔들리지 않습니다. 옮길지 말지보다 이번 주에 끝낼 결과가 먼저입니다.',
      tail,
    ]
  }

  if (situation === 'freelancer') {
    return [
      `${month}월은 새 일을 많이 받기보다 진행 중인 마감이 마음의 무게가 되는 달입니다.`,
      '말로만 열린 일은 일정과 대금이 함께 흔들릴 수 있습니다. 끝나는 날을 먼저 적어 두는 쪽이 나를 지켜 줍니다.',
      tail,
    ]
  }

  if (situation === 'business') {
    return [
      `${month}월은 판을 넓히기보다 이미 있는 거래의 흐름이 마음에 먼저 닿는 달입니다.`,
      '새 길을 동시에 열면 응대가 늘어 정작 남는 돈이 늦게 보일 수 있습니다. 한 건의 조건만 선명히 보는 달이 맞습니다.',
      tail,
    ]
  }

  return [
    `${month}월은 겉으로 바쁘기보다 안에서 어디를 먼저 붙잡을지 고민하게 되는 달입니다.`,
    '여러 방향을 한꺼번에 열면 마음이 흩어지기 쉽습니다. 이번 주에 끝낼 한 가지를 문장으로 남겨 두는 쪽이 안정됩니다.',
    tail,
  ]
}

function buildTimings(
  month: number,
  keys: InterestKey[],
  situation: LifeSituation | null,
  loveStatus: LoveStatus | null,
): TimingItem[] {
  const primary = keys[0]
  const hasStudy = keys.includes('study')
  const hasLove = keys.includes('love')
  const hasPeople = keys.includes('people') || hasLove
  const hasMoney = keys.includes('wealth') || keys.includes('side')
  const campus = situation === 'student'
  const status = loveStatus ?? 'solo'

  if (hasLove) {
    const first =
      status === 'crush'
        ? {
            day: 7,
            title: '함께하는 시간을 한 칸 더 만들기 좋은 때',
            why: campus
              ? '월초 이 무렵은 고백처럼 무겁게 나가기보다 수업이 끝난 뒤 같이 밥 한 끼를 제안해 보기 쉬운 때입니다.'
              : '월초 이 무렵은 마음을 한 번에 밝히기보다 이미 호감이 있는 사람과 마주치는 장면을 하나 더 만들기 쉬운 때입니다.',
            how: '이번 주 안에 같이 할 작은 일 하나를 구체적으로 말해 보는 편이 잘 맞을 수 있습니다.',
          }
        : status === 'dating'
          ? {
              day: 7,
              title: '둘만의 속도를 맞추기 좋은 때',
              why: '월초 이 무렵은 새로운 사람보다 지금 관계에서 서로의 하루를 물어보기 쉬운 때입니다.',
              how: '긴 약속보다 짧은 만남을 먼저 잡아 보는 편이 오해를 줄여 줍니다.',
            }
          : status === 'considering'
            ? {
                day: 7,
                title: '내 마음을 한 줄로 적어 보기 좋은 때',
                why: '월초 이 무렵은 주변의 말보다 내가 그 사람 옆에서 편한지를 먼저 살펴보기 쉬운 때입니다.',
                how: '붙잡고 싶은 이유와 멀어지고 싶은 이유를 짧게 적어 두면 이후 대화가 흔들리지 않습니다.',
              }
            : status === 'married'
              ? {
                  day: 7,
                  title: '일상의 말을 되살리기 좋은 때',
                  why: '월초 이 무렵은 큰 이벤트보다 하루의 끝에서 서로의 안부를 묻기 쉬운 때입니다.',
                  how: '할 일을 미루더라도 짧은 한 마디를 남기는 편이 관계를 지켜 줍니다.',
                }
              : {
                  day: 7,
                  title: '말을 건네 보기 좋은 때',
                  why: campus
                    ? '월초 이 무렵은 새로운 사람을 찾으러 나가기보다 수업 뒤나 모임이 끝난 뒤 자연스럽게 한 마디를 보태 보기 쉬운 때입니다.'
                    : '월초 이 무렵은 일부러 자리를 만들기보다 원래 가던 곳에서 대화가 조금 더 길어지기 쉬운 때입니다.',
                  how: '이번 달에는 먼저 대화를 시작해 보는 것이 좋습니다. 상대의 하루를 묻는 짧은 말부터 시작해 보세요.',
                }

    return [
      first,
      {
        day: 12,
        title: '마음이 앞서기 쉬운 때',
        why: '이 무렵은 설렘이 커져 관계를 급히 정하거나 너무 멀리 밀어 버리기 쉽습니다.',
        how: '큰 결정은 하루를 두고 상대의 속도와 내 속도를 함께 보는 편이 잘 맞을 수 있습니다.',
      },
      {
        day: 18,
        title: campus ? '같은 자리에 오래 머물기 좋은 때' : '반복해서 마주치기 좋은 때',
        why: campus
          ? '조별 과제나 동아리처럼 같은 공간이 길어지면 새로운 얼굴이 아니라 이미 알던 사람이 다르게 보이기 쉽습니다.'
          : '한 번 스친 인연이 다시 겹치는 주입니다. 지나간 대화를 한 줄 더 이어 보기 좋습니다.',
        how: '자리가 끝나기 전에 다음을 기약하기보다 그날의 대화를 조금 더 남겨 두는 편이 자연스럽습니다.',
      },
      {
        day: 25,
        title: '관계를 서두르지 않는 편이 나은 때',
        why: '한 달의 끝이 겹치면 외로움이 커져 마음을 급히 닫거나 급히 열기 쉽습니다.',
        how: '이번 달에 생긴 온기를 확인하되 다음을 강요하지 않는 편이 흐름을 지켜 줍니다.',
      },
    ]
  }

  const items: TimingItem[] = [
    {
      day: 7,
      title: hasStudy ? '이미 본 것을 다시 붙잡기 좋은 때' : '한 주의 기준을 정하기 좋은 때',
      why: hasStudy
        ? '월초 이 무렵은 새 단원을 열기보다 틀렸던 문제를 다시 풀어 보는 쪽이 마음이 가라앉기 쉽습니다.'
        : `${month}월 초반은 방향을 여러 갈래로 열기보다 이번 달 한 가지를 문장으로 남겨 두기 쉬운 때입니다.`,
      how: '이번 달 꼭 끝낼 일 하나를 문장으로 적어 두면 이후 날짜가 흔들려도 중심이 남습니다.',
    },
    {
      day: 12,
      title: '중요한 결정은 한 번 더 보는 때',
      why: '이 무렵은 마음이 앞서기 쉬워 계약, 지원 그리고 큰 약속이 그날 밤에 끝나 버리기 쉽습니다.',
      how: '숫자나 조건을 따로 적어 두고 그날 밤에 서명하지 않는 편이 잘 맞을 수 있습니다.',
    },
    {
      day: 18,
      title: hasPeople ? '사람과 일을 맞추기 좋은 때' : '연결을 시험하기 좋은 때',
      why: hasPeople
        ? '가까운 사람과의 대화가 열리기 쉬운 때입니다. 다만 말로만 넘기면 나중에 오해가 남습니다.'
        : '혼자 밀어붙이던 일이 다른 사람의 손과 만날 수 있는 때입니다.',
      how:
        situation === 'job_seeking'
          ? '면접이나 소개가 열려도 직무와 기한을 먼저 확인하고 감정으로 약속을 닫지 마세요.'
          : '함께할 일과 끝나는 날을 한 줄로 말해 두는 편이 도움이 됩니다.',
    },
    {
      day: 25,
      title: hasMoney ? '출입을 점검하기 좋은 때' : '마감을 정리하기 좋은 때',
      why: hasMoney
        ? '남은 돈과 나갈 돈이 한눈에 안 들어와 마음이 더 바빠지기 쉬운 때입니다.'
        : `${primary === 'career' ? '일의 마감' : '한 달의 끝'}이 겹치며 서두른 선택이 나오기 쉽습니다.`,
      how: hasMoney
        ? '들어온 금액과 나갈 금액만 한 줄로 적고 새 지출은 다음 달로 미루는 편이 잘 맞을 수 있습니다.'
        : '끝나지 않은 일을 새 일과 같은 날에 열지 않는 편이 리듬을 지켜 줍니다.',
    },
  ]

  return items
}

function buildAdvice(
  keys: InterestKey[],
  situation: LifeSituation | null,
  loveStatus: LoveStatus | null,
): string {
  const primary = keys[0]
  const status = loveStatus ?? 'solo'
  if (primary === 'love') {
    if (status === 'crush') {
      return '이번 달 한 가지. 마음에 둔 사람에게 이번 주 안에 같이 할 작은 일 하나를 구체적으로 말해 보기.'
    }
    if (status === 'dating') {
      return '이번 달 한 가지. 바쁜 주를 이유로 미루기 전에 짧은 안부라도 먼저 남기기.'
    }
    if (status === 'considering') {
      return '이번 달 한 가지. 붙잡고 싶은 이유와 멀어지고 싶은 이유를 한 줄씩 적어 본 뒤에 말하기.'
    }
    if (status === 'married') {
      return '이번 달 한 가지. 하루의 끝에서 서로의 하루를 묻는 짧은 시간을 빼놓지 않기.'
    }
    return situation === 'student'
      ? '이번 달 한 가지. 호감이 생겨도 고백처럼 무겁게 나가기 전에 상대의 하루를 물어보는 짧은 말부터 시작해 보기.'
      : '이번 달 한 가지. 새로운 자리에서 사람을 찾기보다 이미 가는 곳에서 대화를 한 마디 더 이어 보기.'
  }
  if (primary === 'study') {
    return '이번 달 한 가지. 잘하고 싶은 마음에 자료를 더 모으기 전에 이미 본 페이지를 한 번 더 읽기.'
  }
  if (primary === 'career' && situation === 'job_seeking') {
    return '이번 달 한 가지. 지원 공고를 더 모으기보다 이번 주에 실제로 넣을 한 건만 정해 서류까지 끝내기.'
  }
  if (primary === 'career' && situation === 'student') {
    return '이번 달 한 가지. 나중에 무슨 일을 할지 정하기보다 지금 하는 경험에서 남길 장면 하나를 문장으로 정리하기.'
  }
  if (primary === 'wealth' || primary === 'side') {
    return '이번 달 한 가지. 돈이 들어온 날 일부를 쓰기 전에 다른 칸으로 나누어 두기.'
  }
  if (primary === 'people' || primary === 'family') {
    return '이번 달 한 가지. 중요한 약속 전에 범위와 날짜를 한 줄로 말해 두고 감정으로만 닫지 않기.'
  }
  if (primary === 'life') {
    return '이번 달 한 가지. 무리한 주를 만들지 않도록 쉬는 날을 미리 표시해 두기.'
  }
  return '이번 달 한 가지. 무게 있는 날 앞뒤로 여유를 두고 그날 밤에 큰 결정을 끝내지 않기.'
}

export function buildMonthlyFocusReport(input: {
  now?: Date
  interests: InterestKey[]
  situation: LifeSituation | null
  loveStatus?: LoveStatus | null
}): MonthlyFocusReport {
  const now = input.now ?? new Date()
  const keys = selectFocusKeys(input.interests)
  const situation = input.situation
  const loveStatus = keys.includes('love') ? (input.loveStatus ?? 'solo') : null
  const month = now.getMonth() + 1
  const year = now.getFullYear()

  return {
    year,
    month,
    summaryParagraphs: buildSummary(month, keys, situation, loveStatus),
    topics: keys.map((key) => topicFor(key, situation, loveStatus)),
    timings: buildTimings(month, keys, situation, loveStatus),
    advice: buildAdvice(keys, situation, loveStatus),
    interestKeys: keys,
    situation,
    loveStatus,
  }
}
