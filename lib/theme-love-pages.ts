import { type DaYunEntry, type ElementKey, type Pillar, type SajuResult } from '@/lib/saju'
import {
  daYunCounselPhase,
  scanLoveMarriage,
  yearCounselFlags,
  type LoveMarriageScan,
} from '@/lib/theme-love-marriage'
import { MBTI_DATA, type MBTIType } from '@/lib/mbti-data'
import type { ThemeDeepPage } from '@/lib/theme-wealth-pages'
import type { LoveStatus } from '@/lib/subscription-focus'
import {
  gwaWa,
  withEunNeun,
  withGwaWa,
} from '@/lib/text-utils'
import { buildLoveCounselParts1to3, loveReportName } from '@/lib/theme-love-counsel'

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

const YANG_STEM = new Set(['갑', '병', '무', '경', '임'])

type LoveStem = {
  image: string
  start: string
  express: string
  contact: string
  skill: string
  excess: string
  tired: string
  pattern: string
  hurt: string
  mistakeScene: string
  miss: string
  missWhy: string
  missReveal: string
  checkPromise: string
  checkConflict: string
  checkTune: string
  household: string
  familyWay: string
  married: string
  expect: string
  value: string
  stable: string
  deepen: string
  caution: string
}

const STEM_LOVE: Record<string, LoveStem> = {
  갑: {
    image: '방향을 정하고 다음 단계를 먼저 제안하는 사람',
    start: '마음이 정해지면 다음에 언제 만날지를 먼저 꺼냅니다',
    express: '고백 문장보다 같이 갈 일정과 목표를 적어 보이며 마음을 전합니다',
    contact: '답이 늦으면 관심이 식었다고 읽고 바로 다음 만남을 잡으려 합니다',
    skill: '대화가 줄면 다음 약속을 잡아 사이를 다시 움직입니다',
    excess: '상대가 아직 생각 중인데도 혼자 결론을 정해 버립니다',
    tired: '상대가 결정을 미루는 상태가 길어지면 먼저 지칩니다',
    pattern: '상대의 속도를 확인하지 않고 혼자 다음 단계를 정해 버립니다',
    hurt: '감정이 상하면 설득보다 관계를 정리하는 말이 먼저 나갑니다',
    mistakeScene:
      '주말에 무엇을 할지 상대가 아직 말하기도 전에 식당과 시간을 정해 보냅니다. 상대는 끼지 못했다고 느끼고 당신은 반응이 없다고 답답해집니다. 그 간격이 쌓이면 갑작스러운 정리 통보로 이어지기 쉽습니다.',
    miss: '말이 적고 결정을 천천히 하는 사람',
    missWhy: '첫 만남에서 다음 약속이 바로 나오지 않으면 관심이 없다고 읽기 쉽습니다',
    missReveal: '사귀기 시작한 뒤 세 번째 약속까지 시간을 지키면 그 느린 속도가 관계를 버티게 하는 힘이 됩니다',
    checkPromise: '당신이 잡은 시간에 상대가 늦을 때 미리 한 줄을 보내는지',
    checkConflict: '의견이 다를 때 바로 결론을 내라고 하는지 하루를 두고 다시 말하는지를 봅니다',
    checkTune: '다음 주를 정하기 전에 상대의 근무와 휴식을 먼저 묻는지',
    household: '큰 일정은 당신이 정하고 세부 일은 상대에게 넘기기 쉽습니다. 상대는 결정에 끼지 못했다고 느낄 수 있습니다.',
    familyWay: '명절이나 가족 일정은 날짜부터 확정하고 싶어 합니다',
    married: '결혼 후에는 주말에 무엇을 할지 같이 정하는지가 마음을 좌우합니다. 집에서 보내는 시간보다 다음에 무엇을 할지 맞춰 가는 일이 더 커집니다.',
    expect: '배우자에게는 같이 목표를 말해 주고 한 번 정한 약속을 뒤집지 않기를 바랍니다',
    value: '방향이 맞는 사람과 다음 단계를 같이 정하는 관계를 중요하게 여깁니다',
    stable: '말한 일정과 목표가 흔들리지 않는 관계',
    deepen: '관계가 깊어지면 앞으로의 일을 같이 정하고 싶어집니다. 상대가 아직 생각할 시간이 필요하면 그 속도가 부담이 될 수 있습니다.',
    caution: '상대의 속도를 확인하지 않고 혼자 다음 단계를 정해 버리는 패턴',
  },
  을: {
    image: '상대의 분위기부터 살핀 뒤에 마음을 여는 사람',
    start: '상대가 먼저 다가오거나 두세 번 만난 뒤에야 호감을 드러냅니다',
    express: '거창한 고백보다 상대가 편한 속도로 맞춰 가며 마음을 전합니다',
    contact: '거절이 될까 봐 먼저 연락하기를 미루고 상대의 메시지를 기다립니다',
    skill: '상대의 기분을 읽고 자리를 불편하지 않게 만듭니다',
    excess: '싫은 소리를 참아 두었다가 나중에 한꺼번에 거리를 둡니다',
    tired: '맞추기만 하고 내 불편을 말하지 못한 날이 길어지면 갑자기 마음이 접힙니다',
    pattern: '싫은 소리를 참다가 한 번에 마음을 접습니다',
    hurt: '감정이 상하면 바로 말하기보다 표정이 먼저 굳고 나중에 서운함이 한꺼번에 나옵니다',
    mistakeScene:
      '데이트 장소가 마음에 없어도 괜찮다고 하고 집에 와서 혼자 불만을 쌓습니다. 상대는 당신이 즐거운 줄 알고 같은 패턴을 반복합니다. 참은 말이 한 번에 나오면 상대는 갑작스럽다고 느끼고 당신은 알아주지 않았다고 느낍니다.',
    miss: '자기 의견이 분명하고 거절을 바로 말하는 사람',
    missWhy: '소개팅 첫 대화에서 거절이 나오면 관계가 깨질 것 같아 몸이 굳습니다',
    missReveal: '사귄 뒤에도 당신의 거절을 거리 두기로 읽지 않고 다음에 다시 묻는 태도가 관계를 버티게 합니다',
    checkPromise: '당신이 오늘은 어렵다고 했을 때 바로 화를 내는지 다른 날을 제안하는지',
    checkConflict: '불편하다고 한 문장을 말해도 자리를 피하지 않는지',
    checkTune: '식당을 고를 때 당신 의견이 나올 때까지 기다리기만 하는지 선택지를 같이 내는지',
    household: '갈등을 피하느라 할 일을 혼자 떠안기 쉽습니다. 상대는 당신이 괜찮은 줄 압니다.',
    familyWay: '가족 자리에서는 분위기를 깨지 않으려 할 말을 삼가기 쉽습니다',
    married: '결혼 후에는 다투지 않는 저녁을 지키려다 작은 불편을 미룹니다. 그때그때 한 문장으로 말하면 집이 덜 답답해집니다.',
    expect: '배우자에게는 밀어붙이지 않고 당신이 말하기 전에 안심시켜 주기를 바랍니다',
    value: '거절당하지 않는 안정감과 부드러운 대화를 중요하게 여깁니다',
    stable: '서로 온도를 맞춰 주는 관계',
    deepen: '관계가 깊어질수록 상대의 일정과 기분을 먼저 살핍니다. 그 과정에서 자신의 불편함을 뒤늦게 알아차릴 수 있습니다.',
    caution: '불편함을 참다가 한 번에 거리를 두는 패턴',
  },
  병: {
    image: '호감을 표정과 말로 바로 드러내는 사람',
    start: '마음이 생기면 눈빛과 말투가 먼저 바뀝니다',
    express: '같이 있는 시간과 웃음으로 애정을 보입니다',
    contact: '자주 연락하고 바로 답이 오기를 바랍니다. 침묵이 길면 불안해집니다',
    skill: '어색한 자리를 말로 풀어 두 사람이 편해지게 합니다',
    excess: '반응이 줄면 마음이 식었다고 단정합니다',
    tired: '매일 긴 대화가 끊기면 관계가 끝났다고 느끼기 쉽습니다',
    pattern: '연애 초기에는 매일 연락하다가 일상이 되면 메시지가 뜸해집니다',
    hurt: '감정이 상하면 말을 끊거나 자리를 피하고 상대는 갑자기 멀어졌다고 느낍니다',
    mistakeScene:
      '썸을 탈 때는 자정에도 답을 보냅니다. 연애가 안정되면 바빠서 답을 미루고 상대는 버림받았다고 읽습니다. 당신은 옆에 있으니 괜찮다고 생각하지만 상대는 온도가 떨어졌다고 느낍니다.',
    miss: '말이 적고 천천히 다가오는 사람',
    missWhy: '첫 만남에서 표정이 적으면 관심이 없다고 읽기 쉽습니다',
    missReveal: '몇 번 연락을 주고받은 뒤에도 잡은 시간을 지키면 그 조용함이 관계를 버티게 합니다',
    checkPromise: '바쁠 때 언제 답할지 한 줄을 남기는지',
    checkConflict: '서운하다고 하면 자리를 피하는지 그날 안에 한 문장으로 돌아오는지',
    checkTune: '같이 있을 때만 밝은지 떨어져 있을 때도 안부가 이어지는지',
    household: '저녁에 대화가 없으면 외로움이 커집니다. 무뚝뚝한 식사가 반복되면 마음이 빨리 식습니다.',
    familyWay: '가족 모임에서도 분위기를 살리려 먼저 말을 꺼냅니다',
    married: '결혼 후에도 하루를 어떻게 보냈는지 짧게라도 나눠야 마음이 놓입니다. 말수가 없는 일상만 이어지면 외로움을 크게 느낍니다.',
    expect: '배우자에게는 기분을 알아채고 같이 웃어 주기를 바랍니다',
    value: '답이 오고 가는 대화를 중요하게 여깁니다',
    stable: '일상에서도 정이 오가는 관계',
    deepen: '관계가 깊어지면 같이 있는 시간과 답이 더 중요해집니다. 답이 줄면 마음이 식었다고 읽기 쉽습니다.',
    caution: '관심이 식으면 대화가 끊겨 상대가 버림받았다고 느낄 수 있는 패턴',
  },
  정: {
    image: '한 사람에게 오래 마음을 두고 천천히 가까워지는 사람',
    start: '충분히 살핀 뒤에야 관계를 시작합니다',
    express: '매일 고백하기보다 며칠에 한 번 속마음이 담긴 말로 전합니다',
    contact: '매일 긴 대화보다 가끔이라도 진한 안부가 오가는 연락이 편합니다',
    skill: '한 사람을 오래 생각하고 작은 기억을 놓치지 않습니다',
    excess: '마음을 오래 숨겨 상대가 관심을 읽지 못합니다',
    tired: '겉으로만 같이 있고 속이야기가 끊기면 외로움이 커집니다',
    pattern: '마음을 오래 숨기다 타이밍을 놓칩니다',
    hurt: '감정이 상하면 바로 싸우기보다 속으로 오래 담아 두고 상대는 이유를 모릅니다',
    mistakeScene:
      '호감이 생긴 뒤에도 고백을 미루다 상대는 친구로만 남습니다. 연애가 시작된 뒤에도 서운함을 삼키면 상대는 괜찮다고 착각합니다. 나중에 한꺼번에 나오면 당신은 오래 참았다고 느끼고 상대는 듣지도 못했다고 느낍니다.',
    miss: '여러 사람과 가볍게 어울리는 사람',
    missWhy: '소개팅에서 말이 빠르고 자리가 시끄러우면 마음이 닫히기 쉽습니다',
    missReveal: '단둘이 남을 때 한 약속을 지키면 그 사교성이 생활을 열어 줍니다',
    checkPromise: '며칠에 한 번이라도 속마음이 담긴 연락이 이어지는지',
    checkConflict: '당신이 침묵할 때 관심을 접었다고 단정하지 않는지',
    checkTune: '공개된 자리보다 둘만 있는 대화를 지키는지',
    household: '둘만의 대화가 끊기면 같이 살아도 외로움으로 읽힙니다',
    familyWay: '가족에게도 속마음은 늦게 열리고 소수에게만 깊게 말합니다',
    married: '결혼 후에는 겉으로만 같은 집을 쓰는 생활보다 밤에 둘만의 대화가 있어야 마음이 덥혀집니다.',
    expect: '배우자에게는 속마음을 재촉하지 않으면서도 곁에 있어 주기를 바랍니다',
    value: '깊이 있는 대화와 한결같은 태도를 중요하게 여깁니다',
    stable: '소수의 사람과 깊게 이어지는 관계',
    deepen: '관계가 깊어지면 한 사람에게 마음이 오래 머뭅니다. 겉으로 티가 적어도 속으로는 이미 많이 생각해 둔 상태일 수 있습니다.',
    caution: '마음을 오래 숨기다 상대가 관심을 읽지 못하는 패턴',
  },
  무: {
    image: '책임질 수 있다고 느낄 때 관계를 여는 사람',
    start: '가볍게 시작하기보다 약속을 지킬 수 있을 때 마음을 엽니다',
    express: '말보다 시간을 지키고 동행하는 일로 마음을 보입니다',
    contact: '매일 긴 문자보다 잡은 시간을 지키는 연락을 더 믿습니다',
    skill: '말과 일정이 어긋나지 않게 만남을 이어 갑니다',
    excess: '감정 설명을 미뤄 상대가 관심 없다고 오해하게 합니다',
    tired: '말만 많고 약속이 자주 바뀌는 상대를 만나면 빨리 지칩니다',
    pattern: '마음은 있는데 감정을 늦게 말해 상대가 관심 없다고 오해합니다',
    hurt: '감정이 상하면 설명보다 일을 더 하며 마음을 감춥니다',
    mistakeScene:
      '좋아하면서도 보고 싶다는 말 대신 주말 일정을 맞춥니다. 상대는 정이 없다고 읽고 당신은 시간을 냈으니 마음이 전해졌다고 생각합니다. 그 오해가 쌓이면 상대는 떠나고 당신은 약속을 지켰는데 왜인지 모릅니다.',
    miss: '감정 표현이 풍부하고 말이 빠른 사람',
    missWhy: '첫 대화가 뜨거우면 끌리지만 일정이 자주 바뀌면 믿음이 무너집니다',
    missReveal: '덤덤해도 세 번째 약속까지 시간을 지키는 사람을 놓치기 쉽습니다',
    checkPromise: '말한 시간과 실제 도착이 맞는지',
    checkConflict: '화가 났을 때 일을 핑계로 대화를 미루는지 날짜를 정해 다시 말하는지',
    checkTune: '생활비와 일정을 숫자로 같이 보려 하는지',
    household: '생활비와 일정이 흔들리지 않는지가 먼저입니다. 감정 대화는 늦게 열립니다.',
    familyWay: '가족 약속도 날짜와 역할을 분명히 하고 싶어 합니다',
    married: '결혼 후에는 공과금과 주간 일정이 맞는지가 마음을 좌우합니다. 감정 표현이 적어도 책임을 나누면 관계가 안정됩니다.',
    expect: '배우자에게는 말보다 생활을 같이 지켜 주기를 바랍니다',
    value: '흔들리지 않는 신뢰와 현실적인 약속을 중요하게 여깁니다',
    stable: '일정이 함께 맞춰지는 관계',
    deepen: '관계가 깊어지면 생활비와 일정처럼 현실 이야기를 같이 하는 편이 마음이 놓입니다.',
    caution: '감정을 늦게 말해 상대가 차갑다고 오해하는 패턴',
  },
  기: {
    image: '천천히 마음을 열지만 정하면 거창한 고백보다 챙김과 스킨십으로 사랑을 보이는 사람',
    start: '썸을 탈 때는 먼저 좋아한다고 잘 말하지 않고 두세 번 만나며 상대를 봅니다',
    express:
      '사귀기로 마음먹으면 먼저 다가가고 짧은 플러팅도 하며 손잡기처럼 스킨십이 전보다 자연스러워집니다',
    contact: '긴 고백 문자보다 상대가 지쳐 보일 때 짧은 안부부터 먼저 보냅니다',
    skill: '마음을 정한 뒤에는 상대가 편해지게 챙기고 안부와 스킨십이 늘어납니다',
    excess: '상대가 같은 온도로 다가오지 않는다고 느끼면 서운함을 말로 안 하고 쌓아 둡니다',
    tired: '그때는 먼저 꺼내는 말과 스킨십이 줄고 상대가 다가오기를 기다립니다',
    pattern: '서운함을 바로 말하지 않고 연락과 스킨십부터 줄입니다',
    hurt: '감정이 상하면 괜찮은 척하다가 먼저 다가가지 않아 상대는 거리가 생겼다고 느낍니다',
    mistakeScene:
      '서운해도 괜찮다고 하고 먼저 연락하지 않습니다. 상대가 왜 손도 안 잡느냐고 물은 뒤에야 그동안의 말이 나옵니다. 당신은 오래 참았다고 느끼고 상대는 듣지도 못했다고 느낍니다.',
    miss: '자기 일을 스스로 끝내는 사람',
    missWhy: '첫 만남에서 다정한 스킨십이 적으면 마음이 없다고 읽기 쉽습니다',
    missReveal: '사귄 뒤에도 자기 빨래와 청구서를 혼자 처리하면 당신이 지치지 않습니다',
    checkPromise: '당신이 한 가지를 한 뒤에 상대도 한 가지를 맡는지',
    checkConflict: '도움이 필요하다고 한 문장을 말해도 당신이 눈치채기를 기다리지 않는지',
    checkTune: '고맙다는 말과 다음 역할을 나누는 말이 같이 나오는지',
    household: '밥과 심부름과 일정 조율이 한쪽으로 몰리기 쉽습니다. 상대는 당신이 잘한다고 착각합니다.',
    familyWay: '양가 일정 조율을 혼자 떠맡기 쉽습니다',
    married: '결혼 후에는 집안일이 한쪽으로 몰리지 않는지가 중요합니다. 도움을 부탁하는 한 문장이 저녁을 지켜 줍니다.',
    expect: '배우자에게는 당신이 한 일을 알아채고 한 가지를 같이 맡아주기를 바랍니다',
    value: '서로 허물을 받아 주는 관계를 중요하게 여깁니다',
    stable: '할 일을 나누는 관계',
    deepen: '좋아하는 사람이 생기면 상대의 일정이나 기분을 먼저 살피는 편입니다. 그 과정에서 자신의 불편함을 뒤늦게 알아차릴 수 있습니다.',
    caution: '주기만 하고 바라는 것을 말하지 못해 지치는 패턴',
  },
  경: {
    image: '조건과 태도를 먼저 가린 뒤에 마음을 여는 사람',
    start: '호감이 있어도 말과 행동이 맞는지 먼저 봅니다',
    express: '분명한 말과 결정으로 마음을 보입니다',
    contact: '돌려 말하기보다 바로 확인하고 결론을 내려 합니다',
    skill: '애매한 사이를 말로 정리해 오해를 줄입니다',
    excess: '기준이 엄해 상대가 평가받는다고 느끼게 합니다',
    tired: '역할이 흐리고 말이 자주 바뀌면 거리감이 생깁니다',
    pattern: '기준이 엄해 상대가 평가받는다고 느낍니다',
    hurt: '감정이 상하면 잘못을 가리려다 상대가 야단맞은 기분이 됩니다',
    mistakeScene:
      '사귀기 시작한 뒤 상대의 지각을 지적하듯 말합니다. 상대는 좋아서 만난 자리인데 혼난 기분이 됩니다. 당신은 관계를 지키려 한 말인데 상대는 숨이 막혀 답을 줄입니다.',
    miss: '즉흥적이고 일정이 느슨한 사람',
    missWhy: '첫 만남에서 시간이 흐리면 호감이 바로 식습니다',
    missReveal: '중요한 약속만 지키면 그 느슨함이 숨 쉴 칸이 됩니다',
    checkPromise: '할 일과 못 할 일을 존중을 잃지 않고 말하는지',
    checkConflict: '틀린 점을 가릴 때 인격을 평가하는 말로 바뀌지 않는지',
    checkTune: '돈과 역할을 숫자와 날짜로 같이 적는지',
    household: '규칙과 돈의 쓰임이 분명해야 마음이 놓입니다. 평가하듯 말하면 상대가 위축됩니다.',
    familyWay: '가족 일에 역할과 기한을 나누고 싶어 합니다',
    married: '결혼 후에는 카드 내역과 집안 규칙이 보여야 마음이 놓입니다. 다만 평가하듯 말하면 상대가 위축됩니다.',
    expect: '배우자에게는 말과 행동이 같고 한 번 정한 약속을 지키기를 바랍니다',
    value: '약속이 지켜지고 역할이 선명한 관계를 중요하게 여깁니다',
    stable: '말과 행동이 일치하는 관계',
    deepen: '관계가 깊어지면 역할과 약속을 분명히 하고 싶어집니다. 애매한 상태가 길어지면 답답함이 말로 나갑니다.',
    caution: '기준이 엄해 상대가 평가받는다고 느끼는 패턴',
  },
  신: {
    image: '취향과 태도를 살핀 뒤 천천히 가까워지는 사람',
    start: '말투와 정성이 보이는지 확인한 뒤에 거리를 좁힙니다',
    express: '한 번을 제대로 하는 연락과 세부로 마음을 전합니다',
    contact: '성의 없는 짧은 답보다 한 번을 제대로 하는 연락이 편합니다',
    skill: '상대를 함부로 대하지 않고 말투를 고릅니다',
    excess: '작은 무심함을 크게 읽어 기대가 쉽게 무너집니다',
    tired: '대충인 태도가 반복되면 마음이 식은 듯 거리를 둡니다',
    pattern: '기대가 높아 작은 실망을 크게 읽습니다',
    hurt: '감정이 상하면 바로 따지기보다 마음이 식은 듯 거리를 둡니다',
    mistakeScene:
      '기념일에 성의 없는 메시지가 오면 며칠을 말하지 않습니다. 상대는 바빴을 뿐인데 당신은 무시당했다고 읽습니다. 거리가 생긴 뒤에야 말이 나와 타이밍이 어긋납니다.',
    miss: '꾸밈없고 거친 말투의 사람',
    missWhy: '첫 대화의 말투가 투박하면 호감이 열리기 전에 문이 닫힙니다',
    missReveal: '말투는 투박해도 시간을 지키면 신뢰가 나중에 붙습니다',
    checkPromise: '시간과 말투에 성의가 보이는지',
    checkConflict: '실망했을 때 바로 거리를 두는지 무엇이 싫었는지 한 문장으로 말하는지',
    checkTune: '한 번을 대충 넘기지 않는지',
    household: '생활의 질과 예의가 무너지지 않는지가 중요합니다. 완벽한 상대를 찾다 지칠 수 있습니다.',
    familyWay: '가족 자리에서도 말투와 예의를 기준으로 읽습니다',
    married: '결혼 후에는 집안의 말투와 정리 상태가 마음을 좌우합니다. 완벽한 상대를 찾기보다 서로 고치는 속도가 맞아야 합니다.',
    expect: '배우자에게는 함부로 대하지 않고 정성을 알아주기를 바랍니다',
    value: '존중과 품위 있는 대화를 중요하게 여깁니다',
    stable: '서로를 아끼는 기준이 맞는 관계',
    deepen: '관계가 깊어질수록 대우받는 느낌과 세부가 중요해집니다. 작은 무심함이 크게 다가올 수 있습니다.',
    caution: '기대가 높아 작은 실망을 크게 읽는 패턴',
  },
  임: {
    image: '여러 장면 속에서 자연스럽게 가까워지는 사람',
    start: '한자리에 묶이기보다 움직이며 이야기를 나누다 마음이 열립니다',
    express: '같이 이동하고 새 이야기를 나누며 마음을 보입니다',
    contact: '매일 같은 시간 연락보다 움직일 때마다 이어지는 대화가 편합니다',
    skill: '관계가 답답해지지 않게 바깥 이야깃거리를 가져옵니다',
    excess: '새 자극을 찾다 가까운 사람의 일상을 놓칩니다',
    tired: '집에만 묶이고 바깥 이야기가 막히면 숨이 막힙니다',
    pattern: '새 자극을 찾다 가까운 사람을 소홀히 합니다',
    hurt: '감정이 상하면 자리를 피하고 새 이야기로 덮으려다 상대는 회피한다고 느낍니다',
    mistakeScene:
      '사귄 뒤 주말이 반복되면 새로운 장소를 찾고 상대의 피곤한 하루는 묻지 않습니다. 상대는 같이 있어도 혼자라고 느끼고 당신은 함께 나갔으니 괜찮다고 생각합니다.',
    miss: '한곳에 오래 머물며 일상을 반복하는 사람',
    missWhy: '첫 만남이 조용한 단골 자리면 설렘이 약하다고 읽기 쉽습니다',
    missReveal: '저녁에 오늘 하루를 물어 주면 그 반복이 관계를 붙듭니다',
    checkPromise: '같이 움직이되 중요한 약속은 지키는지',
    checkConflict: '불편을 말하면 화제를 바꾸는지 그 문장을 받는지',
    checkTune: '상대의 쉬는 날을 존중하는지',
    household: '각자 바깥일이 있고 저녁에 이야기를 나누는 구조가 편합니다. 감시처럼 느껴지는 질문은 갈등이 됩니다.',
    familyWay: '가족과 떨어져 움직이는 시간이 있어야 다시 정을 가져옵니다',
    married: '결혼 후에도 각자 바깥일이 있고 저녁에 하루를 나누는 구조가 편합니다. 행선지를 캐묻듯 물으면 갈등이 됩니다.',
    expect: '배우자에게는 활동을 막지 않고 이야깃거리를 같이 만들어 주기를 바랍니다',
    value: '답답하지 않은 움직임과 새로운 대화를 중요하게 여깁니다',
    stable: '함께 움직이되 약속은 지키는 관계',
    deepen: '관계가 깊어져도 새로운 이야기와 바깥 활동이 있어야 숨이 트입니다. 집에만 묶이면 답답함을 느끼기 쉽습니다.',
    caution: '새 자극을 찾다 가까운 사람을 소홀히 하는 패턴',
  },
  계: {
    image: '눈에 띄지 않게 관찰한 뒤 가까이에서 시작하는 사람',
    start: '사람 많은 자리보다 아주 가까운 거리에서 마음을 엽니다',
    express: '큰 고백보다 둘만 아는 짧은 신호로 마음을 전합니다',
    contact: '공개된 자리의 연락보다 둘만 아는 짧은 안부가 편합니다',
    skill: '상대의 침묵을 공백으로 두지 않고 곁을 지킵니다',
    excess: '속마음을 오래 숨겨 상대가 관심이 없다고 오해하게 합니다',
    tired: '모든 시간을 같이 쓰려 하면 말이 더 줄어듭니다',
    pattern: '속마음을 오래 숨겨 상대가 관심이 없다고 오해합니다',
    hurt: '감정이 상하면 말이 더 줄고 상대는 문이 닫혔다고 느낍니다',
    mistakeScene:
      '서운해도 괜찮다고 하고 답이 하루씩 늦어집니다. 상대는 거절로 읽고 당신은 생각할 시간이 필요했을 뿐입니다. 확인 한 문장이 없으면 거리가 굳습니다.',
    miss: '사람 많은 자리에서 먼저 말을 거는 사람',
    missWhy: '소개팅이 시끄러우면 피곤해서 호감이 열리기 전에 자리를 뜨고 싶어집니다',
    missReveal: '단둘이 남을 때 부드러운 태도가 보이면 그 사교성이 바깥일을 열어 줍니다',
    checkPromise: '둘만 아는 짧은 안부를 지키는지',
    checkConflict: '침묵을 거절로 읽지 않고 하루를 두고 다시 묻는지',
    checkTune: '공개된 자리에서 당신을 몰아붙이지 않는지',
    household: '혼자 쉴 시간이 있어야 다시 곁에 정이 갑니다. 모든 일과를 같이 쓰려 하면 말이 더 줄어듭니다.',
    familyWay: '가족 모임이 길면 지치고 집에 돌아온 뒤 둘만의 시간이 필요합니다',
    married: '결혼 후에도 혼자 쉴 칸이 있어야 정을 가져올 수 있습니다. 모든 시간을 같이 쓰려 하면 숨이 막힙니다.',
    expect: '배우자에게는 침묵을 거절로 읽지 말고 곁에 있어 주기를 바랍니다',
    value: '둘만의 시간과 섬세한 이해를 중요하게 여깁니다',
    stable: '조용히 오래 이어지는 관계',
    deepen: '관계가 깊어지면 둘만 있는 시간과 비밀이 지켜지는지가 중요해집니다.',
    caution: '속마음을 오래 숨겨 상대가 관심을 의심하는 패턴',
  },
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
  earth: 'water',
  water: 'fire',
  fire: 'metal',
  metal: 'wood',
}

const STEM_ELEMENT_KEY: Record<string, ElementKey> = {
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

const ELEMENT_PARTNER: Record<
  ElementKey,
  {
    look: string
    personality: string
    jobs: string
    meet: string
    trueScene: string
    talk: string
    living: string
    workWay: string
    moneyWay: string
    fit: string
    clash: string
    paths: string
    emotion: string
    people: string
    duty: string
    dating: string
    photoMood: string
    meetStory: string
    conflict: string
    family: string
    hairStyle: string
    clothing: string
  }
> = {
  wood: {
    look: '선이 곧고 단정한 인상입니다. 옷차림이 깔끔하고 자세가 바른 편입니다',
    personality: '다음 일정을 먼저 말하고 같이 준비하려는 성격',
    jobs: '교육, 기획, 상담, 콘텐츠, 환경, 연구',
    meet: '수업, 전시, 동아리, 산책로처럼 같이 배우고 걷는 자리',
    trueScene: '다음 주 일정을 같이 적을 때 마음이 열립니다',
    talk: '다음 약속을 같이 정하는 대화를 편하게 합니다',
    living: '주말에 무엇을 할지 미리 정해져 있어야 마음이 놓입니다',
    workWay: '배우고 키우는 일에서 보람을 느끼기 쉽습니다',
    moneyWay: '미래를 위한 준비에 돈을 쓰기 쉽고 당장의 여유는 나중에 볼 수 있습니다',
    fit: '같이 계획을 말해도 부담스러워하지 않는 사람과 잘 맞습니다',
    clash: '같은 잔소리가 반복되고 다음 일정이 비면 마음이 닫히기 쉽습니다',
    paths: '수업이나 동아리처럼 같이 배우고 걷는 자리에서 인연이 열리기 쉽습니다. 낯선 소개보다 같은 관심사를 나누는 모임이 먼저인 편입니다.',
    emotion: '감정을 크게 드러내기보다 다음 약속을 잡는 일로 호감을 보입니다',
    people: '많은 사람과 두루 친하기보다 뜻이 맞는 소수를 오래 둡니다',
    duty: '맡은 일은 끝까지 가져가려 하고 약속을 어기면 스스로도 불편해합니다',
    dating: '데이트는 즉흥보다 미리 정한 일정에서 편합니다. 같이 걸으며 다음 주를 말하는 시간이 관계를 깊게 합니다',
    photoMood: '단정한 셔츠나 니트와 곧은 자세입니다. 과장된 미소보다 차분한 눈이 먼저 읽힙니다. 한국과 동아시아권에서 흔히 보는 인상으로 그렸습니다',
    meetStory:
      '같은 수업이나 전시에서 인사하는 사이로 시작합니다. 자료를 나누다 일정이 겹치면 다음 주 약속을 같이 잡으며 사적인 만남으로 기울기 쉽습니다.',
    conflict: '바로 다음 약속을 다시 잡으려 하고 감정을 길게 풀기보다 일정을 고치려 합니다',
    family: '양가 일정은 날짜부터 잡고 역할까지 나눠 두기를 바랍니다',
    hairStyle: '앞머리가 정돈되고 어깨선이 단정한 머리',
    clothing: '셔츠나 니트처럼 선이 곧은 옷',
  },
  fire: {
    look: '눈과 표정이 밝고 목소리가 또렷한 인상입니다',
    personality: '기분을 숨기지 않고 같이 있는 자리를 먼저 만드는 성격',
    jobs: '방송, 마케팅, 공연, 요리, 뷰티, 행사',
    meet: '공연, 맛집, 모임, 축하 자리처럼 사람이 모이고 말이 오가는 곳',
    trueScene: '웃음이 바로 돌아올 때 마음이 열립니다',
    talk: '답이 바로 오는 대화를 편하게 합니다',
    living: '저녁에 오늘 하루를 나눠야 정이 이어집니다',
    workWay: '사람과 반응을 다루는 일에서 힘이 나기 쉽습니다',
    moneyWay: '분위기와 경험에 돈을 쓰기 쉽고 남는 칸은 따로 정해 두는 편이 안전합니다',
    fit: '같이 있을 때 표정이 돌아오는 사람과 잘 맞습니다',
    clash: '답이 없거나 자리를 자주 피하면 관심이 식었다고 읽기 쉽습니다',
    paths: '모임, 행사, 맛집처럼 사람이 모이는 자리에서 인연이 열리기 쉽습니다. 직장 회식이나 지인이 부른 자리도 시작점이 될 수 있습니다.',
    emotion: '기쁨과 서운함이 얼굴과 말투에 바로 드러납니다',
    people: '사람 많은 자리에서도 금방 말을 붙이고 분위기를 살립니다',
    duty: '자리를 빛내는 책임은 잘 지킵니다. 반복되는 실무는 미루기 쉽습니다',
    dating: '데이트는 맛있는 곳이나 사람이 있는 자리에서 시작됩니다. 답이 오면 관계가 빨리 깊어집니다',
    photoMood: '밝은 눈과 또렷한 표정입니다. 따뜻한 조명 아래 생기 있는 얼굴이 잘 맞습니다. 한국과 동아시아권에서 흔히 보는 인상으로 그렸습니다',
    meetStory:
      '회식이나 모임에서 같은 테이블에 앉은 사이로 시작합니다. 그 자리에서 웃음이 오가면 다음 약속을 바로 잡기 쉽습니다. 몇 번 같이 밥을 먹은 뒤에야 단둘이 남는 시간이 생깁니다.',
    conflict: '서운하면 바로 말이 나가거나 자리를 피하고 그날 안에 다시 연락으로 풀려 합니다',
    family: '가족 모임에서도 분위기를 살리려 먼저 말을 꺼내고 조용한 식탁은 견디기 어렵습니다',
    hairStyle: '가볍게 넘기거나 생기가 있는 머리',
    clothing: '따뜻한 색의 니트나 재킷',
  },
  earth: {
    look: '체감이 묵직하고 익숙한 인상입니다. 과장 없이 생활감이 있는 얼굴로 읽히기 쉽습니다',
    personality: '말은 늦어도 밥과 일정을 맞춰 가며 마음을 여는 성격',
    jobs: '부동산, 행정, 유통, 의료 지원, 요식',
    meet: '단골 식당, 동네 모임, 소개팅, 직장 근처처럼 반복해서 마주치는 자리',
    trueScene: '밥을 같이 먹고 일정을 맞출 때 마음이 열립니다',
    talk: '큰 선언보다 일정과 밥 이야기를 같이 하는 대화를 편하게 합니다',
    living: '같은 시간에 밥을 먹고 주간 일정이 맞을 때 마음이 놓입니다',
    workWay: '맡은 일을 끝까지 지키는 태도에서 믿음이 쌓입니다',
    moneyWay: '생활이 흔들리지 않는 쓰임을 먼저 보고 모험은 천천히 합니다',
    fit: '약속을 말보다 행동으로 지키는 사람과 잘 맞습니다',
    clash: '약속이 자주 바뀌면 마음이 무거워집니다',
    paths: '단골 식당, 동네 모임, 소개팅, 직장 근처처럼 반복해서 마주치는 자리에서 인연이 열리기 쉽습니다. 한 번의 강렬한 만남보다 몇 번 얼굴을 본 관계가 시작점이 됩니다.',
    emotion: '감정을 늦게 말합니다. 시간을 맞추는 행동으로 호감을 보입니다',
    people: '넓은 사교보다 단골처럼 오래 보는 사람을 둡니다',
    duty: '생활과 약속을 지키는 책임을 자기 일로 받아들입니다',
    dating: '데이트는 화려한 이벤트보다 밥과 일정을 맞추는 반복에서 깊어집니다',
    photoMood: '과장 없는 편안한 얼굴입니다. 단정하되 꾸민 티가 적은 옷이 잘 맞습니다. 한국과 동아시아권에서 흔히 보는 인상으로 그렸습니다',
    meetStory:
      '직장 근처나 단골 자리에서 인사만 하는 사이로 시작합니다. 같은 시간에 몇 번 마주친 뒤에야 밥을 같이 먹자는 말이 나옵니다. 그 식사가 반복되면 연애로 읽히기 시작합니다.',
    conflict: '화가 나도 일을 먼저 처리하고 말은 하루 뒤에 꺼냅니다. 상대는 무관심으로 읽기 쉽습니다',
    family: '가족 약속도 날짜와 역할을 분명히 하고 싶어 하며 즉흥 방문은 부담입니다',
    hairStyle: '과장 없이 자연스럽게 넘긴 머리',
    clothing: '꾸민 티가 적은 단정한 일상복',
  },
  metal: {
    look: '이목구비가 정돈되고 단정한 인상입니다. 말수가 적어도 선이 분명합니다',
    personality: '할 일과 못 할 일을 분명히 말하고 예의를 기준으로 삼는 성격',
    jobs: '금융, 법률, 군경, 의료, 공학, 품질 관리',
    meet: '세미나, 동문회, 직장, 자격 공부처럼 격식과 실력이 보이는 자리',
    trueScene: '말한 시간과 역할이 지켜질 때 마음이 열립니다',
    talk: '돌려 말하기보다 할 말을 분명히 하는 대화를 편하게 합니다',
    living: '돈과 집안 역할이 숫자로 보일 때 마음이 놓입니다',
    workWay: '전문성과 책임이 보이는 일에서 힘을 쓰기 쉽습니다',
    moneyWay: '낭비보다 필요한 곳에 정확히 쓰는 편입니다',
    fit: '말과 행동이 같은 사람과 잘 맞습니다',
    clash: '말이 흐려지거나 역할이 애매하면 거리감이 생깁니다',
    paths: '직장, 세미나, 동문회처럼 실력과 예의가 보이는 자리에서 인연이 열리기 쉽습니다. 업무로 알게 된 사이가 관계가 되는 경우도 있습니다.',
    emotion: '감정을 길게 설명하기보다 태도와 예의로 마음을 보입니다',
    people: '두루 친하기보다 선이 맞는 사람을 가려 둡니다',
    duty: '맡은 역할과 기한을 자기 이름처럼 지킵니다',
    dating: '데이트도 시간과 장소를 분명히 정합니다. 성의 없는 즉흥은 호감이 식습니다',
    photoMood: '정돈된 이목구비와 단정한 재킷이나 셔츠입니다. 과장된 포즈보다 곧은 시선이 먼저 읽힙니다. 한국과 동아시아권에서 흔히 보는 인상으로 그렸습니다',
    meetStory:
      '업무나 공부로 이름을 아는 사이로 시작합니다. 일을 나누다 태도와 실력이 보이면 업무 밖 대화가 열립니다. 그 대화가 몇 번 이어진 뒤에야 사적인 만남을 제안합니다.',
    conflict: '틀린 점을 바로 가리려 하고 상대는 야단맞은 기분이 되기 쉽습니다',
    family: '가족 일에 역할과 기한을 나누고 싶어 하며 애매한 부탁은 부담입니다',
    hairStyle: '짧게 정돈되거나 선을 살린 머리',
    clothing: '재킷이나 셔츠처럼 선이 분명한 옷',
  },
  water: {
    look: '표정이 온화하고 말 속도가 빠르지 않은 인상입니다. 옷은 편한 편입니다',
    personality: '겉으로는 부드럽게 넘기고 속이야기는 늦게 꺼내는 성격',
    jobs: '무역, IT, 물류, 여행, 언론, 상담, 유통',
    meet: '카페, 여행, 온라인 대화, 이동이 있는 자리처럼 흐름이 열린 곳',
    trueScene: '몇 번 만난 뒤 단둘이 남거나 늦은 시간에 이야기가 길어질 때 마음이 열립니다',
    talk: '자리가 조용해지거나 단둘이 남으면 속이야기가 나옵니다',
    living: '한곳에 묶이기보다 왕래와 바깥 이야기가 있는 생활이 편합니다',
    workWay: '연결하고 옮기는 일에서 적성이 보이기 쉽습니다',
    moneyWay: '움직이는 일에 돈이 붙기 쉽고 남는 칸을 따로 두지 않으면 새기 쉽습니다',
    fit: '침묵을 거절로 읽지 않는 사람과 잘 맞습니다',
    clash: '대화가 막히면 혼자 속으로 멀어집니다',
    paths: '카페, 여행, 온라인 대화, 출장처럼 이동이 있는 자리에서 인연이 열리기 쉽습니다. 기존에 알던 사람과 다른 환경에서 다시 마주칠 때도 관계가 달라질 수 있습니다.',
    emotion: '속마음은 늦게 나옵니다. 짧은 안부나 늦은 대화에 진의가 담깁니다',
    people: '사람 많은 자리보다 한두 사람과 깊게 이어집니다',
    duty: '눈에 띄는 책임보다 뒤에서 사람과 일정을 연결하는 일을 잘합니다',
    dating: '데이트는 붐비는 행사보다 이동이 있는 산책이나 늦은 대화에서 깊어집니다',
    photoMood: '부드러운 선과 온화한 눈입니다. 정면으로 마주 보는 자세가 잘 맞습니다. 한국과 동아시아권에서 흔히 보는 인상으로 그렸습니다',
    meetStory:
      '출장이나 온라인 대화처럼 스쳐 가는 사이로 시작합니다. 다른 장소에서 다시 마주치면 이야기가 길어집니다. 늦은 시간에 단둘이 남는 대화가 생기면 그때부터 연애로 기울기 쉽습니다.',
    conflict: '불편하면 말이 줄고 자리를 피합니다. 상대는 거절로 읽기 쉽습니다',
    family: '긴 가족 모임은 지치고 집에 돌아온 뒤 단둘의 시간이 필요합니다',
    hairStyle: '부드러운 선의 머리와 온화한 눈',
    clothing: '움직이는 데 편한 단정한 옷',
  },
}

const ANIMAL_BOND: Record<string, { grown: string; type: string; private: string; firstMeet: string }> = {
  쥐: {
    grown: '눈치와 타이밍을 살피며 관계를 여는 방식',
    type: '재치 있고 타이밍을 읽는 사람',
    private: '짧은 대화라도 자주 이어지는 거리',
    firstMeet: '소개팅에서 어색한 침묵을 짧게 풀어 주는 사람에게 눈이 갑니다',
  },
  소: {
    grown: '천천히 신뢰를 쌓아 약속을 지키는 방식',
    type: '한결같고 시간을 지키는 사람',
    private: '함께 있는 시간이 규칙적인 거리',
    firstMeet: '소개팅에서 약속 시간을 지키고 말을 쉽게 바꾸지 않는 사람에게 눈이 갑니다',
  },
  호랑이: {
    grown: '먼저 다가가 판을 여는 방식',
    type: '분명하고 활기 있는 사람',
    private: '각자의 영역이 있는 거리',
    firstMeet: '소개팅에서 어색한 자리를 먼저 말로 열어 주는 사람에게 눈이 갑니다',
  },
  토끼: {
    grown: '분위기를 맞춰 갈등을 줄이는 방식',
    type: '부드럽고 배려가 있는 사람',
    private: '다투지 않고 온도를 맞추는 거리',
    firstMeet: '소개팅에서 말을 끊지 않고 상대 속도를 맞춰 주는 사람에게 눈이 갑니다',
  },
  용: {
    grown: '큰 그림을 이야기하며 마음을 여는 방식',
    type: '비전과 변화가 있는 사람',
    private: '함께 다음 주를 말하는 거리',
    firstMeet: '소개팅에서 앞으로의 이야기나 관심사가 분명한 사람에게 눈이 갑니다',
  },
  뱀: {
    grown: '관찰한 뒤 선택하는 방식',
    type: '속마음을 천천히 보여주는 사람',
    private: '소수와만 깊게 지내는 거리',
    firstMeet: '소개팅에서 첫술에 다 말하지 않고 천천히 속을 여는 사람에게 눈이 갑니다',
  },
  말: {
    grown: '움직임과 활동 속에서 가까워지는 방식',
    type: '속도와 에너지가 맞는 사람',
    private: '같이 다니며 숨을 고르는 거리',
    firstMeet: '소개팅에서 앉아서만 있지 않고 다음에 같이 움직이자고 하는 사람에게 눈이 갑니다',
  },
  양: {
    grown: '서로를 살피며 정을 쌓는 방식',
    type: '다정하고 상대의 컨디션을 묻는 사람',
    private: '서로의 컨디션을 묻는 가까운 거리',
    firstMeet: '소개팅에서 상대가 편한지를 먼저 묻는 사람에게 눈이 갑니다',
  },
  원숭이: {
    grown: '유머와 전환으로 긴장을 푸는 방식',
    type: '말과 재치가 통하는 사람',
    private: '가볍되 약속은 있는 거리',
    firstMeet: '소개팅에서 가벼운 농담으로 긴장이 풀리는 사람에게 눈이 갑니다',
  },
  닭: {
    grown: '기준을 나누며 신뢰를 만드는 방식',
    type: '시간과 말투를 분명히 하는 사람',
    private: '품위 있는 사생활의 거리',
    firstMeet: '소개팅에서 시간과 예의가 분명한 사람에게 눈이 갑니다',
  },
  개: {
    grown: '의리와 지킴으로 마음을 증명하는 방식',
    type: '한 사람에게 집중하는 사람',
    private: '믿은 사람에게만 열리는 거리',
    firstMeet: '소개팅에서 다른 자리를 힐끔보지 않고 앞에 앉은 사람에게 집중하는 사람에게 눈이 갑니다',
  },
  돼지: {
    grown: '천천히 지내고 상대를 재촉하지 않는 관계가 익숙합니다',
    type: '서두르지 않는 사람',
    private: '편안히 머무는 거리',
    firstMeet: '소개팅에서 질문을 퍼붓거나 다음 약속을 바로 재촉하지 않는 사람에게 눈이 갑니다',
  },
}

type BondRoleId = 'meet' | 'deepen' | 'settle' | 'space' | 'sync' | 'rest' | 'tend'

const BOND_ROLES: Record<BondRoleId, { label: string; headline: string; detail: string }> = {
  meet: {
    label: '새 인연이 들어오기 쉬운 구간',
    headline: '대화가 늘고 새로운 만남이 생기기 쉬운 십 년입니다.',
    detail: '전부를 맡기기보다 두세 번 만나 답장과 약속이 맞는지 확인하는 흐름입니다.',
  },
  deepen: {
    label: '연애가 깊어지기 쉬운 구간',
    headline: '이미 있는 마음을 더 솔직히 나누기 좋은 십 년입니다.',
    detail: '새 사람보다 지금 가까운 사람과 서운한 점을 말로 푸는 흐름입니다.',
  },
  settle: {
    label: '관계를 결혼으로 구체화하기 쉬운 구간',
    headline: '애매한 사이를 분명한 약속으로 정리하기 좋은 십 년입니다.',
    detail: '동거, 상견례, 혼인 일정처럼 다음 단계를 말로 맞추기 쉬운 흐름입니다.',
  },
  space: {
    label: '속도를 조절해야 하는 구간',
    headline: '너무 붙거나 너무 멀어지지 않게 페이스를 볼 십 년입니다.',
    detail: '침묵을 이별로 읽지 말고 혼자 필요한 시간을 먼저 말하는 흐름입니다.',
  },
  sync: {
    label: '생활을 맞춰 결혼을 시험하기 쉬운 구간',
    headline: '일정과 생활비가 실제로 맞는지 보기 좋은 십 년입니다.',
    detail: '큰 선언보다 주말과 생활비가 같이 돌아가는지가 안정감을 만듭니다.',
  },
  rest: {
    label: '관계를 확인하며 숨을 고르는 구간',
    headline: '새 인연을 늘리기보다 마음을 추스를 십 년입니다.',
    detail: '만남을 멈추라는 뜻이 아니라 지친 채로 새 관계를 열지 말라는 뜻입니다.',
  },
  tend: {
    label: '기존 관계를 고치기 쉬운 구간',
    headline: '이미 가까운 사람의 신뢰를 다시 맞추기 좋은 십 년입니다.',
    detail: '작은 오해를 쌓아 두지 말고 서운한 지점을 구체적으로 말하는 흐름입니다.',
  },
}

function endDot(value: string) {
  const text = value.trim()
  if (!text) return ''
  if (/[.?!…]$/.test(text)) return text
  if (/(다|요|니다|까|셈)$/.test(text)) return `${text}.`
  return `${text}.`
}

function closeClause(value: string) {
  const text = value.trim()
  if (!text) return ''
  if (/[.?!…]$/.test(text)) return text
  if (/(다|요|니다|까)$/.test(text)) return `${text}.`
  return text
}

function sentences(...parts: Array<string | false | null | undefined>) {
  const list = parts
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .map((part) => part.trim())
  if (!list.length) return ''
  const joined = list.map(endDot).join(' ')
  return joined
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

function isWealth(label: string) {
  return /재|财|정재|편재/.test(label)
}

function isOutput(label: string) {
  return /식|食|상|伤|傷|식신|상관/.test(label)
}

function isResource(label: string) {
  return /인|印|편인|정인/.test(label)
}

function isPeer(label: string) {
  return /비|比|겁|劫|비견|겁재/.test(label)
}

function pillarsBy(result: SajuResult, test: (label: string) => boolean) {
  return result.pillars.filter((pillar) => shiLabels(pillar).some(test))
}

const PORTRAIT_AGE_VARIANTS = new Set(['male-fire'])

function portraitAgeSuffix(
  base: string,
  age?: { nowAge: number; key: 'older' | 'same' | 'younger'; close?: boolean },
) {
  if (!age || !PORTRAIT_AGE_VARIANTS.has(base) || age.nowAge <= 0) return ''
  const delta = age.close ? 0 : age.key === 'older' ? 3 : age.key === 'younger' ? -3 : 0
  const look = age.nowAge + delta
  if (look < 33) return '-y'
  if (look >= 42) return '-o'
  return ''
}

export function spousePortraitSrc(
  userGender: 'male' | 'female',
  el: ElementKey,
  age?: { nowAge: number; key: 'older' | 'same' | 'younger'; close?: boolean },
) {
  const spouseGender = userGender === 'female' ? 'male' : 'female'
  const base = `${spouseGender}-${el}`
  return `/love-portraits/${base}${portraitAgeSuffix(base, age)}.jpg`
}

export function spouseElementKey(result: SajuResult, gender: 'male' | 'female'): ElementKey {
  const day = result.pillars.find((p) => p.key === 'day')
  const spouseMark = gender === 'female' ? pillarsBy(result, isOfficer) : pillarsBy(result, isWealth)
  const matchEl = SHENG_FROM[result.dayMaster.key]
  return spouseMark[0]?.stemElement.key ?? day?.branchElement.key ?? matchEl
}

export { ELEMENT_PARTNER, STEM_LOVE, SHENG_FROM }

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

function diShiKind(label: string): 'expand' | 'hold' | 'shift' {
  if (/장생|長生|관대|冠帶|건록|建祿|제왕|帝旺|양|養|태|胎/.test(label)) return 'expand'
  if (/쇠|衰|병|病|사|死|묘|墓|절|絶/.test(label)) return 'hold'
  return 'shift'
}

function rankedBondRoles(d: DaYunEntry): BondRoleId[] {
  const gan = d.ganElement.key
  const zhi = d.zhiElement.key
  const has = (k: ElementKey) => gan === k || zhi === k
  if (has('fire') && has('water')) return ['space', 'meet', 'deepen', 'rest']
  if (has('fire') && has('earth')) return ['sync', 'settle', 'tend', 'deepen']
  if (has('wood') && has('water')) return ['meet', 'deepen', 'space', 'tend']
  if (has('wood') && has('earth')) return ['tend', 'sync', 'deepen', 'settle']
  if (has('water') && has('metal')) return ['deepen', 'space', 'rest', 'settle']
  if (has('earth') && has('metal')) return ['settle', 'sync', 'tend', 'rest']
  if (has('fire') && has('metal')) return ['settle', 'meet', 'space', 'sync']
  if (has('wood') && has('metal')) return ['deepen', 'settle', 'meet', 'tend']
  if (has('fire') && has('wood')) return ['meet', 'sync', 'deepen', 'space']
  if (has('earth') && has('water')) return ['rest', 'tend', 'space', 'sync']
  if (gan === 'fire' || zhi === 'fire') return ['meet', 'sync', 'space', 'deepen']
  if (gan === 'water' || zhi === 'water') return ['deepen', 'rest', 'space', 'tend']
  if (gan === 'earth' || zhi === 'earth') return ['sync', 'tend', 'settle', 'rest']
  if (gan === 'metal' || zhi === 'metal') return ['settle', 'space', 'deepen', 'sync']
  return ['tend', 'deepen', 'meet', 'settle']
}

function pickBondRole(d: DaYunEntry, prev: BondRoleId | null): BondRoleId {
  const ranked = rankedBondRoles(d)
  return ranked.find((id) => id !== prev) ?? ranked[0]
}

function daYunBond(d: DaYunEntry, result: SajuResult, role: BondRoleId, previous?: DaYunEntry | null) {
  const pair = `${withGwaWa(d.ganElement.kr)} ${d.zhiElement.kr}`
  const meta = BOND_ROLES[role]
  let extra = ''
  if (d.ganElement.key === result.weakest.key || d.zhiElement.key === result.weakest.key) {
    extra = ` 평소 약했던 ${result.weakest.kr} 흐름이 들어와 익숙하지 않은 감정을 다루게 될 수 있습니다.`
  }
  const shift = previous ? `이번 십 년은 ${meta.label} 쪽으로 무게가 옮겨 갑니다.` : ''
  return { role, label: meta.label, headline: meta.headline, detail: `${meta.detail}${extra}`, shift, pair }
}

function elToDayKind(el: ElementKey, dayEl: ElementKey) {
  if (el === dayEl) return 'peer'
  if (SHENG_FROM[dayEl] === el) return 'resource'
  if (SHENG_FROM[el] === dayEl) return 'output'
  if (KE_TO[el] === dayEl) return 'officer'
  if (KE_TO[dayEl] === el) return 'wealth'
  return 'peer'
}

function readGanZhiParts(ganZhi: string) {
  const kr = toHangulChars(ganZhi)
  const stemKr = kr.slice(0, 1)
  const branchKr = kr.slice(-1)
  return {
    stemKr,
    branchKr,
    stemEl: STEM_ELEMENT_KEY[stemKr],
    branchEl: BRANCH_ELEMENT[branchKr],
  }
}

function joinWithGwa(items: string[]) {
  const list = items.filter(Boolean)
  if (!list.length) return ''
  if (list.length === 1) return list[0]
  if (list.length === 2) return `${list[0]}과 ${list[1]}`
  return `${list.slice(0, -1).join(', ')}과 ${list[list.length - 1]}`
}

function yearStemLuck(ganZhi: string, dayEl: ElementKey, gender: 'male' | 'female') {
  const gz = readGanZhiParts(ganZhi)
  if (!gz.stemEl) return null
  const kind = elToDayKind(gz.stemEl, dayEl)
  if (gender === 'female') {
    if (kind === 'officer') return 'marry'
    if (kind === 'wealth' || kind === 'output') return 'meet'
    if (kind === 'resource') return 'date'
    return 'judge'
  }
  if (kind === 'wealth') return 'marry'
  if (kind === 'output') return 'meet'
  if (kind === 'resource') return 'date'
  return 'judge'
}

function roleLuck(role: BondRoleId) {
  if (role === 'settle' || role === 'sync') return 'marry'
  if (role === 'deepen' || role === 'tend') return 'date'
  if (role === 'meet') return 'meet'
  return 'judge'
}

function walkBondDaYuns(current: DaYunEntry | null, nowRole: BondRoleId | null, upcoming: DaYunEntry[]) {
  const list: { d: DaYunEntry; role: BondRoleId }[] = []
  if (current && nowRole) list.push({ d: current, role: nowRole })
  let prev = nowRole
  upcoming.forEach((entry) => {
    const role = pickBondRole(entry, prev)
    list.push({ d: entry, role })
    prev = role
  })
  return list
}

function yearLabel(year: number, age: number) {
  return `${year}년(만 ${age}세 전후)`
}

type YearLuckId = 'marry' | 'date' | 'meet' | 'judge'

type TaggedLiuYear = {
  year: number
  age: number
  luck: YearLuckId
  kind: ReturnType<typeof elToDayKind>
  elKr: string
}

type LuckCluster = {
  luck: YearLuckId
  startYear: number
  startAge: number
  endYear: number
  endAge: number
  elKr: string
  kind: ReturnType<typeof elToDayKind>
}

function collectTaggedYears(
  current: DaYunEntry | null,
  upcoming: DaYunEntry[],
  fromYear: number,
  untilYear: number,
  dayEl: ElementKey,
  gender: 'male' | 'female',
) {
  const rows: TaggedLiuYear[] = []
  const seen = new Set<number>()
  const piles = [...(current ? [current] : []), ...upcoming]
  piles.forEach((d) => {
    d.liuNian.forEach((n) => {
      if (n.year < fromYear || n.year > untilYear || seen.has(n.year)) return
      const gz = readGanZhiParts(n.ganZhi)
      if (!gz.stemEl) return
      const luck = yearStemLuck(n.ganZhi, dayEl, gender)
      if (!luck) return
      seen.add(n.year)
      rows.push({
        year: n.year,
        age: n.age,
        luck,
        kind: elToDayKind(gz.stemEl, dayEl),
        elKr: ELEMENT_KR_SHORT[gz.stemEl],
      })
    })
  })
  return rows.sort((a, b) => a.year - b.year)
}

function clusterTaggedYears(rows: TaggedLiuYear[]) {
  const clusters: LuckCluster[] = []
  rows.forEach((row) => {
    const last = clusters[clusters.length - 1]
    if (last && last.luck === row.luck && last.kind === row.kind && row.year === last.endYear + 1) {
      last.endYear = row.year
      last.endAge = row.age
    } else {
      clusters.push({
        luck: row.luck,
        startYear: row.year,
        startAge: row.age,
        endYear: row.year,
        endAge: row.age,
        elKr: row.elKr,
        kind: row.kind,
      })
    }
  })
  return clusters
}

function mergeLuckSpans(rows: TaggedLiuYear[]): LuckCluster[] {
  const spans: LuckCluster[] = []
  rows.forEach((row) => {
    const last = spans[spans.length - 1]
    if (last && last.luck === row.luck && row.year === last.endYear + 1) {
      last.endYear = row.year
      last.endAge = row.age
    } else {
      spans.push({
        luck: row.luck,
        startYear: row.year,
        startAge: row.age,
        endYear: row.year,
        endAge: row.age,
        elKr: row.elKr,
        kind: row.kind,
      })
    }
  })
  return spans
}

function nowClock() {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() + 1 }
}

function luckNowLines(luck: YearLuckId) {
  if (luck === 'date') {
    return {
      meet: '사람을 알고 연애로 이어가는 흐름이 먼저 움직입니다.',
      decide: '결혼은 그 관계를 충분히 확인한 뒤에 따라오는 선택으로 읽힙니다.',
    }
  }
  if (luck === 'meet') {
    return {
      meet: '새로운 사람과 대화가 시작되기 쉬운 때입니다.',
      decide: '만남이 연애로 이어질 수 있는 때입니다.',
    }
  }
  if (luck === 'marry') {
    return {
      meet: '이어 온 관계를 다음 단계로 말하기 쉬운 때입니다.',
      decide: '결혼을 구체적인 선택으로 옮기기 쉬운 때입니다.',
    }
  }
  return {
    meet: '지금 곁의 사람과 앞으로의 관계를 구체적으로 생각하기 쉬운 때입니다.',
    decide: '이 관계를 오래 가져갈 수 있는지 판단하기 쉬운 때입니다.',
  }
}

function firstSpanOf(spans: LuckCluster[], luck: YearLuckId, fromYear: number, untilYear?: number) {
  return spans.find((span) => {
    if (span.luck !== luck) return false
    if (span.endYear < fromYear) return false
    if (untilYear !== undefined && span.startYear > untilYear) return false
    return true
  })
}

function yearOf(scan: LoveMarriageScan, year: number) {
  return scan.years.find((row) => row.year === year)
}

function reviewYearsBeforePeak(scan: LoveMarriageScan, fromYear: number) {
  const peakStart = scan.strongestConsummate?.startYear ?? fromYear + 20
  return scan.years.filter(
    (row) => row.year >= fromYear && row.year < peakStart && row.consider >= 3 && row.consummate < 3,
  )
}

function formatYearNames(years: number[]) {
  const labels = years.map((year) => `${year}년`)
  if (!labels.length) return ''
  if (labels.length === 1) return labels[0]
  if (labels.length === 2) return `${labels[0]}과 ${labels[1]}`
  return joinWithGwa(labels)
}

function buildPart08Detail(scan: LoveMarriageScan, fromYear: number, clockMonth: number) {
  const paragraphs: string[] = []
  const hidden = scan.natal.hiddenOnly
  const notPalace = scan.natal.bondConditions.some((item) => item.code === 'star-not-in-spouse-palace')
  const inPalace = scan.natal.bondConditions.some((item) => item.code === 'star-in-spouse-palace')
  const palaceClash = scan.natal.palaceChong || scan.natal.palaceXing || scan.natal.palaceHai
  const y0 = yearOf(scan, fromYear)
  const y1 = yearOf(scan, fromYear + 1)
  const y2 = yearOf(scan, fromYear + 2)
  const y3 = yearOf(scan, fromYear + 3)
  const peak = scan.strongestConsummate
  const nowPhase = daYunCounselPhase(scan.daYun)
  const nextPhase = daYunCounselPhase(scan.nextDaYun)
  const f0 = yearCounselFlags(y0)
  const f1 = yearCounselFlags(y1)
  const f2 = yearCounselFlags(y2)
  const f3 = yearCounselFlags(y3)

  if (hidden || notPalace) {
    paragraphs.push(
      `원국에는 결혼을 나타내는 기운이 있지만 배우자 자리에 결혼을 나타내는 기운이 직접 놓인 것은 아닙니다. 그래서 연애가 시작됐다고 바로 결혼을 결정하기보다는 실제로 함께 생활할 수 있는 사람인지 확인하는 과정이 중요합니다.`,
    )
  } else if (inPalace || scan.natal.revealed) {
    paragraphs.push(
      `원국에서 결혼을 나타내는 기운이 배우자 자리에서도 읽힙니다. 그래도 연애가 시작됐다고 바로 혼인을 정하기보다 함께 생활할 수 있는지를 확인하는 편이 맞습니다.`,
    )
  } else {
    paragraphs.push(
      `원국에서 결혼 기운을 한 자리로 단정하기는 어렵습니다. 연애와 결혼을 같은 기준으로 보지 말고 함께 생활할 수 있는지를 먼저 확인하면 됩니다.`,
    )
  }

  if (palaceClash) {
    paragraphs.push(
      `특히 배우자 자리의 관계를 보면 상대와 생활 방식을 맞추는 과정에서 불편이 생길 수 있습니다. 좋아하는 마음만으로 관계를 밀어붙이기보다는 서로의 일정과 책임을 실제로 맞출 수 있는지를 확인해야 결혼 판단이 편해집니다.`,
    )
  }

  if (scan.daYun) {
    paragraphs.push(
      `현재 십 년은 ${nowPhase.line} 연애, 관계 발전, 결혼 검토 그리고 혼인 결정은 한 해에 같이 오지 않을 수 있습니다. 상대가 자기 몫을 하는지 생활 방식이 맞는지 서로의 계획을 함께 세울 수 있는지를 보면서 관계가 다음으로 넘어갑니다.`,
    )
  }
  if (scan.nextDaYun) {
    paragraphs.push(
      `다음 십 년(${scan.nextDaYun.startYear}년부터 ${scan.nextDaYun.endYear}년)은 ${nextPhase.line} 앞선 십 년에서 만난 관계가 안정되면 그때의 선택이 더 선명해질 수 있습니다.`,
    )
  }

  const near: string[] = []
  if (y0 && (f0.startEasy || f0.deepenEasy || f0.talkMarryEasy)) {
    if (f0.startEasy && !f0.talkMarryEasy) {
      near.push(
        `${fromYear}년 ${clockMonth}월 이후에는 새로운 관계가 생기거나 이미 있는 관계가 움직이기 쉽습니다. 그 해의 만남이 곧 결혼이라는 뜻은 아닙니다.`,
      )
    } else if (f0.deepenEasy && !f0.decideMarryEasy) {
      near.push(
        `${fromYear}년 ${clockMonth}월 이후에는 이미 있는 관계가 깊어지기 쉽습니다. 결혼 날짜를 정하는 해로 보기보다 태도가 일정한지를 보면 됩니다.`,
      )
    } else {
      near.push(
        `${fromYear}년 ${clockMonth}월 이후에는 관계가 움직이거나 다음 단계 이야기가 나올 수 있습니다. 좋은 관계가 먼저 안정되는지가 더 중요합니다.`,
      )
    }
  } else if (y0) {
    near.push(
      `${fromYear}년 ${clockMonth}월 이후에는 관계를 급히 밀기보다 지금 곁의 사람과 속도가 맞는지를 보기 쉽습니다.`,
    )
  }
  if (y1) {
    if (f1.talkMarryEasy) {
      near.push(
        `${fromYear + 1}년은 관계가 이미 이어지고 있다면 서로의 앞으로를 이야기하기 좋은 해입니다. 좋은 관계라면 결혼 이야기도 자연스럽게 나올 수 있습니다.`,
      )
    } else if (f1.deepenEasy || f1.startEasy) {
      near.push(
        `${fromYear + 1}년은 만남이나 관계가 이어지기 쉬운 해입니다. 결혼 결정보다 상대의 태도를 확인하는 쪽에 가깝습니다.`,
      )
    }
  }
  if (near.length) paragraphs.push(near.join(' '))

  const later: string[] = []
  if (y2) {
    if (f2.talkMarryEasy || f2.decideMarryEasy) {
      later.push(
        `${fromYear + 2}년은 관계가 실제 생활에서도 잘 맞는지를 확인하고 결혼 이야기를 구체화하기 좋은 해입니다.`,
      )
    } else if (f2.deepenEasy) {
      later.push(
        `${fromYear + 2}년은 이미 있는 관계가 생활 리듬과 맞는지 보기 좋은 해입니다. 결정만 서두르지 않아도 관계가 비지 않습니다.`,
      )
    }
  }
  if (y3) {
    if (f3.talkMarryEasy || f3.decideMarryEasy) {
      later.push(
        `${fromYear + 3}년은 결혼 이야기를 현실적인 문제로 구체화하기 좋은 해입니다. 앞선 해에 관계가 안정되었다면 그때의 선택이 더 편해질 수 있습니다.`,
      )
    } else if (f3.startEasy || f3.deepenEasy) {
      later.push(
        `${fromYear + 3}년은 관계가 이어질 수는 있어도 결혼을 한날로 찍는 해로 보기는 어렵습니다. 시간이 지나며 생활이 맞는지가 더 분명해집니다.`,
      )
    }
  }
  if (later.length) paragraphs.push(later.join(' '))

  const midStart = fromYear + 4
  const midEnd = peak ? peak.startYear - 1 : fromYear + 7
  if (peak && midEnd >= midStart) {
    const rows = scan.years.filter((row) => row.year >= peak.startYear && row.year <= peak.endYear)
    const star = rows.some((row) => row.spouseStarOnStem)
    paragraphs.push(
      `${midStart}년부터 ${midEnd}년은 관계가 이어지고 있다면 생활 방식과 책임을 맞춰 가며 결혼 여부를 구체적으로 판단해 갈 수 있는 때입니다. ${fromYear + 1}년부터 좋은 관계가 시작되고 ${fromYear + 2}년과 ${fromYear + 3}년에 함께 생활할 수 있는 사람인지 충분히 확인되면 그 관계가 안정된 뒤 결혼을 결정할 수 있습니다. ${peak.startYear}년부터 ${peak.endYear}년은 ${
        star ? '한 해를 이끄는 글자에 결혼을 나타내는 기운이 겉으로 드러나 ' : ''
      }결혼을 결정하고 실행하기 좋은 조건이 겹치는 시기입니다. 이미 이어진 관계를 다음 단계로 말하고 준비를 실제 혼인으로 연결하기 좋습니다. 그때 만난 사람이 반드시 배우자라는 뜻은 아닙니다.`,
    )
  } else if (peak) {
    const rows = scan.years.filter((row) => row.year >= peak.startYear && row.year <= peak.endYear)
    const star = rows.some((row) => row.spouseStarOnStem)
    paragraphs.push(
      `${peak.startYear}년부터 ${peak.endYear}년은 ${
        star ? '한 해를 이끄는 글자에 결혼을 나타내는 기운이 겉으로 드러나 ' : ''
      }결혼을 결정하고 실행하기 좋은 조건이 겹치는 시기입니다. 이미 이어진 관계를 다음 단계로 말하고 준비를 실제 혼인으로 연결하기 좋습니다. 그때 만난 사람이 반드시 배우자라는 뜻은 아닙니다.`,
    )
  }

  if (peak) {
    paragraphs.push(
      `가장 강한 결혼운만 기다리는 것보다 그 전에 시작된 좋은 관계가 서로의 생활을 맞추며 안정되는지가 더 중요합니다. 그 관계가 충분히 자리 잡으면 더 이른 시기에도 결혼으로 이어질 수 있고 ${peak.startYear}년부터 ${peak.endYear}년에는 결혼을 실제 결정하고 실행하기 좋은 흐름을 받을 수 있습니다.`,
    )
  } else {
    paragraphs.push(
      `가장 강한 결혼운만 기다리는 것보다 그 전에 시작된 좋은 관계가 서로의 생활을 맞추며 안정되는지가 더 중요합니다. 그 관계가 충분히 자리 잡으면 더 이른 시기에도 결혼으로 이어질 수 있습니다.`,
    )
  }

  return paragraphs.filter((item) => item.trim().length > 0)
}

function sceneByKind(kind: ReturnType<typeof elToDayKind>, gender: 'male' | 'female') {
  if (kind === 'resource') {
    return {
      flow: '알고 있던 사람과 연락이 이어지거나 자주 보던 사람과 대화가 깊어지기 쉽습니다.',
      real: '새로 만난 사람이라도 한 번의 강한 인상보다 몇 차례 대화를 이어가며 관계가 만들어집니다.',
      mean: '만남이 반복되면 그 관계는 연애로 이어질 수 있습니다.',
    }
  }
  if (kind === 'peer') {
    return {
      flow: '연애를 계속 이어갈 수 있는 관계인지 판단하는 일이 중요해집니다.',
      real: '서로의 생활 방식이 맞는지 확인하고 앞으로의 관계를 구체적으로 생각하게 됩니다.',
      mean: '이 시기의 선택은 오래 갈 수 있는 관계인지를 가릅니다.',
    }
  }
  if (kind === 'output') {
    return {
      flow: '바깥 활동과 대화가 늘며 사람을 만날 기회가 생깁니다.',
      real: '일과 모임처럼 이야기가 오가는 자리에서 인연이 시작되기 쉽습니다.',
      mean: '사람 선택지가 넓어지면서 연애의 문이 열릴 수 있습니다.',
    }
  }
  if (kind === 'wealth') {
    return gender === 'male'
      ? {
          flow: '이성과의 만남이 생활의 선택과 맞물리기 쉽습니다.',
          real: '같이 쓰는 시간과 돈이 자연스럽게 겹치며 관계가 현실로 다가옵니다.',
          mean: '그 만남이 결혼 이야기로 이어질 수 있습니다.',
        }
      : {
          flow: '호감이 분명한 만남이 생기기 쉽습니다.',
          real: '마음이 움직이면 연락과 데이트로 바로 이어지기 쉽습니다.',
          mean: '그 만남이 연애로 기울 수 있습니다.',
        }
  }
  if (kind === 'officer') {
    return gender === 'female'
      ? {
          flow: '관계를 함께 살 사람인지 판단하는 힘이 커집니다.',
          real: '같이 살지 그리고 혼인을 준비할지처럼 눈앞의 선택이 놓입니다.',
          mean: '이어 온 연애가 결혼이라는 결정으로 옮겨 가기 쉽습니다.',
        }
      : {
          flow: '관계에서 책임과 앞으로의 약속을 분명히 하게 됩니다.',
          real: '애매한 사이를 정리하고 다음 단계를 말로 맞추게 됩니다.',
          mean: '관계가 현실의 약속으로 굳어질 수 있습니다.',
        }
  }
  return {
    flow: '지금 곁의 사람과 앞으로를 구체적으로 생각하게 됩니다.',
    real: '서로의 역할과 생활 리듬이 맞는지가 선명해집니다.',
    mean: '이 관계를 오래 가져갈 수 있는지가 가려집니다.',
  }
}

function joinScene(scene: { flow: string; real: string; mean: string }) {
  return `${scene.flow} ${scene.real} ${scene.mean}`
}

function overlapSpan(spans: LuckCluster[], from: number, until: number) {
  return spans.filter((span) => span.startYear <= until && span.endYear >= from)
}

function daYunYearLabel(d: DaYunEntry) {
  return `${d.startYear}년부터 ${d.endYear}년(만 ${d.startAge}세부터 ${d.endAge}세)`
}

function marryYearsIn(d: DaYunEntry, fromYear: number, dayEl: ElementKey, gender: 'male' | 'female') {
  return d.liuNian
    .filter((n) => n.year >= fromYear && yearStemLuck(n.ganZhi, dayEl, gender) === 'marry')
    .map((n) => ({ year: n.year, age: n.age }))
}

function currentYearLuckLine(
  seun: { year: number; age: number; ganZhi: string },
  daYunRole: BondRoleId | null,
  gender: 'male' | 'female',
  dayEl: ElementKey,
) {
  const yLuck = yearStemLuck(seun.ganZhi, dayEl, gender)
  const dLuck = daYunRole ? roleLuck(daYunRole) : 'judge'
  const label = yearLabel(seun.year, seun.age)
  if (dLuck === 'marry' && yLuck === 'marry') {
    return `${label}는 만남뿐 아니라 관계를 결혼으로 연결해 볼 해에 가깝습니다.`
  }
  if (dLuck === 'marry') {
    return `${label}는 결혼이나 다음 단계 이야기가 나올 수는 있습니다. 그 한 해의 날짜를 한날로 찍기보다 같이 지내는 방식이 맞는지를 보면 됩니다.`
  }
  if (yLuck === 'marry') {
    return `${label}는 배우자 자리와 같은 글자가 들어와 결혼 이야기가 스칠 수는 있습니다. 다만 지금 십 년 전체가 결혼을 결정하는 때라고 보기는 어렵습니다.`
  }
  if (yLuck === 'meet' || dLuck === 'meet') {
    return `${label}는 만남이나 대화가 붙을 수는 있어도 결혼을 결정하는 해로 보기는 어렵습니다.`
  }
  if (yLuck === 'date' || dLuck === 'date') {
    return `${label}는 이미 있는 관계가 깊어질 수는 있어도 결혼을 결정하는 해로 보기는 어렵습니다.`
  }
  return `${label}는 결혼 자체를 결정하는 해라기보다 앞으로 이어질 관계를 가리는 의미가 더 큽니다.`
}

function laterDaYunLuckLine(
  d: DaYunEntry,
  role: BondRoleId,
  fromYear: number,
  dayEl: ElementKey,
  gender: 'male' | 'female',
) {
  const luck = roleLuck(role)
  const label = daYunYearLabel(d)
  const peaks = marryYearsIn(d, fromYear, dayEl, gender).slice(0, 2)
  const peakTxt = peaks.length
    ? `그중 ${joinWithGwa(peaks.map((p) => yearLabel(p.year, p.age)))}을 더 보면 됩니다.`
    : ''
  if (luck === 'marry') {
    return `${label}에는 애매한 사이를 결혼이나 다음 단계로 정하기 쉬워집니다. ${peakTxt}`.trim()
  }
  if (luck === 'meet') {
    return `${label}은 새 만남이 붙기 쉬운 때입니다. 결혼을 결정하는 십 년으로 보기는 어렵습니다.`
  }
  if (luck === 'date') {
    return `${label}은 이미 있는 관계가 깊어지기 쉬운 때입니다. 결혼 결정보다 연애가 먼저인 십 년에 가깝습니다.`
  }
  return `${label}은 관계를 계속 가져갈지 가리는 때에 가깝습니다. 결혼을 결정하는 십 년으로 보기는 어렵습니다.`
}

function periodRoleLabel(role: BondRoleId) {
  if (role === 'meet') return '사람을 새로 알아보기 쉬운 시기'
  if (role === 'deepen') return '가까운 사람과 이야기가 깊어지기 쉬운 시기'
  if (role === 'settle') return '결혼이나 다음 단계를 정하기 쉬운 시기'
  if (role === 'sync') return '같이 살 때의 역할과 책임을 맞춰 보기 쉬운 시기'
  if (role === 'tend') return '이미 가까운 사람의 신뢰를 다시 맞추기 쉬운 시기'
  if (role === 'space') return '관계를 계속 가져갈지 가늠하기 쉬운 시기'
  return '관계가 실제 생활과 결혼으로 이어질 수 있는지를 판단하기 쉬운 시기'
}

function periodElementLine(d: DaYunEntry) {
  return `${d.stemKr}${d.branchKr} 대운이라 천간은 ${d.ganElement.kr}이고 지지는 ${d.zhiElement.kr}입니다`
}

function periodNowCopy(role: BondRoleId, d: DaYunEntry, result: SajuResult) {
  const span = `${d.startYear}년부터 ${d.endYear}년(${d.startAge}세부터 ${d.endAge}세)`
  const weak =
    d.ganElement.key === result.weakest.key || d.zhiElement.key === result.weakest.key
      ? `사주에서 약했던 ${result.weakest.kr} 기운이 들어와 평소와 다른 선택이 나올 수 있습니다.`
      : ''
  let meaning = '어떤 사람을 만나는지보다 그 관계가 실제 생활과 결혼으로 이어질 수 있는지를 판단하기 쉬운 십 년입니다. 결혼을 서두르는 힘이 가장 센 때는 아닙니다.'
  if (role === 'meet') {
    meaning = '새 만남과 대화가 붙기 쉬운 십 년입니다. 결혼을 확정하는 때라기보다 사람을 알아보는 때에 가깝습니다.'
  } else if (role === 'deepen') {
    meaning = '새 사람보다 이미 있는 관계의 속마음을 나누기 쉬운 십 년입니다.'
  } else if (role === 'tend') {
    meaning = '이미 가까운 사람과의 오해를 풀고 신뢰를 다시 맞추기 쉬운 십 년입니다.'
  } else if (role === 'settle') {
    meaning = '애매한 사이를 결혼이나 다음 단계로 정하기 쉬운 십 년입니다. 날짜를 한날로 찍는 뜻이 아니라 다음 단계를 말로 맞추기 쉽다는 뜻입니다.'
  } else if (role === 'sync') {
    meaning = '같이 살 때 역할과 책임이 맞는지가 드러나기 쉬운 십 년입니다.'
  } else if (role === 'space') {
    meaning = '관계를 붙들기만 하기보다 계속 가져갈지를 가늠하기 쉬운 십 년입니다.'
  }
  return sentences(`${span}은 ${periodElementLine(d)}`, meaning, weak)
}

function periodDiffCopy(prev: BondRoleId | null, role: BondRoleId) {
  if (!prev || prev === role) return ''
  if (prev === 'rest' && role === 'space') {
    return '앞선 십 년보다 관계를 유지하는 일 자체보다 계속 가져갈 이유가 있는지를 보게 됩니다.'
  }
  if (prev === 'rest' && role === 'tend') {
    return '앞선 십 년보다 새 사람을 고르는 일보다 이미 가까운 사람의 신뢰를 다시 맞추게 됩니다.'
  }
  if (prev === 'rest' && role === 'settle') {
    return '앞선 십 년보다 애매한 사이를 결혼이나 다음 단계로 정하기 쉬워집니다.'
  }
  if (prev === 'rest' && role === 'sync') {
    return '앞선 십 년보다 같이 살 때 역할이 맞는지가 선명해집니다.'
  }
  if (prev === 'rest' && role === 'meet') {
    return '앞선 십 년보다 새 만남이 붙기 쉬워집니다.'
  }
  if (prev === 'rest' && role === 'deepen') {
    return '앞선 십 년보다 이미 있는 마음을 더 솔직히 나누기 쉬워집니다.'
  }
  if ((prev === 'space' || prev === 'rest' || prev === 'tend') && (role === 'settle' || role === 'sync')) {
    return '앞선 십 년보다 결혼이나 다음 단계를 실제 선택으로 말하기 쉬워집니다.'
  }
  if ((prev === 'meet' || prev === 'deepen') && (role === 'settle' || role === 'sync')) {
    return '사람을 알아보던 때에서 다음 단계를 정하는 쪽으로 바뀝니다.'
  }
  if (role === 'meet') return '앞선 십 년보다 새 만남이 붙기 쉬워집니다.'
  if (role === 'deepen') return '앞선 십 년보다 이미 있는 관계의 속마음을 나누기 쉬워집니다.'
  if (role === 'tend') return '앞선 십 년보다 가까운 사람의 신뢰를 다시 맞추게 됩니다.'
  if (role === 'settle') return '앞선 십 년보다 애매한 사이를 다음 단계로 정하기 쉬워집니다.'
  if (role === 'sync') return '앞선 십 년보다 같이 살 때의 역할이 선명해집니다.'
  if (role === 'space') return '앞선 십 년보다 관계를 계속 가져갈지를 가늠하게 됩니다.'
  return '앞선 십 년과 달리 관계에서 고르는 기준이 달라집니다.'
}

function periodNextCopy(d: DaYunEntry, role: BondRoleId, prev: BondRoleId | null) {
  const span = `${d.startYear}년부터 ${d.endYear}년(${d.startAge}세부터 ${d.endAge}세)`
  let meaning = '관계가 생활로 이어질 수 있는지를 보게 됩니다.'
  if (role === 'meet') meaning = '새 만남과 대화가 붙기 쉬워집니다.'
  else if (role === 'deepen') meaning = '이미 있는 관계의 속마음을 나누기 쉬워집니다.'
  else if (role === 'tend') meaning = '가까운 사람의 신뢰를 다시 맞추게 됩니다.'
  else if (role === 'settle') meaning = '애매한 사이를 결혼이나 다음 단계로 정하기 쉬워집니다. 결혼운이 가장 세다고 단정하지는 않습니다.'
  else if (role === 'sync') meaning = '같이 살 때 역할과 책임이 맞는지가 선명해집니다.'
  else if (role === 'space') meaning = '관계를 붙들기만 하기보다 계속 가져갈지를 가늠하게 됩니다.'
  return sentences(`${span}은 ${periodElementLine(d)}`, periodDiffCopy(prev, role), meaning)
}

function loveYearCopy(
  role: BondRoleId | null,
  seun: { year: number; ganZhi: string } | null,
  result: SajuResult,
  focus: LoveStatus,
) {
  if (!seun) return '올해를 특정하지 못해 한 해 단위는 참고만 합니다.'
  const y = seun.year
  const gz = readGanZhiParts(seun.ganZhi)
  let cause = ''
  if (gz.stemEl) {
    const kind = elToDayKind(gz.stemEl, result.dayMaster.key)
    if (kind === 'officer') cause = `${y}년 세운은 책임과 기준이 드러나는 쪽에 가깝습니다.`
    else if (kind === 'resource') cause = `${y}년 세운은 관계를 버티게 하는 태도를 보게 되는 쪽에 가깝습니다.`
    else if (kind === 'output') cause = `${y}년 세운은 말과 바깥 활동이 늘 수 있는 쪽에 가깝습니다.`
    else if (kind === 'wealth') cause = `${y}년 세운은 만남이나 이동이 붙기 쉬운 쪽에 가깝습니다.`
    else cause = `${y}년 세운은 역할과 자존을 나누는 일이 드러나기 쉬운 쪽에 가깝습니다.`
  }
  let action = `${y}년에는 새 사람을 급히 늘리기보다 한 관계가 실제로 남는지를 가늠하기 쉽습니다.`
  if (role === 'meet') {
    action = `${y}년에는 새 만남이 붙어도 결혼을 바로 정하기보다 상대의 태도를 보는 해가 됩니다.`
  } else if (role === 'deepen' || role === 'tend') {
    action = `${y}년에는 새 사람보다 지금 가까운 사람과 무엇이 불편한지를 말로 나누기 쉽습니다.`
  } else if (role === 'settle' || role === 'sync') {
    action = `${y}년에는 결혼이나 다음 단계 이야기가 나와도 날짜를 한날로 찍기보다 같이 지내는 방식이 맞는지를 보면 됩니다.`
  } else if (focus === 'dating' || focus === 'married') {
    action = `${y}년에는 새 사람을 늘리기보다 지금 상대와 생활이 맞는지 가늠하기 쉽습니다.`
  } else if (focus === 'considering') {
    action = `${y}년에는 관계를 이어 갈지 정리할지를 급히 정하기보다 같이 지낼 때의 불편이 말로 풀리는지를 보면 됩니다.`
  }
  return cause ? sentences(cause, action) : action
}

function yearLoveAnswer(role: BondRoleId | null, year: number | undefined, focus: LoveStatus) {
  const y = withEunNeun(year ? `${year}년` : '올해')
  const withSomeone = focus === 'dating' || focus === 'married'
  const thinking = focus === 'considering'
  const hasCrush = focus === 'crush'

  let air = `${y} 관계를 급하게 밀기보다 천천히 살펴보기 좋은 해입니다.`
  if (role === 'meet') air = `${y} 대화가 늘고 새로운 만남이 생기기 쉬운 해입니다.`
  if (role === 'deepen') air = `${y} 이미 있는 마음을 더 솔직하게 나누기 좋은 해입니다.`
  if (role === 'settle') air = `${y} 애매하게 이어 온 사이를 말로 정리하기 좋은 해입니다.`
  if (role === 'sync') air = `${y} 생활 리듬을 맞추며 같이 지내 보기 좋은 해입니다.`
  if (role === 'tend') air = `${y} 새로운 사람보다 지금 가까운 사람과의 오해를 풀기 좋은 해입니다.`
  if (role === 'space') air = `${y} 너무 자주 만나거나 너무 뜸해지지 않게 페이스를 조절하기 좋은 해입니다.`
  if (role === 'rest') air = `${y} 새 인연을 늘리기보다 지금 관계의 속도를 확인하기 좋은 해입니다.`

  let scene = '마음이 가는 방향으로 천천히 움직이면 됩니다.'
  if (withSomeone) {
    scene =
      role === 'rest' || role === 'space'
        ? '지금 만나는 사람과는 큰 계획을 세우기보다 편한 대화를 먼저 나누는 것이 좋습니다.'
        : '지금 만나는 사람과 올해를 같이 보내면 사이가 더 깊어질 수 있습니다.'
  } else if (hasCrush) {
    scene =
      role === 'rest'
        ? '좋아하는 마음은 두되 마음이 좀 가라앉은 뒤에 말을 건네는 편이 덜 흔들립니다.'
        : '마음이 가는 사람에게 짧은 대화를 이어 가면 됩니다.'
  } else if (thinking) {
    scene =
      role === 'rest' || role === 'space'
        ? '관계를 이어 갈지 정리할지는 마음이 편해진 뒤에 말해도 늦지 않습니다.'
        : '지금 관계에서 무엇이 편한지 천천히 보면 답이 나옵니다.'
  } else {
    scene =
      role === 'rest'
        ? '새로운 사람은 마음이 좀 편해진 다음에 만나도 늦지 않습니다.'
        : '대화가 자연스럽게 열리는 자리에서 천천히 사람을 보면 됩니다.'
  }

  let marry = '앞으로 몇 년 안에 결혼할 시점을 특정해서 보기보다는 어떤 사람과 인연이 이어지는지 그리고 관계가 어떻게 깊어지는지를 함께 살펴보는 것이 좋습니다.'
  if (focus === 'married' || thinking) {
    marry =
      role === 'settle' || role === 'sync'
        ? '일상을 맞추는 해라 결혼이나 다음 단계 이야기를 꺼내 보아도 어색하지 않습니다.'
        : '결혼 날짜를 재촉하기보다 서로 편하게 지내는지를 먼저 보는 것이 좋습니다.'
  }

  return { air, scene, marry }
}

function ageFit(result: SajuResult, gender: 'male' | 'female', partner: string) {
  const olderScore = pillarsBy(result, isOfficer).length + pillarsBy(result, isResource).length
  const sameScore = pillarsBy(result, isPeer).length
  const youngerScore = pillarsBy(result, isOutput).length
  type AgeKey = 'older' | 'same' | 'younger'
  let key: AgeKey = 'same'
  if (olderScore > sameScore && olderScore > youngerScore) key = 'older'
  else if (youngerScore > sameScore && youngerScore > olderScore) key = 'younger'
  else if (sameScore > olderScore && sameScore > youngerScore) key = 'same'
  else if (youngerScore === olderScore && youngerScore > sameScore) key = gender === 'female' ? 'older' : 'younger'
  const label = key === 'older' ? '연상' : key === 'younger' ? '연하' : '동갑'
  const max = Math.max(olderScore, sameScore, youngerScore)
  const min = Math.min(olderScore, sameScore, youngerScore)
  const close = max === 0 || max - min <= 0
  const lean =
    key === 'older'
      ? `이 사주는 나이 숫자보다 관계에서 조금 더 성숙하고 의지할 수 있는 태도를 가진 ${partner}에게 안정감을 느끼는 흐름이 읽힙니다.`
      : key === 'younger'
        ? `이 사주는 나이 숫자보다 말과 일정이 가볍고 새 이야기에 열린 ${partner}에게 숨이 트이는 흐름이 읽힙니다.`
        : `이 사주는 나이 차이보다 대화와 생활의 속도가 비슷한 ${partner}에게 마음이 놓이는 흐름이 읽힙니다.`
  return { key, label, olderScore, sameScore, youngerScore, close, lean }
}

function spouseAgeTone(nowAge: number, key: 'older' | 'same' | 'younger') {
  if (key === 'older') {
    return nowAge >= 32
      ? '또래보다 생활 경험이 느껴지고 자기 기준이 분명한 인상'
      : '당신보다 생활을 먼저 겪어 본 성숙한 인상'
  }
  if (key === 'younger') {
    return nowAge >= 32
      ? '또래보다 말과 일정이 가볍고 새 이야기에 열린 인상'
      : '당신보다 생활의 무게가 가벼운 인상'
  }
  return '대화와 생활의 속도가 비슷한 인상'
}

function partnerGiveFeel(stemKr: string) {
  if (stemKr === '갑' || stemKr === '경') {
    return '같이 있는 사람은 방향이 분명해 든든하다고 느끼기 쉽습니다. 다만 속도가 빠를 때는 결정할 틈이 없다고 느낄 수도 있습니다.'
  }
  if (stemKr === '병' || stemKr === '임') {
    return '같이 있는 사람은 반응이 살아 있어 함께 있는 시간이 편하다고 느끼기 쉽습니다. 다만 침묵이 길어지면 관심이 식었다고 오해할 수도 있습니다.'
  }
  if (stemKr === '기') {
    return '같이 있는 사람은 당신이 잘 챙긴다고 느끼기 쉽습니다. 다만 당신이 원하는 것을 말하지 않으면 상대는 당신이 괜찮은 줄 압니다.'
  }
  if (stemKr === '을') {
    return '같이 있는 사람은 당신이 잘 맞춰 준다고 느끼기 쉽습니다. 다만 싫은 소리를 아껴 두면 상대는 당신이 즐거운 줄 압니다.'
  }
  if (stemKr === '계') {
    return '같이 있는 사람은 당신이 조용히 곁을 지킨다고 느끼기 쉽습니다. 다만 속마음을 늦게 말하면 관심이 없다고 오해할 수 있습니다.'
  }
  if (stemKr === '무') {
    return '같이 있는 사람은 당신이 자리를 지켜 준다고 느끼기 쉽습니다. 다만 결정이 늦으면 답답하다고 느낄 수도 있습니다.'
  }
  if (stemKr === '정') {
    return '같이 있는 사람은 당신이 한 사람에게 오래 마음을 둔다고 느끼기 쉽습니다. 다만 예민함이 길어지면 숨이 막힌다고 느낄 수도 있습니다.'
  }
  if (stemKr === '신') {
    return '같이 있는 사람은 당신이 말투와 정성을 본다고 느끼기 쉽습니다. 다만 작은 실수도 크게 읽힌다고 위축될 수 있습니다.'
  }
  return '같이 있는 사람은 한결같거나 책임이 분명하다고 느끼기 쉽습니다. 다만 감정 설명이 늦으면 차갑다고 오해할 수도 있습니다.'
}

const ELEMENT_KR_SHORT: Record<ElementKey, string> = {
  wood: '목',
  fire: '화',
  earth: '토',
  metal: '금',
  water: '수',
}

function firstLikeHook(el: ElementKey) {
  if (el === 'wood') return '같은 관심사로 다음 약속을 자연스럽게 잡는 사람'
  if (el === 'fire') return '말과 표정이 바로 돌아오는 사람'
  if (el === 'earth') return '몇 번 얼굴을 본 뒤에야 마음이 열리는 사람'
  if (el === 'metal') return '시간과 태도가 분명한 사람'
  return '단둘의 대화가 자연스럽게 길어지는 사람'
}

function laterFitHook(el: ElementKey) {
  if (el === 'wood') return '미리 정한 일정을 같이 지켜 가는 사람'
  if (el === 'fire') return '만남이 일상이 되어도 안부나 표정이 이어지는 사람'
  if (el === 'earth') return '밥 시간과 약속을 흔들리지 않게 맞추는 사람'
  if (el === 'metal') return '말한 것과 행동이 같은 사람'
  return '침묵을 거절로 키우지 않는 사람'
}

export function buildLoveDeepPages(
  result: SajuResult,
  _name: string,
  hourUnknown: boolean,
  gender: 'male' | 'female',
  mbti: MBTIType | null,
  loveFocus: LoveStatus,
): ThemeDeepPage[] {
  const callerName = loveReportName(_name)
  const day = result.pillars.find((p) => p.key === 'day')
  const month = result.pillars.find((p) => p.key === 'month')
  const hour = result.pillars.find((p) => p.key === 'hour')
  const stemKr = result.dayMasterStemKr
  const love = STEM_LOVE[stemKr] ?? STEM_LOVE.갑
  const output = pillarsBy(result, isOutput)
  const he = filterInteractions(result, ['천간합', '지지육합', '지지삼합'])
  const chong = filterInteractions(result, ['천간충', '지지충', '지지형', '지지해', '원진'])
  const guimen = filterInteractions(result, ['귀문관'])
  const daYun = currentDaYun(result)
  const seun = currentLiuNian(result)
  const upcoming = result.daYun.filter((_, i) => i > result.currentDaYunIndex).slice(0, 4)
  const monthBond = month ? ANIMAL_BOND[month.animal] : null
  const hourBond = hour ? ANIMAL_BOND[hour.animal] : null
  const hourKind = hour ? diShiKind(hour.diShi) : 'shift'
  const nowRole = daYun ? pickBondRole(daYun, null) : null
  const nowPortrait = daYun && nowRole ? daYunBond(daYun, result, nowRole) : null
  const daYunName = daYun ? `${daYun.stemKr}${daYun.branchKr}` : ''
  const partner = gender === 'female' ? '남자' : '여자'
  const age = ageFit(result, gender, partner)
  const attractEl = month?.branchElement.key ?? result.dominant.key
  const matchEl = SHENG_FROM[result.dayMaster.key]
  const spouseEl = spouseElementKey(result, gender)
  const attractP = ELEMENT_PARTNER[attractEl]
  const matchP = ELEMENT_PARTNER[matchEl]
  const spouseP = ELEMENT_PARTNER[spouseEl]
  const meetEl = output.length ? output[0].branchElement.key : attractEl
  const meetP = ELEMENT_PARTNER[meetEl]
  const yearAsk = yearLoveAnswer(nowRole, seun?.year, loveFocus)
  const nowAge = seun?.age ?? daYun?.startAge ?? 0
  const nearAgeLimit = nowAge + 12
  const isNearDaYun = (d: { startAge: number }) => d.startAge <= nearAgeLimit
  const marryAgeBits: string[] = []
  if ((nowRole === 'settle' || nowRole === 'sync') && daYun && isNearDaYun(daYun)) {
    marryAgeBits.push(`지금 십 년(${daYun.startAge}세부터 ${daYun.endAge}세)`)
  }
  let marryPrev = nowRole
  upcoming.forEach((d) => {
    const role = pickBondRole(d, marryPrev)
    marryPrev = role
    if ((role === 'settle' || role === 'sync') && isNearDaYun(d)) {
      marryAgeBits.push(`${d.startAge}세부터 ${d.endAge}세`)
    }
  })
  const marryWhen = marryAgeBits.length
    ? `가까운 몇 년 안에는 ${joinKr(marryAgeBits)}에 다음 단계 이야기가 나올 수 있습니다.`
    : nowRole === 'rest' || nowRole === 'space'
      ? '앞으로 몇 년은 결혼 시점을 정해 두기보다 어떤 사람과 인연이 이어지는지 그리고 관계가 어떻게 깊어지는지를 살펴보는 것이 좋습니다.'
      : '앞으로 몇 년은 사람을 알아보고 마음이 맞는지 확인하는 시기로 보면 됩니다.'
  const mbtiProfile = mbti ? MBTI_DATA[mbti] : null
  const yang = YANG_STEM.has(stemKr)
  const mbtiOut = mbti ? mbti.startsWith('E') : null
  const styleMatch = mbtiOut !== null && mbtiOut === yang
  const mbtiBridge = mbtiProfile
    ? styleMatch
      ? `MBTI로 고르신 ${mbti}도 마음을 여는 속도와 맞물립니다. 처음에는 ${love.start} 사귄 뒤에는 ${love.express}`
      : `MBTI로 고르신 ${mbti}의 겉모습과 사주에서 읽히는 속도가 다를 수 있습니다. 상대는 첫인상만 보고 당신의 마음을 오해하기 쉽습니다. 사귀기 시작하면 ${love.express}`
    : hourUnknown
      ? '태어난 시간이 없어 둘만 있을 때의 모습은 참고만 해 주세요.'
      : '태어난 시간과 지역 시차를 반영했습니다.'
  const ageTone = spouseAgeTone(nowAge, age.key)
  const attractSameAsMatch = attractEl === matchEl
  const spouseMatchesFit = spouseEl === matchEl
  const fromYear = seun?.year ?? daYun?.startYear ?? 0
  const dayEl = result.dayMaster.key
  const laterEnd = fromYear + 19
  const marriageScan = scanLoveMarriage(result, gender, fromYear, laterEnd, hourUnknown)
  const clock = nowClock()
  const clockMonth = seun && seun.year === clock.year ? clock.month : 1
  const reviewYears = reviewYearsBeforePeak(marriageScan, fromYear)
  const reviewYearNames = formatYearNames(reviewYears.map((row) => row.year))
  const peak = marriageScan.strongestConsummate
  const marryCard = reviewYearNames
    ? reviewYearNames
    : seun
      ? `${seun.year + 1}년 이후 관계가 맞으면 결혼 이야기를 꺼내 볼 수 있습니다`
      : '좋은 관계가 있으면 결혼 이야기를 꺼내 보기 충분한 때로 읽힙니다'
  const monthNotes = seun
    ? [`${seun.year}년 ${clockMonth}월 이후에는 새로운 관계가 생기거나 이미 있는 관계가 움직일 수 있습니다.`]
    : ['올해는 새로운 관계가 생기거나 이미 있는 관계가 움직일 수 있습니다.']
  const portraitEl = spouseMatchesFit ? spouseEl : matchEl
  const portraitP = ELEMENT_PARTNER[portraitEl]
  const portraitSrc = spousePortraitSrc(gender, portraitEl, {
    nowAge,
    key: age.key,
    close: age.close,
  })
  const nowPhase = daYunCounselPhase(marriageScan.daYun)
  const datingNowLine =
    loveFocus === 'dating' || loveFocus === 'married'
      ? sentences(yearAsk.marry, '지금 옆에 있는 사람과는 감정 이야기만이 아니라 일정과 생활비가 실제로 맞는지가 더 중요합니다')
      : loveFocus === 'considering'
        ? sentences(yearAsk.marry, '날짜를 정하는 일보다 같이 지낼 때의 불편이 말로 풀리는지가 먼저입니다')
        : marryWhen
  const firstHook = firstLikeHook(attractEl)
  const laterHook = laterFitHook(matchEl)
  const part08Body = buildPart08Detail(marriageScan, fromYear, clockMonth)
  const olderFitWhy =
    age.olderScore > 0
      ? `이 사주에서는 상대의 책임감과 안정감을 중요하게 보는 성향이 뚜렷합니다. 그래서 연상 쪽이 더 안정적으로 읽힙니다.`
      : `연상이 가장 세게 읽히지는 않아도 자기 생활을 스스로 책임지는 상대와는 갈등이 덜합니다.`
  const sameFitWhy =
    age.sameScore > 0
      ? `또래와 역할을 나누는 흐름이 있어 위아래를 크게 두지 않는 동갑과 편해질 수 있습니다.`
      : `동갑은 비슷한 세대의 경험을 나누기 쉽습니다. 다만 지금 사주에서는 그 흐름이 가장 세지는 않습니다.`
  const youngerFitWhy =
    age.youngerScore > 0
      ? `표현을 밖으로 내는 흐름이 있어 표현이 분명한 연하와 초반 만남이 수월할 수 있습니다.`
      : `표현이 분명한 연하는 초반에 도움이 될 수 있습니다. 다만 지금 사주에서는 그 흐름이 가장 세지는 않습니다.`
  const travelMeet = meetEl === 'water'
  const meetStageLine =
    nowRole === 'meet'
      ? '지금 십 년은 인연이 들어오기 쉬운 시기입니다.'
      : nowRole === 'deepen' || nowRole === 'tend'
        ? '지금 십 년은 연애가 깊어지기 쉬운 시기입니다.'
        : nowRole === 'settle' || nowRole === 'sync'
          ? '지금 십 년은 결혼을 결정하거나 기존 관계를 결혼으로 이어 보기 쉬운 시기입니다.'
          : nowRole === 'rest' || nowRole === 'space'
            ? '지금 십 년은 인연을 억지로 늘리기보다 속도를 조절하기 쉬운 시기입니다.'
            : '지금 십 년의 흐름을 한 칸으로 단정하지는 않습니다.'

  const firstType = monthBond?.type ?? attractP.personality
  const typeAnswer = attractSameAsMatch
    ? `처음 마음이 가는 사람과 사귄 뒤에도 편한 사람은 같은 방향입니다. 같은 사람이라도 소개팅 자리에서 눈에 들어오는 행동과 세 번째 만남에서 마음이 놓이는 행동은 다릅니다.`
    : `처음에는 ${firstHook}에게 마음이 갑니다. 사귀기 시작하고 만남이 세 번을 넘기면 ${laterHook}과 있을 때 더 편합니다.`
  const nowMarriageState =
    nowRole === 'meet'
      ? '지금 결혼운은 새 인연이 들어오기 쉬운 쪽에 가깝습니다. 결혼을 확정하는 힘이 가장 센 구간은 아닙니다.'
      : nowRole === 'deepen' || nowRole === 'tend'
        ? '지금 결혼운은 이미 가까운 사람과 이야기가 깊어지기 쉬운 쪽에 가깝습니다. 새 사람을 늘리기보다 지금 관계를 확인하는 흐름입니다.'
        : nowRole === 'settle' || nowRole === 'sync'
          ? '지금 결혼운은 관계를 결혼이나 동거처럼 다음 단계로 구체화하기 쉬운 쪽에 가깝습니다. 결혼한다 안 한다를 확정하는 글자는 아닙니다.'
          : nowRole === 'rest' || nowRole === 'space'
            ? '지금 결혼운은 새 인연을 늘리거나 날짜를 정하기보다 속도를 조절하며 관계를 확인하기 쉬운 쪽에 가깝습니다.'
            : '지금 결혼운은 한 칸으로 단정하지 않고 올해 대화가 열리는 달을 참고하면 됩니다.'

  const part08Summary = [
        marriageScan.natal.hiddenOnly ||
        marriageScan.natal.bondConditions.some((item) => item.code === 'star-not-in-spouse-palace') ||
        marriageScan.timingGap.present
          ? '결혼 인연이 없는 것이 아니라 연애와 결혼을 같은 시기에 결정하지 않는 구조입니다. 관계가 생긴 뒤 실제 생활이 맞는지 확인하면서 결혼 여부를 판단하는 편입니다.'
          : '연애와 결혼을 같은 시기에 결정하지 않습니다. 관계가 생긴 뒤 실제 생활이 맞는지 확인하면서 결혼 여부를 판단하는 편입니다.',
        '연애, 관계 발전, 결혼 검토 그리고 혼인 결정은 서로 다른 해에 나타날 수 있습니다.',
        reviewYearNames
          ? `결혼 이야기를 구체적으로 꺼내기 좋은 시기는 ${reviewYearNames}입니다.`
          : '',
        peak
          ? `결혼을 실제 결정하고 실행하는 조건이 가장 강하게 겹치는 때는 ${peak.startYear}년부터 ${peak.endYear}년입니다. 그때만 결혼할 수 있다는 뜻은 아닙니다.`
          : '',
      ]
        .filter(Boolean)
        .join(' ')

  const part01Body = [
    `사랑할 때의 당신은 ${love.image}입니다. 마음이 생기기 전에는 ${love.start}.`,
    sentences(`사귀기로 마음먹으면 ${love.express}`, `연락할 때는 ${love.contact}`),
    partnerGiveFeel(stemKr),
    love.deepen,
    sentences(love.skill, `그 태도가 지나치면 ${love.excess}`, love.tired),
    sentences(love.hurt, '관계가 멀어질 때도 큰 선언보다 이런 태도가 먼저 바뀝니다.'),
    mbtiBridge,
  ]

  const part02Body = [
    month
      ? `태어난 달의 흐름은 ${pillarCombo(month)}로 읽힙니다. ${monthBond ? monthBond.grown : '익숙한 사람 사이 분위기'}라 첫 호감도 ${firstType}에게 가기 쉽습니다.`
      : `첫 만남에서는 ${firstType}에게 마음이 움직이기 쉽습니다.`,
    monthBond
      ? `${monthBond.firstMeet} 직장이나 친구 소개에서도 ${monthBond.type}이면 첫 대화가 길어지기 쉽습니다.`
      : `소개팅 첫 대화에서 ${attractP.personality}인 사람에게 마음이 열리기 쉽습니다.`,
    `말의 속도와 질문 방식도 같이 봅니다. ${attractP.talk} 그 속도가 맞지 않으면 인상은 강해 보여도 호감이 잘 안 붙습니다.`,
    `옷차림과 인상은 ${attractP.look} 과하게 꾸민 티보다 그 태도가 편한 사람에게 시선이 더 오래 갑니다.`,
    `호감이 붙는 때는 ${attractP.trueScene} 식사가 끝난 뒤 단둘이 남거나 집에 돌아온 뒤 짧은 안부가 남으면 두 번째 만남으로 이어지기 쉽습니다.`,
    `그 여유가 두세 번 반복되면 다음에 또 보고 싶어져 연락을 이어 갑니다. 반대로 첫 만남부터 답을 재촉하는 상대는 ${attractP.clash}`,
  ]

  const part03Body = attractSameAsMatch
    ? [
        `처음 마음이 가는 사람과 사귄 뒤에도 편한 사람은 같은 방향입니다. 유형이 갈리지는 않아도 소개팅에서 눈에 들어오는 행동과 세 번째 만남에서 마음이 놓이는 행동은 다릅니다.`,
        `처음에는 ${firstHook}이 먼저 보입니다. 만남이 반복되면 ${laterHook}을 보게 됩니다.`,
        `사귀기로 한 뒤에는 대화가 잘 통해서 고른 그 사람이 답장을 지키는지 약속을 바꾸는지가 갈립니다. 유형이 같아도 반응이 끊기면 오래 가기 어렵습니다.`,
        `일상이 된 뒤에는 ${laterHook}과 있을 때 덜 흔들립니다. ${matchP.clash}`,
        `첫 대화에서 편했던 이유만 사귄 뒤의 기준으로 가져가면 상대를 잘못 읽습니다. 만남이 반복될 때의 태도를 보면 됩니다.`,
      ]
    : [
        `이 사주에서는 처음 끌리는 사람과 오래 가는 사람이 다릅니다. 잘못된 것이 아니라 첫 호감과 사귄 뒤에 필요한 태도가 다르기 때문입니다.`,
        `처음에는 ${firstHook}에게 마음이 갑니다. ${monthBond ? monthBond.firstMeet : attractP.trueScene}`,
        `사귄 뒤에는 그 첫인상만 있는 사람으로는 부족합니다. ${laterHook}과 있을 때 마음이 놓입니다. 톡에 답 하나 오는 정도가 아니라 다음 만남을 같이 잡고 당신이 먼저만 손을 내밀지 않는 관계입니다.`,
        `당신은 ${love.express} 상대도 호감을 숨기지 않아야 오래 갑니다. 처음부터 끝까지 말수가 적고 약속만 미루면 처음의 편함이 거리로 바뀝니다.`,
        `만남이 반복되면 ${matchP.dating} 답이 늦고 약속이 자주 바뀌면 ${matchP.clash}`,
        `처음 호감의 기준으로만 고르지 말고 사귄 뒤에 필요한 태도가 보이는지를 같이 보면 됩니다.`,
      ]

  const legacyPart01: ThemeDeepPage = {
    page: 1,
    title: 'PART 01. 나는 사랑할 때 어떤 사람인가',
    summary: sentences(`사랑할 때의 당신은 ${love.image}입니다`, love.start),
    visual: {
      kind: 'facts',
      items: [
        { label: '썸을 탈 때', value: love.start },
        { label: '사귀고 깊어질 때', value: love.express },
        { label: '서운하거나 멀어질 때', value: love.hurt },
      ],
    },
    body: part01Body,
  }
  const legacyPart02: ThemeDeepPage = {
    page: 2,
    title: 'PART 02. 나는 어떤 사람에게 처음 끌리는가',
    summary: monthBond
      ? `첫 만남에서는 ${monthBond.type}에게 마음이 먼저 갑니다.`
      : `첫 만남에서는 ${attractP.personality}인 ${partner}에게 눈이 가기 쉽습니다.`,
    visual: {
      kind: 'facts',
      items: [
        { label: '소개팅에서 눈에 들어오는 사람', value: firstType },
        { label: '편한 대화', value: monthBond?.firstMeet ?? attractP.talk },
        { label: '옷차림과 인상', value: attractP.look },
        { label: '호감이 붙는 때', value: attractP.trueScene },
      ],
    },
    body: part02Body,
  }
  const legacyPart03: ThemeDeepPage = {
    page: 3,
    title: 'PART 03. 처음 끌리는 사람과 오래 가는 사람은 같은가',
    summary: typeAnswer,
    visual: {
      kind: 'facts',
      items: [
        {
          label: '처음 마음이 가는 사람',
          value: sentences(firstType, firstHook),
        },
        {
          label: '사귄 뒤에도 편한 사람',
          value: sentences(matchP.personality, laterHook),
        },
        {
          label: '결론',
          value: attractSameAsMatch
            ? '유형은 같습니다. 보는 행동이 단계마다 바뀝니다.'
            : '처음 마음이 가는 사람과 사귄 뒤에도 편한 사람은 다릅니다.',
        },
      ],
    },
    body: part03Body,
  }
  const counselParts = buildLoveCounselParts1to3(result, callerName, gender, marriageScan, hourUnknown)

  return [
    counselParts?.[0] ?? legacyPart01,
    counselParts?.[1] ?? legacyPart02,
    counselParts?.[2] ?? legacyPart03,
    {
      page: 4,
      title: 'PART 04. 미래 배우자는 어떤 사람인가',
      summary: sentences(
        `가까이 올 사람은 ${portraitP.personality}으로 읽힙니다`,
        spouseMatchesFit
          ? '사귄 뒤에도 편한 방향과 같은 쪽입니다'
          : '사귄 뒤에도 편한 방향과 배우자자리에서 읽히는 태도가 조금 다를 수 있습니다',
      ),
      visual: {
        kind: 'facts',
        items: [
          { label: '관계에서 하는 행동', value: portraitP.dating },
          { label: '감정 표현', value: portraitP.emotion },
          { label: '연락과 약속', value: portraitP.duty },
          { label: '일과 쉬는 날', value: sentences(portraitP.workWay, portraitP.living) },
          { label: '당신과', value: sentences(love.express, portraitP.emotion) },
        ],
      },
      body: [
        `가까이 올 사람은 ${portraitP.personality}입니다. ${portraitP.emotion} 얼굴을 맞힌다는 뜻이 아니라 관계에서 보이는 태도입니다.`,
        `${portraitP.talk} ${portraitP.dating}`,
        `${portraitP.jobs}처럼 사람이나 구조를 다루는 일과 인연이 있을 수 있습니다. 반드시 그 직업이라는 뜻은 아닙니다. 쉬는 날의 리듬은 ${portraitP.living}`,
        spouseMatchesFit
          ? `사귄 뒤 만남이 반복될 때 편한 방향도 ${matchP.personality}입니다. ${ageTone}입니다.`
          : `사귄 뒤 만남이 반복될 때 편한 방향은 ${matchP.personality}입니다. 배우자자리에서는 ${spouseP.personality}이 더 또렷할 수 있습니다. 썸에서 편했던 사람과 결혼을 이야기하는 자리에서 마주치는 사람이 조금 다를 수 있습니다. ${ageTone}입니다.`,
        `당신은 ${love.express} 그 사람은 ${portraitP.emotion} 당신이 지쳐서 말이 줄어들면 그 사람은 ${portraitP.clash}`,
        `당신과 맞물리는 지점은 ${portraitP.fit} ${love.expect} 부딪히기 쉬운 지점은 ${portraitP.clash} 저녁 이야기와 주말 하루를 같이 정하면 그 차이가 싸움이 되지 않고 맞춰 가기 쉽습니다.`,
      ],
    },
    {
      page: 5,
      title: 'PART 05. 미래 배우자의 외적인 분위기',
      summary: sentences(
        `이미지는 ${portraitP.personality}인 태도를 한국과 동아시아권의 실사 인상으로 옮긴 참고 자료입니다`,
        ageTone,
      ),
      visual: {
        kind: 'portrait',
        src: portraitSrc,
        alt: '사주에서 읽히는 배우자 분위기의 실사 표현',
        caption:
          '사주에서 읽히는 분위기와 스타일을 참고 이미지로 그린 것입니다. 실제 만남에서 이런 인상을 떠올려 보시면 됩니다.',
      },
      body: [
        `이미지를 고른 기준은 ${portraitP.personality}입니다. 실제 미래 배우자의 얼굴을 맞힌 사진이 아닙니다.`,
        `얼굴 인상은 ${portraitP.look} 헤어스타일은 ${portraitP.hairStyle}입니다. 옷차림은 ${portraitP.clothing}입니다.`,
        `표정과 전체 분위기는 ${portraitP.photoMood}`,
        `연령대의 분위기는 ${ageTone}입니다. 몇 살로 보인다는 예측이 아니라 관계에서 느껴지는 성숙도의 인상입니다.`,
        travelMeet
          ? '이동이 있는 만남이 열릴 수는 있습니다. 그 경우에도 국적이 외국인으로 정해진다는 뜻은 아니며 이미지는 한국과 동아시아권 인상으로 맞춰 두었습니다.'
          : '해외 생활이나 다른 문화권 인연이 이 사주에서 먼저 읽히지는 않습니다. 이미지도 한국과 동아시아권 인상으로 맞춰 두었습니다.',
      ],
    },
    {
      page: 6,
      title: 'PART 06. 연상·동갑·연하 중 어떤 관계가 맞는가',
      summary: age.close
        ? '연상, 동갑, 연하 가운데 하나를 나이만으로 고르지는 않습니다. 자기 생활을 스스로 책임지고 관계에서도 자기 몫을 하는 상대가 먼저입니다.'
        : age.key === 'older'
          ? '연상, 동갑, 연하 가운데서는 연상 쪽이 가장 안정적으로 맞는 편입니다. 나이가 많아서가 아니라 상대의 책임감과 안정감을 중요하게 보는 성향이 이 사주에서 더 뚜렷하기 때문입니다.'
          : age.key === 'younger'
            ? '연하는 표현이 분명하면 초반 만남이 수월할 수 있습니다. 다만 상대가 자기 생활을 스스로 책임지는지를 함께 봐야 합니다.'
            : '동갑은 위아래를 크게 두지 않아 편하게 가까워질 수 있습니다. 다만 상대도 호감을 말과 행동으로 보이지 않으면 만남이 쉽게 멈춥니다.',
      visual: {
        kind: 'facts',
        items: [
          {
            label: `연상 ${partner}`,
            value: [
              `${olderFitWhy} 나이가 많아서 맞는 것이 아니라 자기 생활을 스스로 책임지는 상대가 필요할 때 연상 쪽이 더 안정적으로 읽힙니다.`,
              '나이를 믿고 맡겼는데 약속을 자주 바꾸면 당신이 일정과 결정을 대신 맡게 됩니다.',
            ].join(' | '),
          },
          {
            label: `동갑 ${partner}`,
            value: [
              `${sameFitWhy} 비슷한 세대의 경험을 나누고 위아래를 크게 두지 않아 친구처럼 시작될 수 있습니다. 모든 동갑이 그런 것은 아닙니다.`,
              '편하게 가까워질 수 있어도 둘 다 마음을 잘 보이지 않으면 만남이 쉽게 멈춥니다. 당신이 연락하고 약속을 잡는 일만 계속하면 어느 순간 혼자 관계를 끌고 가는 느낌이 됩니다. 동갑을 볼 때는 상대도 만나고 싶다는 마음을 말하고 다음을 같이 이어가려는 행동이 나오는지가 중요합니다.',
            ].join(' | '),
          },
          {
            label: `연하 ${partner}`,
            value: [
              `${youngerFitWhy} 표현이 분명하면 당신이 마음을 여는 데 도움이 될 수 있습니다.`,
              '다만 상대의 일정까지 당신이 맞추고 생활의 불편을 대신 해결하면 금방 지칩니다. 연하를 볼 때는 상대가 자기 일정과 생활을 스스로 관리하고 관계에서도 자기 몫을 하는지가 중요합니다.',
            ].join(' | '),
          },
        ],
      },
      body: [
        `${love.start} 마음을 연 뒤에는 ${love.express}`,
        `${love.deepen} ${love.household}`,
        age.close
          ? '상대를 좋아하면 당신이 먼저 움직이기 쉬우니 상대도 자기 생활을 스스로 책임져야 합니다. 이 사주에서는 연상, 동갑, 연하 가운데 한 나이가 압도적으로 맞다고 단정하지는 않습니다.'
          : age.key === 'older'
            ? `${olderFitWhy} 상대를 좋아하면 당신이 먼저 움직이기 쉬우니 상대도 자기 생활을 스스로 책임져야 합니다.`
            : age.key === 'younger'
              ? '상대를 좋아하면 당신이 먼저 움직이기 쉬우니 상대도 자기 생활을 스스로 책임져야 합니다. 표현이 분명한 연하는 초반 만남이 수월할 수 있습니다. 그때도 상대가 자기 일정과 생활을 스스로 관리하고 관계에서도 자기 몫을 하는지가 중요합니다.'
              : '상대를 좋아하면 당신이 먼저 움직이기 쉬우니 상대도 자기 생활을 스스로 책임져야 합니다. 동갑은 위아래를 크게 두지 않아 편하게 가까워질 수 있지만 상대도 만나고 싶다는 마음을 말하고 다음을 같이 이어가야 만남이 계속됩니다.',
        '볼 것은 몇 살이 아닙니다. 연상은 자기 생활을 스스로 책임질 때 편하고 동갑은 상대도 호감을 말과 행동으로 보여 줘야 만남이 이어지며 연하는 표현이 분명해도 상대가 자기 일정과 생활을 스스로 관리해야 당신이 그 일까지 맡지 않습니다.',
        '몇 살 위인지 아래인지보다 자기 생활을 스스로 책임지고 관계에서도 자기 몫을 하는지가 중요합니다. 말한 시간을 지키고 다음 만남을 같이 이어가는 상대여야 당신이 연 마음이 오래 갑니다.',
      ],
    },
    {
      page: 7,
      title: 'PART 07. 어떤 상황에서 인연을 만날 가능성이 있는가',
      summary: meetEl === 'earth'
          ? '몇 번 얼굴을 본 뒤에야 마음이 가는 편입니다. 한 번의 강한 인상보다 다시 마주치며 대화를 나눌 수 있는 연결에서 인연이 시작되기 쉽습니다. 관계가 움직이는 때는 상대도 약속을 행동으로 지킬 때입니다.'
          : meetEl === 'metal'
            ? '태도와 말이 분명한 상대에게 마음이 가기 쉽습니다. 일이나 배움을 나누다 사람이 보이는 연결에서 인연이 시작되기 쉽습니다. 관계가 움직이는 때는 말한 것과 행동이 같을 때입니다.'
            : meetEl === 'wood'
              ? '같은 관심을 나누며 다음을 같이 정하는 상대에게 마음이 가기 쉽습니다. 한 번 보고 끝나지 않고 다음 만남이 자연스럽게 잡히는 연결에서 인연이 시작되기 쉽습니다.'
              : meetEl === 'fire'
                ? '같이 있는 자리에서 대화가 이어지는 상대에게 마음이 가기 쉽습니다. 다만 분위기만 보고 고르지 말고 만남을 한 번으로 끝내지 않는지를 봐야 합니다.'
                : '처음 본 자리에서 속을 다 열기보다 다시 이야기가 이어질 때 마음이 가기 쉽습니다. 한 번에 끝나는 만남보다 다시 연락하고 다시 보게 되는 연결이 가깝습니다.',
      visual: {
        kind: 'facts',
        items: [
              {
                label: '눈에 들어오는 사람',
                value:
                  meetEl === 'earth'
                    ? '몇 번 만나도 말을 쉽게 바꾸지 않고 약속을 행동으로 보여주는 사람입니다. 큰 선언보다 시간을 맞추는 태도가 눈에 들어옵니다.'
                    : meetEl === 'metal'
                      ? '할 말과 못 할 말을 분명히 하고 시간을 지키는 사람입니다. 태도가 흐리지 않은 상대가 눈에 들어옵니다.'
                      : meetEl === 'wood'
                        ? '같은 관심을 나누고 다음 만남을 같이 정하려는 사람입니다. 혼자가 아니라 당신과 다음을 맞추는 태도가 눈에 들어옵니다.'
                        : meetEl === 'fire'
                          ? '기분을 숨기지 않고 대화를 이어가는 사람입니다. 자리를 피하지 않고 당신과 이야기를 같이 만드는 태도가 눈에 들어옵니다.'
                          : '처음부터 속을 다 보이지는 않아도 대화를 끊지 않고 이어가는 사람입니다. 침묵을 거리 두기로 키우지 않는 태도가 눈에 들어옵니다.',
              },
              {
                label: '대화가 시작되는 계기',
                value:
                  meetEl === 'earth'
                    ? '한 번 보고 끝나지 않고 같은 생활에서 다시 마주치거나 지인을 통해 알게 될 때 대화가 시작되기 쉽습니다.'
                    : meetEl === 'metal'
                      ? '일이나 배움을 나누다 태도가 보일 때 사적인 대화로 이어지기 쉽습니다. 처음 보는 자리에서 바로 마음을 정하기보다 함께한 일이 쌓인 뒤에 이야기가 붙습니다.'
                      : meetEl === 'wood'
                        ? '같은 관심사를 나누다 다음을 같이 정하게 될 때 대화가 시작되기 쉽습니다. 한 번의 소개보다 함께 준비하는 연결이 가깝습니다.'
                        : meetEl === 'fire'
                          ? '같이 있는 자리에서 이야기가 오갈 때 대화가 시작되기 쉽습니다. 다만 그 자리의 분위기만으로 호감을 단정하지는 않습니다.'
                          : '한 번 스쳐 간 뒤 다시 연락하거나 다시 보게 될 때 대화가 시작되기 쉽습니다. 처음 본 자리에서 바로 속을 열기보다 이야기가 한 번 더 이어질 때 가까워집니다.',
              },
              {
                label: '관계가 깊어지는 순간',
                value:
                  meetEl === 'earth'
                    ? '상대도 말한 시간을 지키고 다음 만남을 같이 이어가려는 행동이 보일 때입니다. 한 번의 만남으로 끝내지 않고 약속을 반복해서 지킬 때 관계가 움직입니다.'
                    : meetEl === 'metal'
                      ? '상대도 말한 것과 행동이 같고 다음을 분명히 정할 때입니다. 성의 없는 즉흥보다 시간을 지키는 태도가 호감을 가릅니다.'
                      : meetEl === 'wood'
                        ? '상대도 다음 만남을 같이 정하고 준비한 말을 지킬 때입니다. 혼자 계획을 밀지 않고 당신과 다음을 맞출 때 관계가 움직입니다.'
                        : meetEl === 'fire'
                          ? '상대도 먼저 연락하고 이전 대화를 기억해 다시 물으며 만남을 한 번으로 끝내지 않을 때입니다. 분위기만 좋을 때가 아니라 관심이 행동으로 남을 때 관계가 움직입니다.'
                          : '상대도 대화를 이어가고 다시 만나려는 행동이 보일 때입니다. 침묵이 길어져도 관심을 거두지 않고 다음을 같이 정할 때 관계가 움직입니다.',
              },
            ],
      },
      body: [
        `${love.start} 마음을 연 뒤에는 ${love.express}`,
        attractP.meetStory,
        meetEl === 'earth'
          ? '눈에 들어오는 상대는 말을 쉽게 바꾸지 않고 시간을 맞추는 사람입니다. 큰 고백보다 약속을 지키는 행동이 호감으로 읽힙니다.'
          : meetEl === 'metal'
            ? '눈에 들어오는 상대는 할 말을 분명히 하고 시간을 지키는 사람입니다. 태도가 흐린 상대는 호감이 붙기 전에 거리가 생깁니다.'
            : meetEl === 'wood'
              ? '눈에 들어오는 상대는 같은 관심을 나누고 다음을 당신과 같이 정하려는 사람입니다. 혼자 계획을 밀지 않는 태도가 호감으로 읽힙니다.'
              : meetEl === 'fire'
                ? '눈에 들어오는 상대는 기분을 숨기지 않고 대화를 같이 만드는 사람입니다. 자리를 자주 피하면 관심이 없다고 읽기 쉽습니다.'
                : '눈에 들어오는 상대는 대화를 끊지 않고 이어가는 사람입니다. 침묵을 거절로 키우지 않는 태도가 호감으로 읽힙니다.',
        '관계가 실제로 움직이려면 당신만 호감을 키워서는 부족합니다. 상대도 연락을 이어가고 다음 만남을 같이 정하며 이전 대화를 기억해 다시 묻는 행동이 있어야 합니다. 호감을 말뿐 아니라 약속을 지키는 일로 보여 줄 때 연애로 이어지기 쉽습니다.',
        '찾을 것은 특별한 장소가 아닙니다. 자연스럽게 대화를 시작하고 한 번 더 만날 기회가 있는 관계입니다. 그 안에서 상대도 자기 몫으로 만남을 이어가는지가 인연을 가릅니다.',
      ],
    },
    {
      page: 8,
      title: 'PART 08. 결혼운이 강해지는 시기는 언제인가',
      summary: part08Summary,
      visual: daYun
        ? {
            kind: 'facts',
            items: [
              { label: '지금 십 년', value: daYunName },
              { label: '해당 나이', value: `${daYun.startAge}세부터 ${daYun.endAge}세` },
              {
                label: '이번 구간의 역할',
                value: nowPhase.line,
              },
              { label: '결혼 이야기를 구체적으로 꺼내기 좋은 시기', value: marryCard },
            ],
          }
        : undefined,
      highlights: monthNotes,
      body: part08Body,
    },
    {
      page: 9,
      title: 'PART 09. 실제로 그 사람을 만났을 때 무엇을 보면 되는가',
      summary:
        '배우자가 될 수 있는 사람은 첫인상의 자극보다 만남이 이어질 때 보이는 행동에서 드러납니다. 대화가 이어지는지 약속을 지키는지 서운함을 말했을 때 태도가 바뀌는지를 보면 됩니다.',
      visual: {
        kind: 'facts',
        items: [
          { label: '첫 만남', value: love.checkTune },
          { label: '두세 번째 만남', value: love.checkPromise },
          { label: '연락', value: '바쁜 날을 기억해 먼저 묻고 다음 만남을 이어가는지' },
          { label: '약속', value: '만날 날짜를 제안하고 정한 시간을 지키는지' },
          { label: '갈등', value: love.checkConflict },
        ],
      },
      body: [
        '첫 만남에서는 외모나 강한 첫인상보다 대화가 편하게 이어지는지를 보면 됩니다. 상대가 자기 이야기만 하지 않고 당신의 말도 듣는지 당신이 한 말을 기억해 이어서 묻는지가 분명합니다.',
        `두세 번째 만남에서는 ${love.checkPromise} 관심이 한 번으로 끝나지 않는지를 보면 됩니다.`,
        '연락은 얼마나 자주 오느냐보다 당신과의 관계를 상대의 일상 안에서 이어가는지가 분명합니다. 다음 만남을 자연스럽게 제안하는지 전에 한 이야기를 나중에 다시 이어가는지를 보면 됩니다.',
        `약속에서는 상대가 먼저 만날 날짜를 제안하는지 정한 시간을 지키는지 ${love.checkTune}`,
        `갈등에서는 ${love.checkConflict} 당신이 서운했던 이유를 말했을 때 듣고 다음 행동을 바꾸는 사람을 보면 됩니다.`,
      ],
    },
    {
      page: 10,
      title: 'PART 10. 내가 놓치기 쉬운 사람은 누구인가',
      summary: attractSameAsMatch
        ? `첫 만남에서는 ${firstType}에게 마음이 갑니다. 오래 함께할 때는 ${love.miss}이 눈에 잘 안 들어올 수 있습니다.`
        : `첫 만남에서는 ${firstType}에게 마음이 갑니다. 오래 함께할 배우자에게서는 ${matchP.personality}이 더 크게 읽힙니다. 두 기준이 달라서 첫인상만으로 고르면 배우자 쪽 태도를 놓치기 쉽습니다.`,
      body: attractSameAsMatch
        ? [
            `첫 자리에서는 ${firstType}에게 마음이 갑니다. ${love.miss}은 ${love.missWhy}`,
            `오래 함께할 때는 ${love.missReveal}`,
            `당신은 ${love.express} 상대도 호감을 숨기지 않아야 오래 갑니다.`,
            `처음 호감이 크지 않더라도 ${love.miss}의 태도가 분명하다면 첫인상만으로 판단하지 말고 그 사람의 실제 모습을 더 살펴보면 됩니다.`,
          ]
        : [
            `첫 자리에서는 ${firstHook}에게 마음이 갑니다. ${matchP.personality}인 태도는 첫날의 인상과 달라 눈에 잘 안 들어올 수 있습니다.`,
            spouseMatchesFit
              ? `사귄 뒤에도 편한 방향과 배우자 쪽에서 읽히는 태도가 같은 쪽입니다. ${laterHook}과 있을 때 마음이 놓입니다.`
              : `사귄 뒤 편한 방향은 ${matchP.personality}이고 배우자 자리에서는 ${spouseP.personality}이 더 또렷합니다. 썸에서 편했던 사람과 오래 함께할 사람에게서 보는 점이 다를 수 있습니다.`,
            `당신은 ${love.express} 처음부터 끝까지 첫인상만 보고 고르면 당신이 혼자 관계를 움직이는 사이가 되기 쉽습니다.`,
            '처음 호감이 크지 않더라도 오래 함께할 때 읽히는 태도가 분명한 사람이라면 첫인상만으로 판단하지 말고 그 사람의 실제 모습을 더 살펴보면 됩니다.',
          ],
    },
    {
      page: 11,
      title: 'PART 11. 연애에서 내가 반복하기 쉬운 실수',
      summary: `잘하는 태도가 지나치면 ${love.pattern}`,
      highlights: [
        love.pattern,
        ...(chong.length ? ['약속이 어긋날 때 마음이 크게 흔들릴 수 있습니다.'] : []),
        ...(guimen.length
          ? ['상대의 짧은 답을 거절로 읽기 쉽습니다.']
          : ['상대의 온도가 떨어졌다고 느끼면 마음이 먼저 접히기 쉽습니다.']),
      ],
      body: [
        `사랑할 때의 장점은 ${love.skill} 그 태도가 지나치면 ${love.excess}`,
        love.mistakeScene,
        `그때 당신은 ${love.hurt} 상대는 당신이 괜찮은 줄 알고 같은 행동을 반복하기 쉽습니다. 당신 입장에서는 상대가 달라진 온도를 알아주기를 바라지만 상대는 무엇이 서운한지 모를 수 있습니다.`,
        guimen.length
          ? '그때 상대의 답이 짧아지거나 약속이 조금 달라지면 나를 원하지 않는다고 읽기 쉽습니다. 실제로는 피곤함이나 업무 때문일 수도 있습니다. 혼자 거절로 해석하면 연락이 더 줄고 상대는 왜 멀어졌는지 더 모르게 됩니다.'
          : '그때 상대의 답이 짧아지거나 약속이 조금 달라지면 온도가 식었다고 느끼기 쉽습니다. 실제로는 피곤함이나 일정 때문일 수도 있습니다. 혼자 마음이 접히면 거리가 더 벌어집니다.',
        '거리를 두기 전에 사실과 마음을 한 문장으로 말하면 됩니다. 상대를 탓하지 않고 상태를 먼저 말하면 상대가 알아챌 자리를 만들 수 있습니다. 답이 짧을 때는 한 번만 확인해 보면 됩니다.',
      ],
    },
    {
      page: 12,
      title: 'PART 12. 결혼 후 실제 관계는 어떤 모습인가',
      summary:
        '결혼 후에는 호감보다 하루를 같이 운영하는 방식이 더 중요해집니다. 한 사람이 생활 전체를 관리하는 관계보다 두 사람이 각자의 몫을 알고 필요한 부분을 함께 조정하는 관계가 편합니다.',
      visual: {
        kind: 'facts',
        items: [
          { label: '하루의 모습', value: portraitP.living },
          { label: '역할', value: '한 사람이 전부를 맡기보다 필요한 일을 함께 조정하는 편' },
          { label: '마음이 놓일 때', value: love.stable },
        ],
      },
      body: [
        `같이 살면 만남의 호감보다 ${portraitP.living}이 하루를 좌우합니다. 같은 집에 있어도 하루 종일 붙어 있지 않아도 됩니다. 각자 자기 시간을 보내다가 저녁에 오늘 일을 나누면 관계가 비지 않습니다.`,
        hourBond && !hourUnknown
          ? `같이 있는 시간과 각자 있는 시간은 ${hourBond.private}이 편합니다. ${love.household} 한 사람이 생활 전체를 관리하기보다 필요한 일을 함께 조정하는 관계가 편합니다.`
          : `${love.household} 한 사람이 생활 전체를 관리하기보다 필요한 일을 함께 조정하는 관계가 편합니다. 밥과 일정처럼 둘이 맞춰야 하는 일은 같이 정하면 됩니다.`,
        `생활비와 큰 지출은 한 사람이 전부 정하기보다 이번 달에 어디에 쓸지를 같이 맞추는 쪽이 편합니다. ${love.married}`,
        `${love.familyWay} 애정은 생활을 같이 조정하고 서로의 시간을 존중하며 필요한 일을 함께 해결하는 태도에서 확인됩니다. 결혼생활에서 볼 기준은 한 사람이 전부를 떠안는 관계가 아니라 각자의 몫을 가지고 함께 운영하는 태도입니다.`,
      ],
    },
    {
      page: 13,
      title: 'PART 13. 전체 핵심 정리',
      summary: '지금까지의 연애와 결혼을 한 줄기로 정리합니다. 사랑하는 방식부터 함께 사는 방식과 시기까지 실제 관계에서 쓰는 기준으로 남기면 됩니다.',
      highlights: [
        `사랑할 때의 나는 ${love.image}입니다.`,
        `처음 마음이 가는 사람은 ${firstType}입니다.`,
        attractSameAsMatch
          ? `사귄 뒤에도 편한 사람은 같은 방향이되 관계가 깊어지면 ${laterHook}을 봅니다.`
          : `관계가 깊어지면 ${laterHook}이 더 편합니다. 처음 마음이 가는 사람과는 다를 수 있습니다.`,
        `가까이 올 배우자는 ${portraitP.personality}으로 읽힙니다.`,
        '첫인상의 세기보다 만남이 이어질 때 관계에 자기 몫으로 참여하는지를 보면 됩니다.',
        '서운함을 혼자 정리하며 거리부터 두기보다 한 문장으로 먼저 말하고 짧은 반응을 바로 거절로 읽기 전에 한 번 확인하면 됩니다.',
        '결혼 후에는 한 사람이 생활 전체를 관리하기보다 두 사람이 각자의 몫을 가지고 하루를 같이 조정하는 관계가 편합니다.',
        peak
          ? `${fromYear}년 ${clockMonth}월 이후 관계가 움직일 수 있고 ${peak.startYear}년부터 ${peak.endYear}년은 결정을 실행하기 좋은 조건이 가장 강합니다. 좋은 관계가 먼저 안정되면 더 이른 결혼으로 이어질 수도 있습니다.`
          : `${fromYear}년 ${clockMonth}월 이후 관계가 움직일 수 있습니다. 좋은 관계가 먼저 안정되면 결혼으로 이어질 수도 있습니다.`,
      ],
      body: [
        `당신은 ${love.image}로 사랑을 엽니다. 첫 자리에서는 ${firstType}에게 마음이 가기 쉽고 관계가 깊어지면 ${laterHook}이 더 편합니다.`,
        '처음 호감의 기준과 오래 함께할 사람에게서 보는 점은 다를 수 있습니다. 만남이 이어질 때 관계에 자기 몫으로 참여하는 사람이라면 첫인상만으로 지나치지 말고 실제 모습을 더 살펴보면 됩니다.',
        `연애에서는 ${love.pattern} 한 문장으로 사실과 마음을 먼저 말하고 짧은 반응을 바로 거절로 읽기 전에 한 번 확인하면 관계가 덜 꼬입니다.`,
        '결혼 후에는 감정만으로 하루가 유지되지 않습니다. 한 사람이 생활 전체를 떠안는 관계보다 두 사람이 각자의 몫을 가지고 밥과 일정과 큰 지출을 같이 조정하는 관계가 편합니다.',
        peak
          ? `${fromYear}년 ${clockMonth}월 이후 관계가 움직일 수 있고 ${peak.startYear}년부터 ${peak.endYear}년은 결혼을 결정하고 실행하기 좋은 조건이 가장 강하게 겹칩니다. 좋은 관계가 먼저 안정되면 더 이른 시기에 이어질 수도 있습니다.`
          : `${fromYear}년 ${clockMonth}월 이후 관계가 움직일 수 있습니다. 좋은 관계가 먼저 안정되면 결혼으로 이어질 수도 있습니다. 시기가 뒤에 읽혀도 인연이 없는 것이 아니라 생활을 맞춰 볼 시간이 더 생긴다는 뜻에 가깝습니다.`,
        '필요한 것은 결혼 날짜를 서둘러 맞추는 일이 아닙니다. 좋은 관계가 생겼을 때 그 사람이 실제 생활까지 함께할 수 있는지 알아보는 일입니다. 먼저 시작된 관계가 충분히 발전하고 안정되면 더 이른 결혼으로 이어질 수도 있습니다.',
      ],
      actions: [
        '첫 호감의 세기만으로 상대를 고르지 않고 만남이 이어질 때의 태도를 본다',
        '상대가 자기 일과 관계에서 자기 몫을 하는지를 본다',
        '서운한 일이 생기면 혼자 결론 내기 전에 한 문장으로 먼저 말한다',
        '관계가 깊어지면 감정뿐 아니라 생활 방식과 결혼에 대한 생각도 자연스럽게 확인한다',
      ],
    },
  ]
}
