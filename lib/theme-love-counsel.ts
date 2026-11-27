import type { ElementKey, Pillar, SajuResult } from '@/lib/saju'
import { withEunNeun, withGwaWa, withIGa } from '@/lib/text-utils'
import type { LoveMarriageScan, SpouseStarPlace, TenKind } from '@/lib/theme-love-marriage'
import type { ThemeDeepPage } from '@/lib/theme-wealth-pages'

/**
 * 연애 PART 01~03
 * 사용 필드: 일간, 일지(배우자궁), 월지(사회 만남), 관성/재성 위치, 도화(년·일 삼합, 있을 때만),
 * 일지 십성, 일지 합·충(있을 때만), 세운 dating 점수(시기만).
 * 오행은 일지·월지 성질을 말할 때 쓴다. 없는 글자로 결론을 만들지 않는다.
 */

export type LovePartDraft = {
  headline: string
  evidence: string
  cards: { label: string; text: string }[]
  body: string[]
  tip: string
}

export type LoveCounselScan = {
  dayStemKr: string
  dayBranchKr: string
  dayBranchEl: ElementKey
  dayBranchKind: TenKind
  monthBranchKr: string
  monthBranchEl: ElementKey
  spouseStar: 'officer' | 'wealth'
  spouseStarName: string
  spouseStarGloss: string
  starPlaces: SpouseStarPlace[]
  starInDayPalace: boolean
  peachHanja: string | null
  peachInChart: boolean
  palaceHe: boolean
  palaceHeLabel: string | null
  palaceChong: boolean
  palaceChongLabel: string | null
  hourUnknown: boolean
  datingHintYear: number | null
  datingIsCurrent: boolean
  datingHintScore: number | null
  datingHintGanZhi: string | null
  datingHintReasons: string[]
}

const PEACH_OF: Record<string, string> = {
  寅: '卯',
  午: '卯',
  戌: '卯',
  巳: '午',
  酉: '午',
  丑: '午',
  申: '酉',
  子: '酉',
  辰: '酉',
  亥: '子',
  卯: '子',
  未: '子',
}

const SHENG_FROM: Record<ElementKey, ElementKey> = {
  wood: 'water',
  fire: 'wood',
  earth: 'fire',
  metal: 'earth',
  water: 'metal',
}
const KE_TO: Record<ElementKey, ElementKey> = {
  wood: 'earth',
  fire: 'metal',
  earth: 'water',
  metal: 'wood',
  water: 'fire',
}

const PILLAR_KR: Record<Pillar['key'], string> = {
  year: '연주',
  month: '월주',
  day: '일주',
  hour: '시주',
}

const LAYER_KR: Record<SpouseStarPlace['layer'], string> = {
  stem: '천간',
  branch: '지지',
  hidden: '지장간',
}

const KIND_NATURE: Record<TenKind, string> = {
  peer: '나와 같은 오행이라 가까운 사람과 힘이 겹치는 성질',
  resource: '나를 기르는 오행이라 돌봄을 주고받는 성질',
  output: '내가 생하는 오행이라 말과 표현이 나가는 성질',
  officer: '나를 극하는 오행이라 기준과 책임이 걸리는 성질',
  wealth: '내가 극하는 오행이라 생활의 자리를 다루는 성질',
}

const BANNED = [
  /쉽습니다/,
  /수도 있습니다/,
  /로 읽힙니다/,
  /일 수 있습니다/,
  /전통에서는/,
  /상징과 실제/,
  /라고 보지 않습니다/,
  /읽힙니다라/,
  /무 중심/,
  /정해로/,
  /반드시 결혼/,
  /올해 안에 결혼/,
  /뚜렷하지 않/,
  /같이 봤어요/,
  /없습니다/,
  /인연이 열/,
  /축해합/,
  /축해 육합/,
  /밥과 일정/,
  /밥이랑/,
]

const JOIN_BUG = /(?:습니다|해요|예요|이에요|보여요|갑니다|둡니다)\s+(?:연락|사귀|상대|당신|그래서)/

type StemCopy = {
  headline: string
  nature: string
  lead: string
  scene: string
  altScene: string
  hurt: string
  tip: string
  altTip: string
}

const STEM_ME: Record<string, StemCopy> = {
  갑: {
    headline: '마음이 정해지면 다음 약속을 먼저 꺼내는 사람입니다',
    nature: '갑목은 방향을 정해 밀고 가는 성질이라 마음이 붙으면 다음 일정을 먼저 정해요',
    lead: '마음이 정해지면 상대 답을 기다리기 전에 다음 약속을 먼저 꺼내는 편이에요',
    scene: '주말에 뭐 할지 상대가 말하기도 전에 식당이랑 시간을 정해 보내요. 상대는 끼지 못했다고 느껴요.',
    altScene: '다음 주 일정을 혼자 잡아 두고 상대 답을 기다려요. 상대는 통보받았다고 읽어요.',
    hurt: '상대가 결정을 미루면 혼자 결론을 내고 상대는 통보받았다고 읽어요',
    tip: '다음 약속을 적기 전에 상대 근무부터 한 줄로 물어요. 상대가 고른 시간도 한 번은 받아 주세요.',
    altTip: '장소는 당신이 골라도 시간은 상대에게 고르게 해요.',
  },
  을: {
    headline: '상대 반응을 살핀 뒤에야 마음을 여는 사람입니다',
    nature: '을목은 자리를 살핀 뒤에 뿌리를 내리는 성질이라 상대 온도를 확인한 뒤에야 호감을 말해요',
    lead: '상대가 먼저 다가오거나 두세 번 만난 뒤에야 호감을 드러내는 편이에요',
    scene: '데이트 장소가 마음에 안 들어도 괜찮다고 해요. 집에 와서 혼자 쌓아 두었다가 나중에 한 번에 말해요.',
    altScene: '거절할까 봐 먼저 연락을 미뤄요. 상대는 당신이 바쁜 줄 알아요.',
    hurt: '싫은 소리를 참아 두었다가 나중에 한꺼번에 나와요. 상대는 갑작스럽다고 해요',
    tip: '불편하면 그날 한 문장만 말해요. 참아 두면 상대는 즐거운 줄 압니다.',
    altTip: '오늘은 어렵다고 먼저 말해도 관계가 끝나지 않아요. 다른 날을 같이 고르면 됩니다.',
  },
  병: {
    headline: '호감이 생기면 말과 답이 바로 필요한 사람입니다',
    nature: '병화는 드러내며 밝히는 성질이라 마음이 생기면 톡과 표정이 바로 나와요',
    lead: '호감이 생기면 눈빛과 답이 바로 필요한 편이에요',
    scene: '썸일 때는 자정에도 답을 해요. 사귀고 나면 바빠서 답을 미루고 상대는 버림받았다고 읽어요.',
    altScene: '같이 있을 땐 밝은데 떨어져 있으면 톡이 끊겨요. 상대는 온도가 떨어졌다고 느껴요.',
    hurt: '답이 늦으면 마음이 식었다고 단정하고 상대는 오해라고 해요',
    tip: '바쁠 때는 언제 답할지 한 줄만 남겨요. 침묵을 관심 끊김으로 단정하지 마세요.',
    altTip: '하루에 긴 통화 대신 짧은 안부라도 끊기지 않게 해요.',
  },
  정: {
    headline: '한 사람에게 오래 마음을 두고 천천히 가까워지는 사람입니다',
    nature: '정화는 한곳에 오래 남는 성질이라 호감이 있어도 고백을 미루고 곁을 지킵니다',
    lead: '한 사람에게 오래 마음을 두고 천천히 가까워지는 편이에요',
    scene: '호감이 있어도 고백을 미뤄요. 상대는 친구로만 남고 당신은 타이밍을 놓쳤다고 후회해요.',
    altScene: '서운함을 삼키다가 나중에 한꺼번에 말해요. 상대는 듣지도 못했다고 해요.',
    hurt: '속마음을 삼키다가 한 번에 나와요. 상대는 듣지도 못했다고 해요',
    tip: '속마음은 며칠에 한 번이라도 말로 꺼내요. 침묵만 길면 상대가 관심을 못 읽습니다.',
    altTip: '단둘이 남는 시간을 먼저 만들어요. 큰 자리보다 그 대화가 관계를 버팁니다.',
  },
  무: {
    headline: '책임을 질 수 있을 때 관계를 여는 사람입니다',
    nature: '무토는 자리를 지키고 책임을 지려는 성질이라 시간을 맞출 수 있을 때 관계를 열어요',
    lead: '보고 싶다는 말보다 주말 일정을 맞추는 쪽으로 마음을 보여 주는 편이에요',
    scene: '보고 싶다는 말 대신 주말 일정을 맞춰요. 상대는 정이 없다고 읽고 당신은 시간을 냈다고 생각해요.',
    altScene: '화가 나면 일로 대화를 미뤄요. 상대는 피한다고 느껴요.',
    hurt: '화가 나면 일로 대화를 미뤄요. 상대는 피한다고 느껴요',
    tip: '시간을 지키는 것과 보고 싶다는 말을 같이 해요. 일정만으로는 마음이 안 전해집니다.',
    altTip: '갈등은 날짜를 정해 다시 말해요. 일을 핑계로 미루지 마세요.',
  },
  기: {
    headline: '마음을 바로 드러내기보다 자리를 지키며 관계를 이어 가는 사람입니다',
    nature: '기토는 음토라 드러내기보다 사람을 품고 자리를 다스리는 성질이에요',
    lead: '마음이 있어도 바로 고백하기보다 자리를 지키며 만남을 이어 가는 편이에요',
    scene: '좋아하면서도 먼저 연인이라고 말하기보다 만남을 이어 가요. 상대는 친구인지 연인인지 헷갈려요.',
    altScene: '갈등이 생겨도 바로 따지기보다 자리를 먼저 수습해요. 속말은 뒤에 나와요.',
    hurt: '서운해도 바로 말하기보다 혼자 정리하다 나중에 한꺼번에 나와요',
    tip: '관계가 이어지고 있다면 이번 주에 원하는 말을 한 문장만이라도 먼저 꺼내요.',
    altTip: '싫다고 한 문장 말해도 자리를 지키면 관계가 더 편해집니다.',
  },
  경: {
    headline: '애매한 사이를 빨리 정리하려는 사람입니다',
    nature: '경금은 경계를 분명히 하려는 성질이라 답이 애매하면 관계를 끝내는 말이 먼저 나와요',
    lead: '애매한 사이가 길어지면 정리하는 말이 먼저 나오는 편이에요',
    scene: '답이 애매하면 관계를 끝내는 말이 먼저 나가요. 상대는 아직 생각 중인데 통보를 받아요.',
    altScene: '다툴 때 틀린 점을 바로 짚어요. 상대는 혼난다고 위축돼요.',
    hurt: '다툴 때 틀린 점을 바로 짚어요. 상대는 혼난다고 위축돼요',
    tip: '정리 통보 전에 하루를 둬요. 상대 답을 한 번 더 듣고 결론을 내요.',
    altTip: '틀린 점을 말하기 전에 상대가 지키려던 약속을 먼저 인정해요.',
  },
  신: {
    headline: '말투와 정성을 먼저 보고 마음을 여는 사람입니다',
    nature: '신금은 다듬고 가리는 성질이라 말투와 정성이 거칠면 마음이 바로 식어요',
    lead: '맞춤이 틀린 톡이나 대충한 약속에 마음이 바로 식는 편이에요',
    scene: '맞춤법이 틀린 톡이나 대충한 약속에 마음이 바로 식어요. 상대는 예민하다고 느껴요.',
    altScene: '작은 실수도 크게 읽어요. 상대는 숨기부터 막혀요.',
    hurt: '작은 실수를 크게 읽고 상대는 숨이 막힌다고 해요',
    tip: '한 번의 실수와 반복되는 무심함을 나누어 봐요. 첫 실수에는 한 번 넘어가 주세요.',
    altTip: '고마운 점은 구체적으로 말해요. 지적만 쌓이면 상대가 떠납니다.',
  },
  임: {
    headline: '만남이 흐르듯 이어져야 마음이 사는 사람입니다',
    nature: '임수는 막히지 않고 흘러가려는 성질이라 매일 같은 패턴이면 마음이 답답해져요',
    lead: '만남이 같은 패턴으로만 반복되면 마음이 답답해지는 편이에요',
    scene: '매일 같은 패턴이면 답답해져요. 상대는 당신이 싫증 냈다고 오해해요.',
    altScene: '새 사람 이야기에 귀가 열려요. 옆에 있는 사람은 불안해져요.',
    hurt: '연락이 끊긴 날을 거절로 키우고 상대는 과하다고 느껴요',
    tip: '새로운 장소 한 곳과 매주 같은 약속을 같이 둬요. 흐름만 쫓지 마세요.',
    altTip: '연락이 끊긴 날을 거절로 키우지 말고 한 줄로 다시 물어요.',
  },
  계: {
    headline: '조용히 곁을 지키며 속마음은 늦게 여는 사람입니다',
    nature: '계수는 속에 담고 천천히 스며드는 성질이라 좋아하면서도 말이 늦게 나와요',
    lead: '좋아하면서도 말이 없어 상대는 관심 없다고 읽고 당신은 이미 많이 생각한 편이에요',
    scene: '좋아하면서도 말이 없어요. 상대는 관심 없다고 읽고 당신은 이미 많이 생각했죠.',
    altScene: '혼자 있는 시간이 길어지면 답이 늦어요. 상대는 밀렸다고 느껴요.',
    hurt: '혼자 있는 시간이 길어지면 답이 늦고 상대는 밀렸다고 느껴요',
    tip: '마음에 있을 때 짧은 안부를 먼저 보내요. 침묵만으로는 마음이 안 보여요.',
    altTip: '단둘 시간을 먼저 잡아요. 큰 자리에서는 당신이 더 닫힙니다.',
  },
}

type BranchCopy = {
  crush: string
  bond: string
  last: string
  first: string
  altFirst: string
}

const DAY_BRANCH: Record<string, BranchCopy> = {
  자: {
    crush: '밤 대화가 길어져야 배우자 자리가 열려요',
    bond: '단둘의 대화가 반복되면 한 사람에게 마음이 오래 가요',
    last: '침묵을 거절로 키우지 않고 단둘 시간을 지키는 사람',
    first: '큰 자리보다 둘만 남을 때 말이 나오는 사람',
    altFirst: '늦은 시간에도 짧은 안부가 남는 사람',
  },
  축: {
    crush: '몇 번 만나 신뢰가 쌓여야 배우자 자리가 열려요',
    bond: '말한 것이 지켜지고 만남이 반복되어야 한 사람에게 마음이 오래 가요',
    last: '말한 것을 지키고 관계를 급하게 밀지 않는 사람',
    first: '몇 번 만난 뒤에야 속말을 여는 사람',
    altFirst: '약속을 가볍게 바꾸지 않는 사람',
  },
  인: {
    crush: '다음 약속을 같이 정해야 배우자 자리가 편해요',
    bond: '움직임이 있는 만남이 이어지면 마음이 오래 가요',
    last: '미리 정한 일정을 같이 지켜 가는 사람',
    first: '대화가 끝나기 전에 다음 주를 꺼내는 사람',
    altFirst: '같은 관심사로 다음 만남을 잡는 사람',
  },
  묘: {
    crush: '부드러운 말투가 이어져야 배우자 자리가 열려요',
    bond: '거절을 돌려 말하지 않는 태도가 반복되면 마음이 오래 가요',
    last: '당신이 오늘 어렵다고 해도 다른 날을 같이 고르는 사람',
    first: '말투가 낮고 속도를 맞춰 주는 사람',
    altFirst: '거절을 바로 말해도 자리를 지키는 사람',
  },
  진: {
    crush: '실제 계획을 나눠야 배우자 자리가 열려요',
    bond: '이번 달 일정을 같이 적으면 마음이 오래 가요',
    last: '말한 계획을 다음 만남에서 실행하는 사람',
    first: '실무와 일정을 구체적으로 나누는 사람',
    altFirst: '다음 주를 달력으로 맞추는 사람',
  },
  사: {
    crush: '먼저 다가오는 말에 배우자 자리가 열려요',
    bond: '만남이 밝게 이어져도 답이 끊기지 않아야 마음이 오래 가요',
    last: '떨어져 있어도 짧은 안부가 이어지는 사람',
    first: '먼저 말을 걸고 자리를 여는 사람',
    altFirst: '식사가 끝난 뒤에도 톡이 남는 사람',
  },
  오: {
    crush: '표정과 리액션이 바로 돌아와야 배우자 자리가 따뜻해요',
    bond: '만남이 일상이 되어도 안부가 이어져야 마음이 오래 가요',
    last: '답이 늦을 때 이유를 한 줄로 남기는 사람',
    first: '말과 표정이 바로 돌아오는 사람',
    altFirst: '같이 있을 때 웃음이 먼저 나오는 사람',
  },
  미: {
    crush: '챙김과 밥 자리를 나눠야 배우자 자리가 붙어요',
    bond: '상대를 챙기는 일이 반복되면 한 사람에게 마음이 오래 가요',
    last: '챙김을 나누되 상대 몫을 남겨 두는 사람',
    first: '먹을 자리와 편의를 먼저 챙기는 사람',
    altFirst: '몸이 피곤한 날에도 짧은 안부를 남기는 사람',
  },
  신: {
    crush: '말한 것과 행동이 같아야 배우자 자리가 안정돼요',
    bond: '시간과 거절이 분명한 태도가 반복되면 마음이 오래 가요',
    last: '말한 것과 행동이 같은 사람',
    first: '시간과 태도가 분명한 사람',
    altFirst: '거절을 돌려 말하지 않는 사람',
  },
  유: {
    crush: '정해진 시간과 단정한 말에 배우자 자리가 열려요',
    bond: '예의를 지키면서도 속말을 나눠야 마음이 오래 가요',
    last: '약속 시간을 지키고 말을 가볍게 바꾸지 않는 사람',
    first: '단정한 말과 정해진 시간을 지키는 사람',
    altFirst: '첫 만남부터 약속을 구체적으로 잡는 사람',
  },
  술: {
    crush: '오래 앉아 신뢰를 확인해야 배우자 자리가 열려요',
    bond: '급한 고백보다 반복된 만남이 있어야 마음이 오래 가요',
    last: '서두르지 않고 말한 약속을 끝까지 지키는 사람',
    first: '몇 달을 두고 천천히 곁을 여는 사람',
    altFirst: '큰소리 내지 않고 자리를 지키는 사람',
  },
  해: {
    crush: '속에 두고 천천히 봐야 배우자 자리가 열려요',
    bond: '속말을 나눈 뒤에도 비밀을 지키면 마음이 오래 가요',
    last: '들은 말을 다른 자리에 옮기지 않는 사람',
    first: '단둘의 대화가 자연스럽게 길어지는 사람',
    altFirst: '큰 자리보다 둘만 남을 때 마음이 열리는 사람',
  },
}

const MONTH_SOCIAL: Record<string, { first: string; altFirst: string; scene: string }> = {
  자: {
    first: '밤 대화가 길어지는 사람',
    altFirst: '큰 자리보다 둘만 남을 때 말이 나오는 사람',
    scene: '월지 자는 사회 만남이 떠들썩한 자리보다 늦은 대화에서 붙는 성질이에요',
  },
  축: {
    first: '몇 번 얼굴을 본 뒤에야 속말을 여는 사람',
    altFirst: '말한 시간에 도착하는 사람',
    scene: '월지 축은 사회 만남이 한 번에 붙지 않고 반복된 자리에서 신뢰가 생기는 성질이에요',
  },
  인: {
    first: '같은 관심사로 다음 만남을 잡는 사람',
    altFirst: '대화가 끝나기 전에 다음 주를 꺼내는 사람',
    scene: '월지 인은 사회 만남이 움직임과 다음 일정에서 열리는 성질이에요',
  },
  묘: {
    first: '말투가 낮고 속도를 맞춰 주는 사람',
    altFirst: '거절을 바로 말해도 자리를 지키는 사람',
    scene: '월지 묘는 사회 만남이 부드러운 말투에서 붙는 성질이에요',
  },
  진: {
    first: '실무와 일정을 구체적으로 나누는 사람',
    altFirst: '다음 주를 달력으로 맞추는 사람',
    scene: '월지 진은 사회 만남이 실제 계획과 일정을 나눌 때 붙는 성질이에요',
  },
  사: {
    first: '먼저 말을 걸고 자리를 여는 사람',
    altFirst: '식사가 끝난 뒤에도 톡이 남는 사람',
    scene: '월지 사는 사회 만남이 먼저 다가오는 말에서 붙는 성질이에요',
  },
  오: {
    first: '말과 표정이 바로 돌아오는 사람',
    altFirst: '같이 있을 때 웃음이 먼저 나오는 사람',
    scene: '월지 오는 사회 만남이 밝은 리액션에서 붙는 성질이에요',
  },
  미: {
    first: '먹을 자리와 편의를 먼저 챙기는 사람',
    altFirst: '몸이 피곤한 날에도 짧은 안부를 남기는 사람',
    scene: '월지 미는 사회 만남이 챙김과 밥 자리에서 붙는 성질이에요',
  },
  신: {
    first: '시간과 태도가 분명한 사람',
    altFirst: '거절을 돌려 말하지 않는 사람',
    scene: '월지 신은 사회 만남이 분명한 약속에서 붙는 성질이에요',
  },
  유: {
    first: '단정한 말과 정해진 시간을 지키는 사람',
    altFirst: '첫 만남부터 약속을 구체적으로 잡는 사람',
    scene: '월지 유는 사회 만남이 예의와 시간에서 붙는 성질이에요',
  },
  술: {
    first: '몇 달을 두고 천천히 곁을 여는 사람',
    altFirst: '큰소리 내지 않고 자리를 지키는 사람',
    scene: '월지 술은 사회 만남이 오래 앉아 신뢰를 확인할 때 붙는 성질이에요',
  },
  해: {
    first: '겉으로 떠는 자리보다 시간이 남는 만남에서 마음이 열리는 사람',
    altFirst: '처음 자리에서 속사정을 캐묻지 않는 사람',
    scene: '월지 해는 겉으로 떠는 사회 자리보다 속에 두고 천천히 보는 만남 자리예요',
  },
}

const BRANCH_KR: Record<string, string> = {
  子: '자',
  丑: '축',
  寅: '인',
  卯: '묘',
  辰: '진',
  巳: '사',
  午: '오',
  未: '미',
  申: '신',
  酉: '유',
  戌: '술',
  亥: '해',
}

const LIU_HE_NAME: Record<string, string> = {
  子丑: '자축합',
  丑子: '자축합',
  寅亥: '인해합',
  亥寅: '인해합',
  卯戌: '묘술합',
  戌卯: '묘술합',
  辰酉: '진유합',
  酉辰: '진유합',
  巳申: '사신합',
  申巳: '사신합',
  午未: '오미합',
  未午: '오미합',
}

const PILLAR_BRANCH_KR: Record<string, string> = {
  연지: '연지',
  월지: '월지',
  시지: '시지',
}

function elToDayKind(el: ElementKey, dayEl: ElementKey): TenKind {
  if (el === dayEl) return 'peer'
  if (SHENG_FROM[dayEl] === el) return 'resource'
  if (SHENG_FROM[el] === dayEl) return 'output'
  if (KE_TO[el] === dayEl) return 'officer'
  if (KE_TO[dayEl] === el) return 'wealth'
  return 'peer'
}

function chartHasBranch(pillars: Pillar[], hanja: string, keys: Pillar['key'][]) {
  return pillars.some((pillar) => keys.includes(pillar.key) && pillar.branchHanja === hanja)
}

function placeLine(places: SpouseStarPlace[]) {
  const labels = [...new Set(places.map((item) => `${PILLAR_KR[item.pillar]} ${LAYER_KR[item.layer]}`))]
  return labels.join(', ')
}

const DATING_MIN = 3

function datingFromToday(marriage: LoveMarriageScan, today = new Date(2026, 10, 10)) {
  const yearNow = today.getFullYear()
  const hit = marriage.years.filter((row) => row.dating >= DATING_MIN && row.year >= yearNow)
  if (hit.length === 0) {
    return {
      year: null as number | null,
      isCurrent: false,
      score: null as number | null,
      ganZhi: null as string | null,
      reasons: [] as string[],
    }
  }
  const row = hit[0]
  return {
    year: row.year,
    isCurrent: row.year === yearNow,
    score: row.dating,
    ganZhi: row.ganZhi,
    reasons: row.reasons.dating.map((item) => item.label),
  }
}

function branchKr(hanja: string) {
  return BRANCH_KR[hanja] ?? hanja
}

function palacePairLabel(
  links: LoveMarriageScan['natal']['spousePalaceLinks'],
  type: 'he' | 'chong',
  dayBranchHanja: string,
) {
  const hit = links.find((item) => item.target === '배우자궁' && item.type === type)
  if (!hit) return null
  const other = hit.a === dayBranchHanja ? hit.b : hit.a
  const place = links.find((item) => item.type === type && item.target !== '배우자궁' && (item.a === hit.a || item.b === hit.b))
  const placeName = place ? PILLAR_BRANCH_KR[place.target] ?? place.target : '다른 지지'
  if (type === 'he') {
    const name = LIU_HE_NAME[`${hit.a}${hit.b}`] ?? '육합'
    return `일지 ${withGwaWa(branchKr(dayBranchHanja))} ${placeName} ${withIGa(branchKr(other))} 육합(${name})이에요`
  }
  return `일지 ${withGwaWa(branchKr(dayBranchHanja))} ${placeName} ${withIGa(branchKr(other))} 충이에요`
}

export function loveReportName(name: string) {
  const trimmed = name.trim()
  if (!trimmed || trimmed === '무명' || trimmed === '.') return '회원님'
  return trimmed
}

export function loveCallerLabel(name: string) {
  const who = loveReportName(name)
  return who.endsWith('님') ? who : `${who}님`
}

export function scanLoveCounsel(
  result: SajuResult,
  gender: 'male' | 'female',
  marriage: LoveMarriageScan,
  hourUnknown = false,
): LoveCounselScan {
  const day = result.pillars.find((item) => item.key === 'day')
  const month = result.pillars.find((item) => item.key === 'month')
  const year = result.pillars.find((item) => item.key === 'year')
  const peachYear = year ? PEACH_OF[year.branchHanja] : undefined
  const peachDay = day ? PEACH_OF[day.branchHanja] : undefined
  const peachKeys: Pillar['key'][] = hourUnknown ? ['year', 'day'] : ['year', 'day', 'hour']
  const peachFromYear = Boolean(peachYear && chartHasBranch(result.pillars, peachYear, peachKeys))
  const peachFromDay = Boolean(peachDay && chartHasBranch(result.pillars, peachDay, peachKeys))
  const peachHanja = peachFromYear && peachYear ? peachYear : peachFromDay && peachDay ? peachDay : null
  const starPlaces = marriage.natal.spouseStarPlaces.filter((item) => !(hourUnknown && item.pillar === 'hour'))
  const dating = datingFromToday(marriage)
  const dayEl = result.dayMaster.key
  const dayBranchEl = day?.branchElement.key ?? dayEl
  const dayBranchHanja = day?.branchHanja ?? ''
  const heLinks = marriage.natal.spousePalaceLinks.filter((item) => item.target === '배우자궁' && item.type === 'he')
  const chongLinks = marriage.natal.spousePalaceLinks.filter((item) => item.target === '배우자궁' && item.type === 'chong')
  return {
    dayStemKr: result.dayMasterStemKr,
    dayBranchKr: day?.branchKr ?? '',
    dayBranchEl,
    dayBranchKind: elToDayKind(dayBranchEl, dayEl),
    monthBranchKr: month?.branchKr ?? '',
    monthBranchEl: month?.branchElement.key ?? dayEl,
    spouseStar: marriage.natal.spouseStar,
    spouseStarName: gender === 'female' ? '관성' : '재성',
    spouseStarGloss: gender === 'female' ? '관계의 기준과 책임' : '챙김과 생활의 여유',
    starPlaces,
    starInDayPalace: starPlaces.some((item) => item.pillar === 'day'),
    peachHanja,
    peachInChart: Boolean(peachHanja),
    palaceHe: heLinks.length > 0,
    palaceHeLabel: palacePairLabel(marriage.natal.spousePalaceLinks, 'he', dayBranchHanja),
    palaceChong: chongLinks.length > 0,
    palaceChongLabel: palacePairLabel(marriage.natal.spousePalaceLinks, 'chong', dayBranchHanja),
    hourUnknown,
    datingHintYear: dating.year,
    datingIsCurrent: dating.isCurrent,
    datingHintScore: dating.score,
    datingHintGanZhi: dating.ganZhi,
    datingHintReasons: dating.reasons,
  }
}

function splitSentences(text: string) {
  return text
    .split(/(?<=[.?!])\s+/)
    .map((item) => item.trim())
    .filter((item) => item.length >= 12)
}

function tooSimilar(a: string, b: string) {
  const left = a.replace(/\s+/g, '')
  const right = b.replace(/\s+/g, '')
  if (left === right) return true
  if (left.length < 16 || right.length < 16) return false
  return left.includes(right) || right.includes(left)
}

function draftTexts(draft: LovePartDraft) {
  return [
    draft.headline,
    draft.evidence,
    ...draft.cards.map((item) => item.text),
    ...draft.body,
    draft.tip,
  ]
}

function qualityFail(drafts: LovePartDraft[]) {
  const blobs = drafts.flatMap(draftTexts)
  const joined = blobs.join('\n')
  const bannedHit = BANNED.find((rule) => rule.test(joined))
  if (bannedHit) return `banned:${bannedHit}`
  if (JOIN_BUG.test(joined)) return 'join'
  if (/\.님/.test(joined)) return 'name'
  const sentences = blobs.flatMap(splitSentences)
  for (let i = 0; i < sentences.length; i += 1) {
    for (let j = i + 1; j < sentences.length; j += 1) {
      if (tooSimilar(sentences[i], sentences[j])) return `repeat:${sentences[i].slice(0, 24)}`
    }
  }
  for (const draft of drafts) {
    if (draft.cards.length !== 3 || draft.body.length !== 3) return 'shape'
    if (draft.body.some((para) => (para.match(/[.?!]/g) ?? []).length > 3)) return 'para'
    if (tooSimilar(draft.headline, draft.cards[0]?.text ?? '')) return 'repeat-card'
  }
  return null
}

function evidenceLines(scan: LoveCounselScan, me: StemCopy, month: { scene: string }) {
  const lines = [
    `일간 ${withEunNeun(scan.dayStemKr)} ${me.nature}.`,
    `일지 ${withEunNeun(scan.dayBranchKr)} 배우자 자리이며 ${KIND_NATURE[scan.dayBranchKind]}이에요.`,
    month.scene + '.',
  ]
  if (scan.starPlaces.length > 0) {
    lines.push(
      `${placeLine(scan.starPlaces)}에 ${scan.spouseStarName}이 있어요. ${scan.spouseStarName}은 ${KIND_NATURE[scan.spouseStar]}이라 관계가 깊어질수록 그 힘이 필요해요.`,
    )
  }
  if (scan.peachInChart && scan.peachHanja) {
    lines.push(`일지 ${scan.dayBranchKr}의 도화는 ${branchKr(scan.peachHanja)}이고 원국에서 확인돼요.`)
  }
  if (scan.palaceHeLabel) lines.push(scan.palaceHeLabel + '.')
  if (scan.palaceChongLabel) lines.push(scan.palaceChongLabel + '.')
  return lines
}

function part3Headline(scan: LoveCounselScan) {
  if (scan.peachInChart && scan.dayBranchKind === 'peer') {
    return '첫인상 호감은 빠르고 같이 가는 관계는 늦게 굳는 사주입니다'
  }
  if (scan.starInDayPalace && scan.monthBranchEl === scan.dayBranchEl) {
    return `월지 ${scan.monthBranchKr}와 일지 ${scan.dayBranchKr}가 같은 방향으로 붙어 있는 사주입니다`
  }
  if (scan.monthBranchEl !== scan.dayBranchEl) {
    return `월지 ${scan.monthBranchKr}에서 열리는 호감과 일지 ${scan.dayBranchKr}에서 남는 관계가 다른 사주입니다`
  }
  return `월지 ${scan.monthBranchKr}의 만남과 일지 ${scan.dayBranchKr}의 배우자 자리를 따로 봐야 하는 사주입니다`
}

function buildDrafts(scan: LoveCounselScan, who: string, variant: 0 | 1): LovePartDraft[] {
  const me = STEM_ME[scan.dayStemKr] ?? STEM_ME.갑
  const palace = DAY_BRANCH[scan.dayBranchKr] ?? DAY_BRANCH.축
  const month = MONTH_SOCIAL[scan.monthBranchKr] ?? MONTH_SOCIAL.해
  const scene = variant === 0 ? me.scene : me.altScene
  const tip = variant === 0 ? me.tip : me.altTip
  const firstPerson = variant === 0 ? month.first : month.altFirst
  const evidence = evidenceLines(scan, me, month)
  const sameLater = scan.starInDayPalace && scan.monthBranchEl === scan.dayBranchEl && !scan.peachInChart
  const lastingStar = scan.starPlaces.filter((item) => item.pillar === 'day' || item.pillar === 'month')

  const part1: LovePartDraft = {
    headline: me.headline,
    evidence: evidence[0],
    cards: [
      { label: '썸을 탈 때', text: palace.crush },
      { label: '사귀고 깊어질 때', text: palace.bond },
      { label: '서운할 때', text: me.hurt },
    ],
    body: [
      `${who}은 ${me.lead}.`,
      scene,
      `일간 ${withGwaWa(scan.dayStemKr)} 일지 ${withIGa(scan.dayBranchKr)} 만나면 ${KIND_NATURE[scan.dayBranchKind]}이라 한 번의 호감보다 반복된 만남에서 관계가 분명해져요.`,
    ],
    tip,
  }

  const part2: LovePartDraft = {
    headline: `월지 ${scan.monthBranchKr}가 열리는 자리에서 첫 호감이 붙습니다`,
    evidence: [scan.peachInChart ? evidence.find((line) => line.includes('도화')) : evidence[2], scan.palaceHeLabel].filter(Boolean).join(' '),
    cards: [
      { label: '소개팅에서 눈에 들어오는 사람', text: firstPerson },
      {
        label: '호감이 붙는 자리',
        text: scan.peachInChart
          ? '첫인상에서 호감이 생기더라도 그 속도만으로 사람을 정하지는 마세요.'
          : '한두 번 더 본 뒤에야 호감이 분명해져요.',
      },
      { label: '바로 멀어지는 상대', text: '첫 만남부터 속사정을 캐묻거나 다음을 재촉하는 사람이에요.' },
    ],
    body: [
      `사회 만남의 자리인 월지 ${withEunNeun(scan.monthBranchKr)} ${month.scene.replace(/^월지 \S+는 /, '')}`,
      scan.peachInChart
        ? `도화 ${branchKr(scan.peachHanja ?? '')}가 원국에 있어 첫인상에서 호감이 생기기 쉬운 조건이에요. 도화는 매력이 드러나는 글자이지 오래 가는 배우자 성향은 아니에요.`
        : '첫 자리의 분위기가 좋아도 두세 번 만난 뒤의 태도를 봐야 이 사주의 만남이 이어져요.',
      scan.palaceHeLabel
        ? '육합은 관계가 붙는 힘이에요. 그 글자만으로 결혼이나 상대 성격을 정하지는 않아요.'
        : '만남이 이어지는지는 첫 자리의 인상보다 다음에 다시 시간을 내는 태도에서 갈려요.',
    ],
    tip: '첫인상의 세기보다 집에 돌아온 뒤 짧은 안부가 남는지 보세요.',
  }

  const part3: LovePartDraft = {
    headline: part3Headline(scan),
    evidence: sameLater
      ? `${withGwaWa(`월지 ${scan.monthBranchKr}`)} 일지 ${scan.dayBranchKr}가 같은 오행 방향이고 일지에 ${scan.spouseStarName}이 있어요.`
      : scan.peachInChart
        ? `첫 호감은 도화 쪽이고 오래 남는 자리는 일지 ${scan.dayBranchKr}이에요.`
        : `첫 호감은 월지 ${scan.monthBranchKr} 쪽이고 오래 가려면 ${palace.last}이 보여야 해요.`,
    cards: [
      { label: '처음 마음이 가는 사람', text: variant === 0 ? month.altFirst : month.first },
      { label: '사귄 뒤에도 편한 사람', text: palace.last },
      {
        label: '결론',
        text: sameLater
          ? '방향은 같아요. 첫 자리의 태도와 세 번째 만남의 태도는 따로 보세요.'
          : '첫인상만 보고 고르면 사귄 뒤에 속도가 안 맞아요.',
      },
    ],
    body: [
      sameLater
        ? `월지 ${scan.monthBranchKr}와 일지 ${scan.dayBranchKr}가 같은 방향이어도 첫 만남의 온도와 같이 지내는 호흡은 따로 보세요.`
        : `월지 ${scan.monthBranchKr}에서 열린 호감과 일지 ${scan.dayBranchKr}에서 남는 관계는 한 글자로 같지 않아요.`,
      lastingStar.length > 0
        ? `${placeLine(lastingStar)}의 ${scan.spouseStarName}은 ${KIND_NATURE[scan.spouseStar]}이라 사귄 뒤에는 그 힘이 관계를 버티게 해요.`
        : '사귄 뒤에는 톡 하나가 아니라 다음 만남을 같이 잡는 태도에서 갈려요.',
      '답이 늦고 약속이 자주 바뀌면 처음의 편함이 거리로 바뀌어요. 만남이 반복될 때의 태도를 기준으로 두세요.',
    ],
    tip: sameLater
      ? '첫 대화가 통해도 세 번째 만남에서 시간을 지키는지 확인하세요.'
      : '첫 호감의 기준과 사귄 뒤의 기준을 메모로 나눠 두세요.',
  }

  return [part1, part2, part3]
}

function toPage(page: number, title: string, draft: LovePartDraft, extraHighlight?: string): ThemeDeepPage {
  return {
    page,
    title,
    summary: draft.headline,
    highlights: extraHighlight ? [draft.evidence, extraHighlight] : [draft.evidence],
    visual: {
      kind: 'facts',
      items: draft.cards.map((item) => ({ label: item.label, value: item.text })),
    },
    body: draft.body,
    actions: [draft.tip],
  }
}

export function buildLoveCounselParts1to3(
  result: SajuResult,
  name: string,
  gender: 'male' | 'female',
  marriage: LoveMarriageScan,
  hourUnknown = false,
): ThemeDeepPage[] | null {
  const scan = scanLoveCounsel(result, gender, marriage, hourUnknown)
  const who = loveCallerLabel(name)
  const titles = [
    'PART 01. 나는 사랑할 때 어떤 사람인가',
    'PART 02. 나는 어떤 사람에게 처음 끌리는가',
    'PART 03. 처음 끌리는 사람과 오래 가는 사람은 어떻게 다른가',
  ]
  const hintYear = scan.datingHintYear
  const timing = hintYear
    ? scan.datingIsCurrent
      ? `올해 남은 기간(${hintYear}년 11월 이후)은 인연이 이어지기 쉬운 흐름이 있는 구간이에요.`
      : `${hintYear}년은 인연이 이어지기 쉬운 흐름이 잡히는 해예요.`
    : undefined
  const hourNote = scan.hourUnknown
    ? '출생 시간을 모르는 입력이라 시주는 미상입니다. 정오로 만든 시주는 쓰지 않았고 일간과 일지 월지를 중심으로 읽었어요.'
    : undefined

  for (const variant of [0, 1] as const) {
    const drafts = buildDrafts(scan, who, variant)
    const fail = qualityFail(drafts)
    if (fail) continue
    return drafts.map((draft, index) => {
      const extra =
        index === 0 ? hourNote : index === 1 ? timing : undefined
      return toPage(index + 1, titles[index], draft, extra)
    })
  }
  return null
}
