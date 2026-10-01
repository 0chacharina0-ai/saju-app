import type { ElementKey, SajuResult } from './saju'
import type { NewYearFieldKey, NewYearOptions } from './newyear-report'

type YearRel = 'same' | 'sheng' | 'sheng-rev' | 'ke' | 'ke-rev' | 'neutral'

export interface FieldSnippet {
  label: string
  text: string
}

export interface NewYearFieldChapter {
  key: NewYearFieldKey
  title: string
  flow: string
  hope: string
  caution: string
  use: string
  highlight: string
  points: FieldSnippet[]
  scenesTitle: string
  scenes: FieldSnippet[]
  notes: FieldSnippet[]
  timings: FieldSnippet[]
  strategiesTitle: string
  strategies: string[]
  oneline: string
}

type MonthHit = { month: number; score: number; energy: string }

const NATURE: Record<ElementKey, string> = {
  wood: '뻗어 가며 판을 키우려는',
  fire: '드러내고 속도를 올리려는',
  earth: '모아 두고 자리를 지키려는',
  metal: '기준을 세우고 정리하려는',
  water: '흘러 길을 찾아 이으려는',
}

function months(list: number[]) {
  if (!list.length) return '해당하는 달이 뚜렷하지 않은 해'
  if (list.length === 1) return `${list[0]}월`
  if (list.length === 2) return `${list[0]}월과 ${list[1]}월`
  return `${list.slice(0, -1).map((m) => `${m}월`).join(' ')} 그리고 ${list[list.length - 1]}월`
}

function hasType(result: SajuResult, type: string) {
  return result.interactions.some((item) => item.type === type)
}

function natalHas(result: SajuResult, branch: string) {
  return result.pillars.some((pillar) => pillar.branchHanja === branch)
}

type Ctx = {
  name: string
  dm: ElementKey
  nature: string
  stemRel: YearRel
  branchRel: YearRel
  daRel: YearRel | null
  wealthEase: boolean
  careerEase: boolean
  friction: boolean
  peak: MonthHit
  second: MonthHit
  dip: MonthHit
  moveMonths: number[]
  checkMonths: number[]
  restMonths: number[]
  laterStronger: boolean
  options: NewYearOptions
  dominant: ElementKey
  weakest: ElementKey
  hasChong: boolean
  hasHe: boolean
  hasXing: boolean
  hasHai: boolean
  yearClash: boolean
  yearHe: boolean
}

function incomeWay(dm: ElementKey) {
  switch (dm) {
    case 'wood':
      return '한 번에 큰돈을 쥐기보다 사람이나 일을 키워 수입이 따라오는 방식이 잘 맞을 수 있습니다.'
    case 'fire':
      return '눈에 보이게 제안하고 성과를 보여주는 활동에서 수입의 문이 열리기 쉽습니다.'
    case 'earth':
      return '반복되는 관리, 보관, 정산처럼 자리를 지키는 일에서 돈이 모이기 쉽습니다.'
    case 'metal':
      return '기준이 분명한 전문 일이나 정리·평가가 필요한 일에서 값이 붙기 쉽습니다.'
    default:
      return '사람과 정보를 잇거나 흐름을 중개하는 일에서 수입이 움직이기 쉽습니다.'
  }
}

function leakWay(dm: ElementKey, weakest: ElementKey, friction: boolean) {
  if (friction) {
    return '급하다고 느껴지는 제안, 사람과의 공동 지출 그리고 조건을 읽기 전에 하는 계약에서 돈이 먼저 나갈 수 있습니다.'
  }
  switch (weakest) {
    case 'wood':
      return '시작은 많은데 마무리가 늦어지면 준비 비용과 수정 비용이 쌓일 수 있습니다.'
    case 'fire':
      return '분위기에 맞춰 쓰는 자리, 보여 주기 위한 지출이 커질 수 있습니다.'
    case 'earth':
      return '익숙한 고정비와 사람 체면으로 쓰는 돈을 그대로 두면 여유처럼 보이던 돈이 빠를 수 있습니다.'
    case 'metal':
      return '기준을 세우기 전에 깎고 고치는 비용이 반복될 수 있습니다.'
    default:
      return '흐름을 타려다 여러 곳에 조금씩 나눠 쓰면 한 곳이 비는 느낌이 커질 수 있습니다.'
  }
}

function bodySignal(weakest: ElementKey) {
  switch (weakest) {
    case 'wood':
      return '어깨와 목 그리고 눈의 피로가 먼저 신호를 줄 수 있습니다.'
    case 'fire':
      return '수면이 얕아지거나 마음이 빨리 뜨는 느낌이 신호를 줄 수 있습니다.'
    case 'earth':
      return '소화와 더부룩함 그리고 오후 처짐이 신호를 줄 수 있습니다.'
    case 'metal':
      return '호흡이 짧아지거나 피부와 점막이 예민해지는 느낌이 신호를 줄 수 있습니다.'
    default:
      return '허리와 순환 그리고 컨디션의 기복이 신호를 줄 수 있습니다.'
  }
}

function wealthChapter(ctx: Ctx): NewYearFieldChapter {
  const { name, peak, dip, moveMonths, checkMonths, restMonths, wealthEase, friction, yearClash, hasChong } = ctx
  return {
    key: 'wealth',
    title: '재물',
    flow: wealthEase
      ? `${name}님의 2027년 재물은 한 번에 크게 늘리기보다 새는 구멍을 막고 자리를 쌓는 쪽으로 흐를 수 있습니다.`
      : `${name}님의 2027년 재물은 들어오는 돈보다 나가는 속도와 조건을 먼저 보게 되는 쪽으로 흐를 수 있습니다.`,
    hope: wealthEase
      ? '꾸준한 수입이나 모아 둔 자원을 정리하면 연말에 여유가 남는 장면이 나타날 수 있습니다.'
      : '작은 정산과 불필요한 약정을 정리하면 흐름이 가벼워질 수 있습니다.',
    caution: friction
      ? '눈에 보이는 기회에 바로 큰돈을 넣으면 조건이 늦게 드러날 수 있습니다.'
      : '편한 지출이 쌓이면 여유처럼 보이던 돈이 빠를 수 있습니다.',
    use: `${peak.month}월처럼 움직임이 열리는 달에 큰 결정을 두고 ${dip.month}월처럼 흐름이 무거운 달에는 규모를 키우지 않는 편이 좋습니다.`,
    highlight: wealthEase
      ? `${ctx.nature} 결 위에서는 돈이 이벤트처럼 들어오기보다 반복되는 관리에서 남습니다. 올해는 벌이의 크기보다 남는 자리를 먼저 보는 것이 핵심입니다.`
      : `${ctx.nature} 결이 올해 땅의 기운과 맞물리며 수입 소식보다 지출 속도가 먼저 체감될 수 있습니다. 들어오는 숫자를 키우기 전에 나가는 길을 좁히는 해가 됩니다.`,
    points: [
      {
        label: '돈이 들어오는 방식',
        text: incomeWay(ctx.dm),
      },
      {
        label: '돈이 빠져나가는 방식',
        text: leakWay(ctx.dm, ctx.weakest, friction),
      },
      {
        label: '수입과 지출에서 주의할 부분',
        text: yearClash || hasChong
          ? '자리나 사람이 바뀌는 시기에 공동 비용과 보증성 약속이 겹치면 계산이 한 박자 늦어질 수 있습니다.'
          : ctx.laterStronger
            ? '상반기에 열어 둔 지출이 하반기 수입보다 먼저 커지지 않는지 한 줄로 적어 두는 편이 좋습니다.'
            : '하반기 전에 고정비를 한 번 줄여 두지 않으면 좋은 달이 와도 남는 폭이 얇아질 수 있습니다.',
      },
    ],
    scenesTitle: '실제 생활에서 나타날 수 있는 장면',
    scenes: [
      {
        label: '계약과 정산',
        text: `${peak.month}월 전후에는 조건이 선명해 보이는 제안이 들어올 수 있습니다. 서명 전에 기간과 책임 범위를 한 장으로 다시 적으면 나중에 정산이 수월해질 수 있습니다.`,
      },
      {
        label: '부업과 투자',
        text: wealthEase
          ? '본업 리듬을 해치지 않는 한 건만 검토하는 편이 맞습니다. 여러 개를 동시에 열면 관리 비용이 먼저 늘어날 수 있습니다.'
          : '수익 이야기보다 원금이 묶이는 기간을 먼저 보면 위험이 줄어들 수 있습니다.',
      },
      {
        label: '큰 지출과 사람과 돈',
        text: friction
          ? '함께 돈을 다루는 자리에서는 말의 온도와 실제 이체가 어긋나기 쉽습니다. 감정으로 보태기보다 각자의 몫을 숫자로 나누는 편이 안전합니다.'
          : '가까운 사람의 부탁이 편한 지출처럼 느껴질 수 있습니다. 한도가 없는 도움은 올해 재물 리듬을 흔들 수 있습니다.',
      },
    ],
    notes: [
      {
        label: '돈을 벌 때 유리한 방식',
        text: `${incomeWay(ctx.dm)} ${ctx.daRel === 'sheng' || ctx.daRel === 'sheng-rev' ? '지금 십 년 흐름도 도움을 받는 쪽에 가깝기에 혼자 벌기보다 역할을 나누면 값이 붙기 쉽습니다.' : '지금 구간에서는 속도를 올려 벌기보다 한 가지 수입원을 촘촘하게 다듬는 쪽이 맞을 수 있습니다.'}`,
      },
      {
        label: '돈이 새기 쉬운 상황',
        text: `${leakWay(ctx.dm, ctx.weakest, friction)} ${dip.month}월처럼 흐름이 무거운 달에는 할인처럼 보이는 선결제와 감정의 큰돈이 겹치기 쉽습니다.`,
      },
    ],
    timings: [
      {
        label: '움직임을 키워볼 만한 시기',
        text: moveMonths.length
          ? `${months(moveMonths)}에는 제안과 정산이 잘 맞을 수 있습니다. 규모는 한 단계만 키우고 결과는 숫자로 확인하는 편이 좋습니다.`
          : '올해는 크게 키우는 달보다 지키는 달이 더 길게 나타납니다.',
      },
      {
        label: '계약이나 투자를 신중하게 볼 시기',
        text: `${months(restMonths.length ? restMonths : [dip.month])}에는 조건을 다시 읽고 결정을 미뤄도 늦지 않습니다.`,
      },
      {
        label: '정리와 점검에 적합한 시기',
        text: checkMonths.length
          ? `${months(checkMonths)}에는 구독, 이체, 미수금을 한 줄로 정리하기 좋습니다.`
          : `${ctx.second.month}월을 전후로 장부를 한 번 맞춰 두면 이후 선택이 가벼워질 수 있습니다.`,
      },
    ],
    strategiesTitle: '현실적인 재물 전략 3가지',
    strategies: [
      '수입이 늘기 전에 고정 지출 한 줄을 먼저 줄이기',
      `${peak.month}월의 큰 결정은 조건표를 만든 뒤에 하기`,
      '사람과 돈을 같은 자리에서 감정으로 섞지 않기',
    ],
    oneline: wealthEase
      ? '2027년 재물 한 줄 전략 · 벌이를 자랑하기보다 남는 자리를 먼저 설계하세요.'
      : '2027년 재물 한 줄 전략 · 들어오는 소식을 쫓기보다 나가는 길을 먼저 좁히세요.',
  }
}

function careerChapter(ctx: Ctx): NewYearFieldChapter {
  const { name, careerEase, friction, peak, dip, hasXing, yearClash, laterStronger } = ctx
  return {
    key: 'career',
    title: '커리어·직업',
    flow: careerEase
      ? `${name}님의 2027년 일은 새 판을 여러 개 열기보다 이미 맡은 일을 눈에 보이게 키우는 쪽으로 흐를 수 있습니다.`
      : `${name}님의 2027년 일은 속도 경쟁보다 역할과 경계를 다시 정하는 쪽으로 흐를 수 있습니다.`,
    hope: careerEase
      ? '실적이 드러나거나 역할이 분명해지는 제안이 들어올 가능성이 커질 수 있습니다.'
      : '일의 범위를 줄이거나 방식을 바꾸면 소모가 줄어드는 장면이 나타날 수 있습니다.',
    caution: friction
      ? '성과를 빨리 보여 주려다 사람과 일정이 한꺼번에 꼬일 수 있습니다.'
      : '익숙한 방식만 고집하면 기회가 옆을 지나갈 수 있습니다.',
    use: '이동이나 확장은 한 번에 결정하지 말고 조건과 일정부터 적어 본 뒤 움직임이 열리는 달에 실행하는 것이 좋습니다.',
    highlight: careerEase
      ? '올해 일의 핵심은 더 많은 직함이 아니라 맡은 일의 윤곽이 밖에서 읽히게 만드는 데 있습니다. 직장, 프리랜서, 사업, 취업 준비 모두 같은 결입니다.'
      : '올해 일의 핵심은 속도를 자랑하는 것이 아니라 역할의 경계를 분명히 하는 데 있습니다. 어디서 일하든 범위가 흐리면 소모가 먼저 커질 수 있습니다.',
    points: [
      {
        label: '2027년 커리어의 핵심 방향',
        text: `${ctx.nature} 결은 ${careerEase ? '이미 손에 있는 일을 키울 때' : '역할을 나누고 방법을 바꿀 때'} 살아납니다. 새 이름표를 여러 개 달기보다 한 줄 성과를 선명히 하는 해가 됩니다.`,
      },
      {
        label: '직업적으로 활용하면 좋은 강점',
        text: ctx.dominant === ctx.dm
          ? '타고난 결이 일의 전면에도 잘 드러나므로 본인이 잘하는 방식을 숨기지 않는 편이 좋습니다.'
          : `일의 겉면은 ${ctx.dominant === 'wood' ? '확장' : ctx.dominant === 'fire' ? '노출' : ctx.dominant === 'earth' ? '안정' : ctx.dominant === 'metal' ? '정리' : '연결'} 쪽으로 잘 보이고 속은 ${ctx.nature} 리듬을 지키는 조합이 편할 수 있습니다.`,
      },
    ],
    scenesTitle: '상황별 행동 전략',
    scenes: [
      {
        label: '현재 자리를 유지하는 경우',
        text: careerEase
          ? '맡은 일의 결과물을 주기적으로 보이게 정리하면 평가와 다음 역할이 따라올 가능성이 커질 수 있습니다. 야근으로 양을 늘리기보다 기준을 짧게 합의하는 편이 맞습니다.'
          : '범위를 늘려 달라는 요청이 들어와도 일정과 우선순위를 다시 적고 받는 편이 소모를 줄일 수 있습니다.',
      },
      {
        label: '이직이나 이동을 고민하는 경우',
        text: yearClash || ctx.hasChong
          ? '이동 자체가 나쁜 흐름은 아닙니다. 다만 조건과 팀의 일하는 방식을 확인하기 전에 감정으로 옮기면 같은 소모가 반복될 수 있습니다.'
          : `${peak.month}월처럼 움직임이 열리는 달에 대화를 열고 ${dip.month}월에는 최종 답을 미뤄도 됩니다.`,
      },
      {
        label: '새로운 일을 시작하거나 확장하는 경우',
        text: laterStronger
          ? '상반기에는 시범 한 건만 운영하고 하반기에 규모를 보는 편이 리듬과 맞을 수 있습니다.'
          : '하반기 전에 한 가지를 접을 목록을 만들지 않으면 확장이 부담으로 남을 수 있습니다.',
      },
      {
        label: '사람과 함께 일할 때',
        text: hasXing || friction
          ? '말로는 합의된 듯해도 일정과 책임이 어긋나기 쉽습니다. 회의가 끝난 뒤 한 줄로 역할을 남기는 습관이 올해는 특히 도움이 됩니다.'
          : '도움을 주고받는 장면이 일의 성과로 이어질 수 있습니다. 다만 칭찬과 실제 후속을 구분해 보면 협업이 가벼워집니다.',
      },
    ],
    notes: [
      {
        label: '피해야 할 선택 3가지',
        text: `성과를 일주일 안에 증명하려 일정을 겹치기. 조건을 적지 않은 채 이동을 약속하기. ${dip.month}월처럼 무거운 달에 사업 범위와 사람 문제를 한 번에 열기.`,
      },
    ],
    timings: [
      {
        label: '성과가 드러나기 쉬운 시기',
        text: `${months(ctx.moveMonths.length ? ctx.moveMonths.slice(0, 3) : [peak.month])}에는 결과물을 밖에 내보이기 좋습니다. 발표, 포트폴리오, 견적처럼 형태가 있는 것이 유리합니다.`,
      },
      {
        label: '준비가 필요한 시기',
        text: `${months(ctx.restMonths.length ? ctx.restMonths : [dip.month])}에는 새 판을 열기보다 실력과 자료를 모아 두는 편이 다음 선택을 쉽게 만듭니다.`,
      },
    ],
    strategiesTitle: '2027년 일 전략 3가지',
    strategies: [
      '역할과 마감을 보이는 곳에 적기',
      `${peak.month}월에는 결과물을 미루지 않기`,
      '이동은 감정 다음이 아니라 조건 다음에 결정하기',
    ],
    oneline: careerEase
      ? '2027년 커리어 한 줄 전략 · 새 판을 벌이기보다 맡은 일의 윤곽을 선명히 하세요.'
      : '2027년 커리어 한 줄 전략 · 속도 대신 역할의 경계를 먼저 고치세요.',
  }
}

function loveChapter(ctx: Ctx): NewYearFieldChapter {
  const { name, options, peak, dip, friction, hasHe, yearHe, moveMonths, restMonths } = ctx
  const married = options.maritalStatus === 'married'
  const divorced = options.maritalStatus === 'divorced'
  return {
    key: 'love',
    title: '연애·인연',
    flow: married
      ? `${name}님에게 2027년 인연은 새로운 만남보다 가까운 관계의 리듬을 다시 맞추는 쪽으로 흐를 수 있습니다.`
      : divorced
        ? `${name}님에게 2027년 인연은 바로 다음 관계를 열기보다 자기 리듬을 먼저 회복하는 쪽으로 흐를 수 있습니다.`
        : `${name}님에게 2027년 인연은 많이 만나기보다 질을 가리는 쪽으로 흐를 수 있습니다.`,
    hope: married
      ? '함께 목표를 나누거나 생활의 규칙을 다시 정하면 관계가 한결 안정되는 장면이 나타날 수 있습니다.'
      : `${peak.month}월처럼 움직임이 잘 맞는 달에는 소개나 재회처럼 실제 장면이 열릴 가능성이 커질 수 있습니다.`,
    caution: married
      ? friction
        ? '감정이 앞서는 달에는 말의 온도가 쉽게 올라갈 수 있습니다.'
        : '편해졌다고 대화를 미루면 작은 오해가 남을 수 있습니다.'
      : divorced
        ? '외로움이 커지는 달에는 조건을 확인하기 전에 마음을 먼저 주는 선택이 나오기 쉽습니다.'
        : `${dip.month}월처럼 마찰이 큰 달에는 설레임만 보고 속도를 올리기 쉽습니다.`,
    use: married
      ? '중요한 이야기는 바쁜 주를 피하고 둘 다 여유가 있는 날에 다루는 편이 좋습니다.'
      : divorced
        ? '만남 자리에는 나가되 성급한 약속보다 서로의 생활 패턴을 지켜보는 시간이 필요합니다.'
        : '만남의 횟수보다 말과 행동이 같은지를 기준으로 두고 관계를 살펴보는 것이 좋습니다.',
    highlight: married
      ? '올해 연애의 핵심은 이벤트가 아니라 일상의 리듬을 다시 맞추는 데 있습니다. 말의 온도와 실제 행동이 같은 주가 늘어나면 관계가 숨 쉬기 쉽습니다.'
      : divorced
        ? '올해 인연의 핵심은 빈 자리를 빨리 채우는 것이 아니라 자기 생활이 먼저 안정되는 데 있습니다. 그 위에 들어온 만남이 오래가기 쉽습니다.'
        : '올해 인연의 핵심은 만남의 숫자가 아니라 한 사람의 말이 행동으로 이어지는지 보는 데 있습니다.',
    points: [
      {
        label: '2027년 연애의 핵심 흐름',
        text: hasHe || yearHe
          ? '가까운 사람과 연결이 깊어질 수 있는 해입니다. 다만 깊어지는 속도와 서로의 생활 패턴이 맞는지는 별개로 살펴야 합니다.'
          : friction
            ? '마음이 빨리 움직이고 오해도 빨리 생길 수 있는 해입니다. 속도를 한 박자 늦추면 관계가 선명해질 수 있습니다.'
            : `${ctx.nature} 결은 관계를 천천히 키울 때 편합니다. 서두르는 고백보다 반복되는 만남의 질이 올해를 가릅니다.`,
      },
    ],
    scenesTitle: '관계의 장면에서 나타날 수 있는 흐름',
    scenes: [
      {
        label: '혼자인 시기',
        text: `${peak.month}월 전후로는 소개, 모임, 오래된 인연의 재연락처럼 자연스러운 연결이 열릴 가능성이 커질 수 있습니다. 억지로 자리를 만들기보다 이미 있는 모임에 얼굴을 비추는 편이 가볍습니다.`,
      },
      {
        label: '호감이나 썸',
        text: '자주 연락하는 것과 서로를 책임질 준비가 된 것은 다를 수 있습니다. 생활 시간대와 약속 지키는 태도를 보면 다음 단계가 읽히기 쉽습니다.',
      },
      {
        label: '이미 연애 중인 경우',
        text: married
          ? '함께 쓰는 돈, 주말 리듬, 가족 일정처럼 현실 주제가 관계의 온도를 가릅니다. 미룬 대화를 좋은 달에 꺼내 보면 공기가 바뀔 수 있습니다.'
          : '관계가 편해질수록 확인을 안 하게 될 수 있습니다. 작은 약속을 지키는 장면이 신뢰로 쌓입니다.',
      },
      {
        label: '재회나 새로운 만남',
        text: divorced
          ? '과거를 빨리 덮으려 새 사람을 고르면 비슷한 패턴이 반복될 수 있습니다. 상대의 말보다 세 번의 약속을 지켜 보는 시간이 필요합니다.'
          : '재회는 그리움만으로 열기보다 예전에 반복된 장면이 바뀌었는지를 보는 편이 좋습니다. 새 만남은 설레임 다음의 생활 리듬을 확인하면 후회가 줄어듭니다.',
      },
    ],
    notes: [
      {
        label: '어떤 사람과 인연이 맞기 쉬운지',
        text: ctx.dm === 'wood' || ctx.dm === 'water'
          ? '성장과 대화를 허용하는 사람, 일정을 존중하는 사람과 호흡이 맞기 쉽습니다. 통제로 관계를 고정하려는 사람과는 올해 마찰이 커질 수 있습니다.'
          : ctx.dm === 'fire'
            ? '솔직하게 반응해 주는 사람과는 금방 가까워질 수 있습니다. 다만 열기만 있고 후속이 없는 관계는 쉽게 식을 수 있습니다.'
            : '말보다 생활이 안정된 사람, 약속을 숫자처럼 지키는 사람과 오래가기 쉽습니다.',
      },
      {
        label: '연애에서 반복하기 쉬운 실수',
        text: `${dip.month}월처럼 무거운 달에 외로움으로 속도를 올리는 것. 상대의 잠재력만 보고 현재 행동을 건너뛰는 것. 중요한 말을 바쁜 주에 던지고 오해를 키우는 것.`,
      },
    ],
    timings: [
      {
        label: '관계가 움직이기 쉬운 시기',
        text: `${months(moveMonths.length ? moveMonths.slice(0, 4) : [peak.month])}에는 소개나 진지한 대화가 자연스럽게 열릴 수 있습니다.`,
      },
      {
        label: '감정적으로 속도를 늦춰야 하는 시기',
        text: `${months(restMonths.length ? restMonths : [dip.month])}에는 고백, 동거, 이별처럼 큰 말을 급하게 꺼내지 않는 편이 좋습니다.`,
      },
    ],
    strategiesTitle: '2027년 연애 전략 3가지',
    strategies: [
      '말과 행동이 같은 사람만 다음 단계로 두기',
      `${peak.month}월의 연결은 미루지 말고 ${dip.month}월의 큰 결정은 미루기`,
      '만남의 횟수보다 서로의 생활 리듬이 맞는지를 보기',
    ],
    oneline: married
      ? '2027년 연애 한 줄 전략 · 이벤트보다 일상의 리듬을 다시 맞추세요.'
      : '2027년 연애 한 줄 전략 · 설레임 다음의 행동을 기준으로 거리를 정하세요.',
  }
}

function peopleChapter(ctx: Ctx): NewYearFieldChapter {
  const { name, friction, hasChong, hasHai, hasHe, peak, dip, options, moveMonths, restMonths } = ctx
  return {
    key: 'people',
    title: '인간관계',
    flow: friction
      ? `${name}님의 2027년 관계는 사람을 늘리기보다 가까운 몇 사람의 신뢰가 시험대에 오르는 쪽으로 흐를 수 있습니다.`
      : `${name}님의 2027년 관계는 넓은 인맥보다 함께 일을 나눌 수 있는 사람이 선명해지는 쪽으로 흐를 수 있습니다.`,
    hope: '도움을 주고받는 장면이 생기면 그 인연이 연말까지 이어질 가능성이 커질 수 있습니다.',
    caution: '말만 앞서는 제안이나 감정적인 편들기에 휘말리면 에너지가 빠질 수 있습니다.',
    use: options.hasChildren
      ? '중요한 부탁은 글로 남기고 아이와 관련된 일정은 흐름이 무거운 달에 겹치지 않게 두는 편이 좋습니다.'
      : '중요한 부탁은 글로 남기고 사람의 말보다 실제 후속을 보고 거리를 정하는 편이 좋습니다.',
    highlight: friction || hasChong
      ? '올해 사람을 대하는 기본은 호의를 거절하는 것이 아니라 약속의 형태를 분명히 하는 것입니다. 가까운 사이일수록 말로만 남는 부탁이 관계를 무겁게 할 수 있습니다.'
      : '올해 사람을 대하는 기본은 많이 아는 것이 아니라 한 번의 협업을 끝까지 해내는 것입니다. 그 과정에서 남는 사람이 연말의 인맥이 됩니다.',
    points: [
      {
        label: '도움을 받을 가능성이 있는 관계',
        text: hasHe || ctx.daRel === 'sheng' || ctx.daRel === 'sheng-rev'
          ? '이미 일이나 생활에서 한 번 도움을 주고받은 사람에게 다시 길이 열릴 수 있습니다. 새로운 거물보다 검증된 실무 파트너가 올해는 더 힘이 됩니다.'
          : `${peak.month}월 전후에 소개로 들어온 사람은 바로 큰 부탁보다 작은 협업으로 호흡을 보면 좋습니다.`,
      },
      {
        label: '내가 도움을 주게 되는 관계',
        text: ctx.nature.includes('지키') || ctx.dm === 'earth'
          ? '주변에서 정리와 중간 조율을 요청하는 장면이 늘어날 수 있습니다. 도와주되 일정과 비용을 먼저 말하면 관계가 비틀리지 않습니다.'
          : '의견을 먼저 달라는 자리가 생길 수 있습니다. 감정의 편들기까지 떠맡으면 나중에 양쪽에서 소모될 수 있습니다.',
      },
    ],
    scenesTitle: '실제 대화와 협업에서 나타날 수 있는 장면',
    scenes: [
      {
        label: '가까운 관계',
        text: hasHai || friction
          ? '겉으로는 평온해도 속말이 어긋나기 쉽습니다. 서운함을 돌려서 말하지 말고 한 가지 사실만 전달하면 갈등이 커지기 전에 정리될 수 있습니다.'
          : '편하다는 이유로 약속을 느슨히 하면 신뢰가 얇아질 수 있습니다. 가까운 사이일수록 시간과 돈을 분명히 하는 편이 오히려 관계를 지킵니다.',
      },
      {
        label: '직장과 사회생활',
        text: '회의에서는 동의한 듯해도 후속 메시지가 없으면 일이 멈출 수 있습니다. 협업은 공개된 기록으로 남기고 감정적인 줄 세우기에는 거리를 두는 해가 됩니다.',
      },
      {
        label: '새로운 사람을 만날 때의 기준',
        text: '소개가 화려해도 세 번의 약속과 한 번의 정산을 보면 관계가 읽힙니다. 올해는 첫인상보다 후속이 기준이 되는 편이 안전합니다.',
      },
      {
        label: '거리를 두는 것이 도움이 되는 관계',
        text: '매번 급한 돈이나 편들기를 요청하고 결과가 없는 관계, 내 일정을 무시하고 호의를 당연하게 여기는 관계는 올해 에너지를 빼기 쉽습니다.',
      },
    ],
    notes: [],
    timings: [
      {
        label: '관계가 좋아지기 쉬운 시기',
        text: `${months(moveMonths.length ? moveMonths.slice(0, 4) : [peak.month])}에는 감사 인사, 작은 협업, 소개를 열기 좋습니다.`,
      },
      {
        label: '갈등을 조심해서 볼 시기',
        text: `${months(restMonths.length ? restMonths : [dip.month])}에는 단체 대화와 금전 정산을 같은 날에 겹치지 않게 두는 편이 좋습니다.`,
      },
    ],
    strategiesTitle: '2027년 인간관계 전략 3가지',
    strategies: [
      '중요한 부탁은 글로 남기기',
      '말보다 후속 행동을 보고 거리 정하기',
      options.hasChildren
        ? '아이 관련 일정과 어른의 갈등 대화를 같은 주에 몰아넣지 않기'
        : '감정적인 편들기 자리에는 바로 서지 않기',
    ],
    oneline: friction
      ? '2027년 인간관계 한 줄 전략 · 사람을 늘리기보다 약속의 형태를 분명히 하세요.'
      : '2027년 인간관계 한 줄 전략 · 한 번의 협업을 끝까지 해낸 사람을 남기세요.',
  }
}

function healthChapter(ctx: Ctx): NewYearFieldChapter {
  const { name, peak, dip, moveMonths, restMonths, laterStronger, weakest } = ctx
  return {
    key: 'health',
    title: '건강·생활',
    flow: `${name}님의 2027년 몸과 생활은 의욕이 앞서는 달과 회복이 필요한 달이 분명하게 갈릴 수 있습니다.`,
    hope: '생활 리듬을 지키면 집중이 오래가는 달이 이어질 수 있습니다.',
    caution: `${dip.month}월처럼 흐름이 무거운 달에는 수면과 소화 그리고 어깨·목의 긴장이 먼저 신호를 줄 수 있습니다.`,
    use: '바쁜 주를 몰아넣지 말고 움직임이 큰 달 앞뒤로 쉬는 날을 미리 비워 두는 것이 좋습니다.',
    highlight: laterStronger
      ? '올해 생활의 핵심은 상반기에 의욕을 다 쓰지 않는 것입니다. 하반기에 할 일이 남아 있으므로 수면과 식사 리듬을 먼저 고정하는 편이 좋습니다.'
      : '올해 생활의 핵심은 좋은 달에 일정을 몰아넣지 않는 것입니다. 리듬이 한 번 무너지면 쉬는 달에도 회복이 늦어질 수 있습니다.',
    points: [
      {
        label: '2027년 생활 리듬의 핵심',
        text: `${ctx.nature} 결은 몰아서 해낸 뒤 멈추는 패턴과 잘 맞거나 잘 부딪힙니다. 올해는 활동량과 회복을 같은 주에 배치해야 컨디션이 유지될 수 있습니다.`,
      },
      {
        label: '스트레스가 쌓이기 쉬운 생활 패턴',
        text: '마감, 사람 약속, 큰 지출 결정을 같은 날에 겹치면 수면이 먼저 흔들릴 수 있습니다. 화면을 늦게까지 보는 습관이 더해지면 다음 날 판단이 거칠어질 수 있습니다.',
      },
    ],
    scenesTitle: '수면, 식사, 휴식의 현실적인 조언',
    scenes: [
      {
        label: '수면',
        text: `${dip.month}월처럼 흐름이 무거운 시기에는 취침 시각을 한 시간 앞당기는 것만으로도 다음 날 선택이 가벼워질 수 있습니다. 밤늦게 큰 대화를 열지 않는 편이 좋습니다.`,
      },
      {
        label: '식사',
        text: `${bodySignal(weakest)} 끼니를 거르고 한 번에 몰아 먹으면 컨디션 기복이 커질 수 있으니 바쁜 주에도 한 끼의 시간만은 고정해 보세요.`,
      },
      {
        label: '휴식과 일정 배치',
        text: `${months(moveMonths.slice(0, 3))}처럼 움직임이 큰 달 앞뒤로 반나절 공백을 미리 비워 두면 활동의 질이 떨어지지 않습니다. 쉬는 날을 보상처럼 뒤로 미루지 않는 것이 올해 전략입니다.`,
      },
    ],
    notes: [
      {
        label: '컨디션을 안정적으로 유지하는 방법',
        text: '매일 새로운 루틴을 만들기보다 수면, 식사, 가벼운 움직임 세 가지만 같은 시각에 두세요. 몸이 먼저 신호를 주면 일정을 줄이는 쪽이 약을 더하는 쪽보다 낫습니다.',
      },
    ],
    timings: [
      {
        label: '활동량이 올라가기 쉬운 시기',
        text: `${months(moveMonths.length ? moveMonths : [peak.month])}에는 의욕이 앞서므로 운동이나 일정 추가는 한 가지만 넣는 편이 좋습니다.`,
      },
      {
        label: '회복을 우선해야 하는 시기',
        text: `${months(restMonths.length ? restMonths : [dip.month])}에는 새 습관을 시작하기보다 잠을 지키고 약속을 줄이는 편이 좋습니다.`,
      },
    ],
    strategiesTitle: '2027년 생활 전략 3가지',
    strategies: [
      '바쁜 주와 쉬는 날을 미리 달력에 짝으로 넣기',
      `${dip.month}월에는 수면과 식사 시각을 고정하기`,
      '마감과 감정 대화를 같은 밤에 겹치지 않기',
    ],
    oneline: '2027년 건강·생활 한 줄 전략 · 의욕이 앞서는 달일수록 쉬는 날을 먼저 비워 두세요.',
  }
}

export function buildFieldChapters(input: {
  name: string
  result: SajuResult
  options: NewYearOptions
  stemRel: YearRel
  branchRel: YearRel
  peak: MonthHit
  second: MonthHit
  dip: MonthHit
  moveMonths: number[]
  checkMonths: number[]
  restMonths: number[]
  laterStronger: boolean
}): NewYearFieldChapter[] {
  const { result } = input
  const dm = result.dayMaster.key
  const dy = result.currentDaYunIndex >= 0 ? result.daYun[result.currentDaYunIndex] : null
  const daRel = dy
    ? ((): YearRel => {
        const a = dm
        const b = dy.ganElement.key
        if (a === b) return 'same'
        const sheng: Record<ElementKey, ElementKey> = {
          wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood',
        }
        if (sheng[a] === b) return 'sheng'
        if (sheng[b] === a) return 'sheng-rev'
        const ke: Record<ElementKey, ElementKey> = {
          wood: 'earth', fire: 'metal', earth: 'water', metal: 'wood', water: 'fire',
        }
        if (ke[a] === b) return 'ke'
        if (ke[b] === a) return 'ke-rev'
        return 'neutral'
      })()
    : null

  const ctx: Ctx = {
    name: input.name,
    dm,
    nature: NATURE[dm],
    stemRel: input.stemRel,
    branchRel: input.branchRel,
    daRel,
    wealthEase: input.branchRel === 'sheng' || input.branchRel === 'sheng-rev' || input.branchRel === 'same',
    careerEase: input.stemRel === 'sheng' || input.stemRel === 'sheng-rev' || input.stemRel === 'same',
    friction: input.stemRel === 'ke' || input.stemRel === 'ke-rev' || input.branchRel === 'ke' || input.branchRel === 'ke-rev',
    peak: input.peak,
    second: input.second,
    dip: input.dip,
    moveMonths: input.moveMonths,
    checkMonths: input.checkMonths,
    restMonths: input.restMonths,
    laterStronger: input.laterStronger,
    options: input.options,
    dominant: result.dominant.key,
    weakest: result.weakest.key,
    hasChong: hasType(result, '지지충') || hasType(result, '천간충'),
    hasHe: hasType(result, '지지육합') || hasType(result, '천간합') || hasType(result, '지지삼합'),
    hasXing: hasType(result, '지지형'),
    hasHai: hasType(result, '지지해'),
    yearClash: natalHas(result, '丑'),
    yearHe: natalHas(result, '午'),
  }

  return [wealthChapter(ctx), careerChapter(ctx), loveChapter(ctx), peopleChapter(ctx), healthChapter(ctx)]
}
