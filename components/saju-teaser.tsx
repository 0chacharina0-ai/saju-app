'use client'

import { Lock, ArrowLeft, Sparkles, Heart, Briefcase, Wallet, HeartPulse, Compass, Calendar, BookOpen, Building2 } from 'lucide-react'
import { ELEMENTS, formatClockTime, shiChenLabel, type ElementKey, type SajuResult } from '@/lib/saju'
import type { SajuFormValues } from '@/components/saju-form'
import type { AdditionalAnswers } from '@/components/additional-questions'
import { SaveSajuHint } from '@/components/save-saju-hint'
import {
  displayShiShen,
  withEulReul,
  withEunNeun,
  withIGa,
} from '@/lib/text-utils'

const ELEMENT_STYLES: Record<ElementKey, { text: string; bg: string; border: string; bar: string }> = {
  wood: { text: 'text-wood', bg: 'bg-wood/10', border: 'border-wood/40', bar: 'bg-wood' },
  fire: { text: 'text-fire', bg: 'bg-fire/10', border: 'border-fire/40', bar: 'bg-fire' },
  earth: { text: 'text-earth', bg: 'bg-earth/10', border: 'border-earth/40', bar: 'bg-earth' },
  metal: { text: 'text-metal', bg: 'bg-metal/10', border: 'border-metal/40', bar: 'bg-metal' },
  water: { text: 'text-water', bg: 'bg-water/10', border: 'border-water/40', bar: 'bg-water' },
}

const ELEMENT_NATURE: Record<ElementKey, { nature: string; strength: string }> = {
  wood: {
    nature: '새로운 자리를 열고 앞으로 나아가려는 결이 잘 드러납니다',
    strength: '시작과 성장의 장면에서는 스스로 방향을 잡기 쉽습니다',
  },
  fire: {
    nature: '드러내고 전하며 분위기를 밝히는 결이 잘 드러납니다',
    strength: '표현과 연결의 장면에서는 존재감이 먼저 나가기 쉽습니다',
  },
  earth: {
    nature: '지키고 품으며 자리를 안정시키는 결이 잘 드러납니다',
    strength: '신뢰와 지속이 필요한 장면에서는 중심을 잡기 쉽습니다',
  },
  metal: {
    nature: '가르고 기준을 세우며 마무리를 챙기는 결이 잘 드러납니다',
    strength: '원칙과 완성도가 필요한 장면에서는 판단이 또렷해지기 쉽습니다',
  },
  water: {
    nature: '살피고 흐르며 깊이를 더하는 결이 잘 드러납니다',
    strength: '상황의 결을 읽는 장면에서는 유연하게 길을 바꾸기 쉽습니다',
  },
}

type GodKind = 'wealth' | 'officer' | 'output' | 'resource' | 'peer' | 'day' | 'other'

const FIELD_COPY: Record<Exclude<GodKind, 'day' | 'other'>, { title: string; meaning: string; next: string }> = {
  wealth: {
    title: '재물과 현실 과제',
    meaning: '돈을 다루고 현실의 과제를 붙잡는 결이 사주에서 비교적 또렷합니다. 벌어들이는 감각과 지키는 감각이 소비와 저축을 결정할 때 자주 올라올 수 있습니다',
    next: '들어오는 속도와 나가는 속도를 나누어 보면 선택의 흔들림이 줄어들 수 있습니다. 시기와 주의점은 정밀 리포트에서 이어서 확인할 수 있습니다',
  },
  officer: {
    title: '역할과 책임',
    meaning: '직장이나 사회적 역할처럼 책임의 결이 사주에서 비교적 또렷합니다. 맡긴 자리를 지키려는 마음은 마감과 보고가 있는 장면에서 자주 올라올 수 있습니다',
    next: '한 시기에 책임의 무게를 어디까지 쥘지 정해 두면 소모가 줄어들 수 있습니다. 직업 흐름의 세부는 정밀 리포트에서 이어서 확인할 수 있습니다',
  },
  output: {
    title: '표현과 재능',
    meaning: '밖으로 드러내는 재능과 말의 결이 사주에서 비교적 또렷합니다. 만들고 전하는 장면은 결과물을 보여 줘야 할 때 자주 올라올 수 있습니다',
    next: '표현의 통로를 한두 가지로 모아 두면 힘이 흩어지지 않을 수 있습니다. 커리어에서의 쓰임은 정밀 리포트에서 이어서 확인할 수 있습니다',
  },
  resource: {
    title: '배움과 지원',
    meaning: '배우고 기대며 문서나 도움의 결이 사주에서 비교적 또렷합니다. 채워지는 장면은 정보가 필요할 때 자주 올라올 수 있습니다',
    next: '도움을 받는 자리와 스스로 채우는 자리를 나누어 보면 중심이 흔들리지 않을 수 있습니다. 관계와 학습의 세부는 정밀 리포트에서 이어서 확인할 수 있습니다',
  },
  peer: {
    title: '협력과 경쟁',
    meaning: '나와 비슷한 결의 사람 그리고 경쟁과 협력의 결이 사주에서 비교적 또렷합니다. 함께하거나 맞서는 장면은 역할을 나눌 때 자주 올라올 수 있습니다',
    next: '함께할 일과 혼자 결정할 일을 구분해 두면 관계가 덜 소모될 수 있습니다. 인연과 일의 세부는 정밀 리포트에서 이어서 확인할 수 있습니다',
  },
}

const SAMPLE_REPORT_SECTIONS: {
  n: string
  title: string
  subtitle: string
  chips: string[]
  highlight: string
  paragraphs: string[]
  notes: { label: string; text: string }[]
}[] = [
  {
    n: '01',
    title: '나의 사주 전체 구조와 핵심 특징',
    subtitle: '내가 움직이기 쉬운 방식과 생활에서 나타나는 모습',
    chips: ['스스로 움직이는 힘', '겉과 속의 차이', '반복되는 삶의 패턴'],
    highlight: '스스로 납득한 방향을 먼저 살피려는 성향이 중심이 됩니다. 다른 사람의 기대보다 내가 이해한 이유가 있어야 속도가 붙습니다.',
    paragraphs: [
      '사주에서 태어난 날의 기준이 자기 자신으로 잡혀 있으면 바깥의 평가보다 내가 납득하는지가 먼저 옵니다. 회의에서 침묵이 길면 답답함이 커지고 일의 이유를 이해하지 못하면 능률이 떨어질 수 있습니다.',
      '이 성향은 방향을 스스로 정해야 하는 장면에서 강점이 됩니다. 반대로 상대가 나를 대신 정해 주면 답답함이 말투로 나가 오해가 생길 수 있습니다. 중요한 선택 앞에서는 상대의 의도도 한 번 확인하면 같은 힘이 설득으로 바뀝니다.',
      '겉으로 보이는 첫인상과 가까운 사람 앞의 얼굴이 다를 수 있습니다. 어느 쪽이 가짜라기보다 층이 다른 것입니다. 가까운 사람에게는 속 리듬을 조금씩 알려 주면 오해가 줄어들 수 있습니다.',
      '에너지가 모이는 쪽과 비는 쪽이 사람마다 다릅니다. 잘 쓰이는 리듬을 전면에 두고 부족한 리듬은 작은 습관으로 보충하면 기복이 완만해질 수 있습니다. 부족한 것을 실패로 단정하지 않습니다.',
      '혼자 있을 때는 편한 결이 살아나고 밖에서는 강점이 있는 사람으로 보이기 쉽습니다. 원하는 나와 기대받는 나가 다를 때 피로가 쌓입니다. 매주 한 번은 편한 쪽으로 하루를 쓰면 간격이 줄어들 수 있습니다.',
      '삶의 패턴은 사건이 아니라 속도의 반복입니다. 비슷한 유형의 사람과 비슷한 형태의 일과 비슷한 갈등이 몇 년에 한 번씩 돌아올 수 있습니다. 패턴을 보면 다음 선택이 달라지고 패턴을 운명으로 보면 오늘의 손이 멈춥니다.',
      '사고방식은 결론이 먼저 그려지는 속도와 정보를 모은 뒤에야 마음이 놓이는 속도 사이에서 갈립니다. 어느 쪽이든 큰 결정 앞에서는 기한을 정해 두면 유연함이 미루기로 바뀌지 않습니다.',
    ],
    notes: [
      { label: '생각하는 방식', text: '정보를 모은 뒤에야 마음이 놓이는 편과 결론이 먼저 그려지는 편이 사람마다 다릅니다. 어느 쪽이든 큰 결정 앞에서는 기한을 정해 두면 유연함이 미루기로 바뀌지 않습니다. 생각이 걱정이 되거나 고집이 되면 같은 강점이 오해가 됩니다.' },
      { label: '행동이 나가는 방식', text: '강점이 행동의 첫 장면이 됩니다. 새로운 일 앞에서 시작이 빠른 날과 미루는 날이 성격의 두 얼굴입니다. 이번 주 할 일에서 먼저 할 것과 미뤄도 되는 것을 나누면 행동이 소모가 되지 않습니다.' },
      { label: '사람들과 거리 두는 방식', text: '대등함을 중요하게 여기면 지나친 의존과 지나친 통제가 모두 불편할 수 있습니다. 함께할 일과 혼자 결정할 일을 미리 정해 두면 협력과 주체성이 같이 살아납니다. 상대의 속도를 한 번 확인하고 말하면 관계가 편해집니다.' },
      { label: '잘 살아나는 강점', text: '강점은 자랑이 아니라 잘 쓰는 장면이 있을 때 빛이 납니다. 직장에서는 성과로 이어지고 가까운 관계에서는 상대를 안심시키는 힘이 됩니다. 강점을 쓰는 날을 주 3회만 의도해도 삶의 리듬이 달라집니다.' },
      { label: '반복되면 지치는 약점', text: '약점은 고칠 결함이 아니라 과할 때 나타나는 같은 힘의 그림자입니다. 실제로는 같은 말로 다투거나 결정을 미루거나 혼자 짊어지는 장면으로 나타납니다. 모른 척하면 이직과 이별 뒤에도 따라옵니다.' },
    ],
  },
  {
    n: '02',
    title: '재물·자산 흐름',
    subtitle: '돈을 대하는 태도 · 들어오는 길 · 지키는 습관',
    chips: ['태도', '들어오는 방식', '새는 방식', '기회'],
    highlight: '돈은 한 번의 대박이 아니라 들어오는 리듬과 지키는 습관이 겹치는 결과로 읽습니다. 특정 투자 상품이 보장된다는 뜻은 아닙니다.',
    paragraphs: [
      '돈을 다루는 감각은 기회가 보일 때 판을 키우려는 마음과 숫자가 확인되어야 마음이 놓이는 마음 사이에서 갈립니다. 어느 쪽이든 큰 제안이 왔을 때 하루를 미루지 못하면 지분이 흐려질 수 있습니다.',
      '수입의 길은 내가 잘 쓰는 힘이 바깥에서 쓰임으로 바뀔 때 대가가 따라온다는 뜻입니다. 보이지 않는 일만 오래 하면 보상이 늦게 느껴질 수 있고 결과가 설명되는 일에서 강점이 돈이 되기 쉽습니다.',
      '새는 돈은 운명이 아니라 속도입니다. 결정이 빨라질 때 나가는 칸이 먼저 커집니다. 보증과 공동투자처럼 관계가 숫자로 바뀌는 장면에서는 거절이 관계를 지키는 방법이 될 수 있습니다.',
      '모임에서 계산을 먼저 맡으면 체면이 숫자가 됩니다. 불안할 때 작은 소비로 기분을 달래는 한 번이 패턴이 되면 들어오는 속도보다 나가는 속도가 빨라집니다. 월급날과 약속이 겹치는 날을 달력에 표시하는 것만으로도 낭비가 줄어듭니다.',
      '지키는 힘은 욕심을 줄이는 일이 아니라 리듬을 단순하게 만드는 일입니다. 생활에서는 고정 지출, 비상금, 실험금 세 칸만 있어도 충분합니다. 칸이 너무 많으면 관리가 숙제가 됩니다.',
      '기회는 소개, 제안, 이직, 부업처럼 사람이 숫자를 들고 오는 장면에서 결정이 빨라집니다. 모든 제안에 예스를 하면 시간이 먼저 바닥납니다. 생활이 무너지지 않는 크기인지 한 줄로 적어 보고 하루를 쉰 뒤 답하면 속도가 실수가 되지 않습니다.',
      '재물 리듬이 선명해지는 무대가 오면 수입과 투자와 이직의 조건이 숫자로 보이기 쉽습니다. 반드시 큰돈이 들어온다는 뜻이 아닙니다. 들어오는 길 하나와 지키는 칸 하나를 먼저 정하는 편이 여러 판을 동시에 여는 것보다 맞습니다.',
    ],
    notes: [
      { label: '소비와 저축이 갈리는 순간', text: '저축은 성격을 고치는 일이 아니라 나가는 날보다 남는 날을 하루 먼저 두는 습관입니다. 급여일 다음 날 일부를 먼저 옮기고 나머지는 생활비로 쓰면 성격과 싸우지 않고도 남는 칸이 생깁니다. 남을 의식한 소비와 나를 달래는 소비가 겹치면 숫자가 감정을 따라갑니다.' },
      { label: '기회를 잡는 방식', text: '사주에서 기회란 운명의 문이 열리는 마법이 아닙니다. 내가 준비한 쓰임과 바깥의 필요가 겹치는 순간입니다. 제안이 오면 생활이 무너지지 않는 크기인지 한 줄로 적어 보고 하루를 쉰 뒤 답하면 속도가 실수가 되지 않습니다.' },
      { label: '돈이 들어오기 쉬운 방식', text: '쓰임이 분명한 일에서 수입이 붙기 쉽습니다. 가르침, 기획, 관리, 기술처럼 결과가 설명되는 일이 그 예입니다. 유행만 보고 업종을 바꾸면 리듬이 끊길 수 있습니다.' },
      { label: '속도를 낮추면 좋은 때', text: '주의 시기란 재앙이 온다는 뜻이 아니라 결정의 속도가 감정 속도보다 빨라진다는 뜻입니다. 다툼 뒤의 위로 소비와 급한 계약이 같은 달에 겹칠 수 있습니다. 큰 결정은 두 번으로 나누고 첫 번째에는 조건만 적습니다.' },
      { label: '생활에서 바로 쓰는 활용', text: '사주가 알려 주는 것은 성향이지 수익률이 아닙니다. 수입일, 고정지출일, 실험일을 달력에 나누어 두는 것이 성격을 이기는 방법입니다. 이번 주에는 큰 그림을 한 줄로 줄이고 남는 칸과 움직일 칸을 숫자로 나누면 됩니다.' },
    ],
  },
  {
    n: '03',
    title: '연애·이성·인연',
    subtitle: '가까운 관계 · 반복되는 패턴 · 관계가 움직이기 쉬운 시기',
    chips: ['대하는 방식', '갈등 패턴', '잘 맞는 관계'],
    highlight: '가까운 사람에게는 사회에서 쓰는 얼굴보다 솔직한 리듬이 먼저 나갑니다. 특정 사람을 한 글자로 지목하지 않습니다.',
    paragraphs: [
      '호감이 생기면 방향을 정하고 싶어하는 편과 상대의 온도를 먼저 읽는 편이 갈립니다. 애매한 시간이 길면 답답함이 말로 나가거나 먼저 다가가는 말이 늦어 오해를 살 수 있습니다.',
      '기대는 잘못된 것이 아닙니다. 말하지 않은 기대가 실망이 됩니다. 실제로는 답장 속도, 약속 시간, 미래 이야기처럼 작은 장면에서 기대가 시험됩니다. 원하는 것을 한 가지씩 말로 전하면 간격이 줄어들 수 있습니다.',
      '가까워질수록 같은 주제가 반복 다툼이 되기 쉬운 리듬이 있으면 잘못이 아니라 속도 차이입니다. 화가 나면 한 문장만 보내고 나머지는 다음 날로 미루는 규칙이 패턴을 끊어 줍니다.',
      '잘 보이는 모습은 상대가 나를 믿을 수 있을 때 깊어집니다. 과하면 상대를 내 리듬에 맞추려 하고 맞추지 못하면 실망이 커집니다. 좋아하는 마음을 한 가지 행동으로만 표현하지 말고 상대가 편한 속도인지를 한 번 물으면 오해가 줄어듭니다.',
      '관계가 길어지면 정이 오래 가는 편과 거리 조절이 필요해지는 편이 갈립니다. 주 1회라도 관계에 대한 대화를 짧게 두면 깊어짐이 오해의 축적이 되지 않습니다. 급하게 깊어지면 아직 준비되지 않은 약속이 앞섭니다.',
      '읽씹과 비교와 과거 소환처럼 작은 습관이 큰 싸움의 입구입니다. 상대를 고치려 하면 내가 원하는 사람 대신 싸움을 키웁니다. 피할 패턴을 알면 같은 싸움의 시간이 짧아집니다.',
      '인연의 창이 열릴 때 만남과 대화의 속도가 빨라질 수 있습니다. 혼인이 확정된다는 뜻은 아닙니다. 창이 열릴 때 만남을 늘리되 결론은 한 박자 쉬고 냅니다.',
    ],
    notes: [
      { label: '관계가 깊어지는 방식', text: '깊어짐은 운명의 표시가 아니라 서로 리듬을 맞춘 결과입니다. 일상의 숙제와 돈 이야기와 가족 이야기를 같이 할 수 있을 때 관계가 한 단계 올라갑니다. 급하게 깊어지면 아직 준비되지 않은 약속이 앞섭니다.' },
      { label: '현실적으로 주의할 점', text: '연애 해석은 누구를 만날지를 지정하지 않습니다. 내가 어떤 속도로 만나는지를 보여 줍니다. 큰 약속 앞에서는 마음이 아니라 일정을 먼저 맞추는 것이 관계를 지키는 방법입니다.' },
      { label: '좋아하는 사람에게 보이는 모습', text: '가까운 사람에게는 사회에서 쓰는 얼굴보다 솔직한 리듬이 먼저 나갑니다. 호감이 생기면 방향을 정하고 싶어하거나 상대의 온도를 먼저 읽습니다. 속도가 맞아 떨어질 때 관계가 깊어집니다.' },
      { label: '상처가 열리기 쉬운 지점', text: '같은 약점이 관계에서 반복되면 대화가 막히거나 한쪽이 지칠 수 있습니다. 약점을 자각하는 것이 상대를 탓하는 것보다 먼저입니다. 원하는 것을 한 가지씩 말로 전하면 간격이 줄어들 수 있습니다.' },
      { label: '호흡이 맞기 쉬운 상대', text: '숨이 트이는 태도의 사람과 함께할 때 설명이 줄어듭니다. 비슷한 결이라고 해서 반드시 인연이라는 뜻은 아닙니다. 잘 맞는 결을 스스로 키우면 그 결을 가진 사람이 가까워지기 쉽습니다.' },
    ],
  },
  {
    n: '04',
    title: '커리어·직업·성공',
    subtitle: '일의 방식 · 맞는 환경 · 오래 가는 방향',
    chips: ['역할', '표현', '전환의 흐름'],
    highlight: '직업은 무엇을 하느냐보다 어떤 방식으로 하느냐가 중요합니다. 특정 회사나 직함을 운명으로 고정하지 않습니다.',
    paragraphs: [
      '만들어 내고 설명하는 힘이 있으면 결과가 보이는 일에서 숨이 트입니다. 반복만 남은 일보다 판단을 보태야 하는 일에서 능률이 오르고 의미를 못 찾으면 속도가 떨어집니다.',
      '사람과 역할을 나누는 환경에서 힘이 나는 사람과 몰입할 시간이 있는 환경에서 힘이 나는 사람이 다릅니다. 안 맞는 환경에서는 능력과 무관하게 자존감이 깎일 수 있습니다. 그 깎임을 내 재능이 없다고 오해하지 않는 것이 중요합니다.',
      '성공은 직함이 아닙니다. 내 힘이 쓰임이 되어 대가가 따라오는 반복입니다. 작은 결과물을 바깥에 보여주는 주기가 있는 사람이 평가를 받기 쉽습니다.',
      '업종 이름보다 일의 방식이 기준이 되어야 합니다. 제안서를 볼 때 연봉 한 줄과 하루 일과 한 줄을 같이 보면 선택이 흔들리지 않습니다. 연봉만으로 움직이면 다음 자리에서도 같은 피로가 기다릴 수 있습니다.',
      '오래 가는 일은 에너지가 들어오는 일입니다. 설명해도 납득이 안 되는 일은 에너지를 빼앗습니다. 이번 달 업무 중 숨이 트인 하루와 막힌 하루를 적어 보면 다음 선택의 지도가 됩니다.',
      '일의 판이 움직이기 쉬운 무대가 오면 제안이 늘거나 지금 범위가 좁게 느껴질 수 있습니다. 반드시 이직하라는 뜻이 아닙니다. 움직이기 전에 남길 일과 버릴 일을 적어 두면 전환이 선택이 됩니다.',
      '리드해 달라는 말을 들으면 속도가 먼저 나거나 부담이 크거나 자리를 읽고 움직입니다. 팀의 호흡을 한 박자 기다리거나 한 줄로 수락하는 연습이 경력을 만듭니다.',
    ],
    notes: [
      { label: '이직이나 전환의 흐름', text: '이동이 반드시 이직이라는 뜻은 아닙니다. 역할과 팀과 일의 범위가 바뀌는 것도 같은 리듬입니다. 도망치듯 옮기면 같은 패턴이 다음 자리로 따라갑니다. 움직이기 전에 남길 일과 버릴 일을 적어 두면 전환이 선택이 됩니다.' },
      { label: '잘하는 일의 특징', text: '강점이 일의 엔진이 됩니다. 이번 주 업무에서 내가 판단한 칸과 시킨 대로 한 칸을 나누어 보면 잘하는 일의 윤곽이 보입니다. 이유를 설명하지 않고 밀어붙이면 협력이 끊깁니다.' },
      { label: '능력이 잘 발휘되는 환경', text: '목표가 공유되는 팀과 정보와 지지가 있는 자리에서 실수가 줄어듭니다. 지금 자리의 자율과 규칙을 한 줄씩 적어 보면 옮길지 조율할지 판단이 쉬워집니다.' },
      { label: '직업을 고를 때 중요한 기준', text: '쓰임이 설명되는 일이 오래 갑니다. 한 직함을 운명으로 고정하지 않습니다. 책임 범위가 보이는 자리가 편한 사람과 자율이 있는 자리에서 숨이 트이는 사람이 다릅니다.' },
      { label: '혼자 일할 때와 함께 일할 때', text: '협업이 기회가 되는 리듬과 혼자 깊이를 파는 리듬이 갈립니다. 함께하는 일과 혼자 깊게 파는 일을 한 주에 나누어 두면 어느 한쪽만 정답이 아니게 됩니다.' },
    ],
  },
  {
    n: '05',
    title: '직장·사회생활',
    subtitle: '조직 안의 나 · 상사와 동료 · 갈등과 인정',
    chips: ['상사', '동료', '책임과 권한'],
    highlight: '커리어가 어떤 일을 하느냐라면 직장은 그 일을 누구와 어떤 규칙 안에서 하느냐입니다.',
    paragraphs: [
      '위아래가 분명한 관계에서 태도가 빨라지는 사람과 이유를 모르는 지시가 반복되면 답답함이 먼저 오는 사람이 있습니다. 보고할 때 내가 원하는 결정과 필요한 정보 한 줄을 같이 적으면 마찰이 줄어듭니다.',
      '동등한 자리에서 힘이 나는 사람은 위아래보다 역할을 나누는 팀이 편합니다. 비교와 지분 이야기가 나오면 감정이 숫자보다 먼저 움직일 수 있어 함께할 일과 혼자 끝낼 일을 주 초에 나누어 두는 편이 낫습니다.',
      '권한 없이 책임만 오는 자리는 성격의 문제가 아닙니다. 새 일을 받을 때 결정권과 마감을 같이 확인하면 책임이 원망이 되지 않습니다.',
      '눈에 보이는 결과물이 있을 때 인정이 따라오는 사람과 반복된 마감으로 신뢰를 쌓은 뒤에 인정이 따라오는 사람이 있습니다. 주간 보고에 결과 한 줄과 다음 한 줄을 남기면 인정은 부탁이 아니라 기록이 됩니다.',
      '약점이 조직의 규칙과 겹치면 같은 피드백이 돌아옵니다. 마감 직전 몰아서 하기와 설명 없이 일 진행하기와 거절을 늦게 하기가 반복될 수 있습니다. 최근 한 달의 불편한 피드백 하나를 골라 이번 주에만 반대로 해 보면 패턴이 흔들립니다.',
      '모든 불편이 이직 신호는 아닙니다. 이유 없는 지시가 일상이 되고 권한 없이 책임만 커지며 몸이 먼저 신호를 보내는 상태가 몇 달 이어질 때 환경을 점검합니다. 옮기기 전에 원하는 일의 방식 세 줄을 적어두면 도망이 아니라 선택이 됩니다.',
      '강점은 팀이 필요로 하는 쓰임으로 번역되어야 인정됩니다. 내가 빠른 일과 내가 꼼꼼한 일과 내가 사람 사이를 푸는 일을 나누어 맡기면 됩니다. 강점만 주장하고 팀의 규칙을 무시하면 재능이 위협으로 읽힙니다.',
    ],
    notes: [
      { label: '갈등이 생겼을 때의 패턴', text: '조직의 갈등은 성격 전쟁으로 키우지 않는 편이 나를 지킵니다. 공개 자리에서 이기려 하면 관계가 험해질 수 있습니다. 화가 난 날의 메시지는 다음 날 오전에 보내면 갈등이 사건으로 번지지 않습니다.' },
      { label: '상사와의 관계', text: '지시의 이유를 알고 나면 속도가 붙는 사람과 눈치를 살핀 뒤 보고하는 사람이 있습니다. 이유 질문은 도전이 아니라 일을 정확히 하기 위한 절차로 던지면 강점이 설득이 됩니다.' },
      { label: '동료와의 관계', text: '협업과 소개가 기회가 되기도 하고 사람 때문에 내 마감을 미루면 평가가 흐려지기도 합니다. 함께할 일과 혼자 끝낼 일을 주 초에 나누어 두면 동료 관계가 짐이 되지 않습니다.' },
      { label: '책임과 권한을 받아들이는 방식', text: '범위가 보이면 책임을 받아들이고 범위가 흐리면 불안이 일이 됩니다. 못 맡기면 야근이 늘어납니다. 혼자 다 짊어지면 몸이 먼저 신호를 보냅니다.' },
      { label: '조직에서 강점을 쓰는 방법', text: '강점을 회의와 업무의 한 칸에 의도적으로 넣으면 조직 안의 내가 살아납니다. 이번 주 업무 중 강점을 쓸 칸을 하나 정해 그 결과를 공유하면 조직 생활이 소모가 아니라 사용이 됩니다.' },
    ],
  },
  {
    n: '06',
    title: '건강·생활',
    subtitle: '지치기 쉬운 리듬 · 무리하기 쉬운 상황 · 쉬는 습관',
    chips: ['생활 리듬', '스트레스', '휴식'],
    highlight: '특정 질환이나 사고를 예고하지 않습니다. 지칠 때 생활의 신호가 먼저 온다는 뜻으로만 읽습니다.',
    paragraphs: [
      '책임과 속도가 겹치면 쉬는 신호를 뒤로 미루기 쉽습니다. 마감 전야와 경조사와 수면 부족이 겹칠 때 신호가 오기 쉽고 그 신호를 능력의 증명으로 오해하면 회복이 느려집니다.',
      '스트레스가 쌓이면 잠이 얕아지거나 식사가 불규칙해지거나 작은 일에 화가 길어질 수 있습니다. 패턴을 알면 감정만 탓하지 않게 됩니다. 신호가 온 날에는 할 일 목록에서 가장 덜 급한 하나를 지우는 것이 현실적인 대응입니다.',
      '휴식은 포상이 아니라 일의 일부입니다. 한 번에 모든 습관을 바꾸려 하면 사흘 만에 포기합니다. 이번 주에는 습관 하나만 고르면 됩니다.',
      '맞추느라 내 리듬을 미루면 피로가 한꺼번에 옵니다. 겹치는 약속이 보이면 하나를 줄이는 것이 건강 관리의 시작입니다. 특정 병이 생긴다는 뜻이 아니라 쉬고 물 마시고 잠을 지키는 생활이 더 도움이 될 수 있다는 뜻입니다.',
      '겉은 건강해 보여도 속이 버티기만 하면 에너지가 깎입니다. 매일 잠시 몸의 신호를 점검하고 버티는 중이면 일정에서 한 가지를 줄이세요. 불편함이 반복되면 전문가의 검진을 받는 것이 사주 문장보다 앞섭니다.',
      '자기 리듬이 과장되기 쉬운 시기에는 휴식을 더 두는 편이 맞습니다. 직장에서는 성과가 보여도 수면을 깎으면 다음 날이 무너질 수 있습니다. 수술이나 사고를 이 시기로 예고하지 않습니다.',
      '새벽까지 일하고 각성 음료로 아침을 열면 약한 리듬의 결에서 먼저 신호가 옵니다. 그 신호를 무시하지 않는 것이 흐름을 담는 그릇을 지키는 일입니다.',
    ],
    notes: [
      { label: '생활에서 바로 쓸 수 있는 습관', text: '밤 11시 이전 수면 하루 한 끼만이라도 같은 시간 식사 주 1회 걷는 시간이면 충분합니다. 사주 문장보다 잠이 먼저입니다. 한 번에 모든 습관을 바꾸려 하지 않습니다.' },
      { label: '무리하기 쉬운 상황', text: '마감 전야와 경조사와 연속 일정이 겹칠 때 신호가 옵니다. 무리를 알아차리면 다음 날을 지킬 수 있습니다. 신호를 능력의 증명으로 오해하면 회복이 느려집니다.' },
      { label: '스트레스가 쌓일 때', text: '잠이 얕아지거나 식사가 불규칙해지거나 작은 일에 화가 길어질 수 있습니다. 패턴을 무시하고 더 밀어붙이면 다음 주 능률이 통째로 내려갑니다. 신호가 온 날에는 할 일에서 가장 덜 급한 하나를 지웁니다.' },
      { label: '지금 시기의 휴식', text: '성과가 보여도 수면을 깎으면 다음 날이 무너질 수 있습니다. 잠은 가장 현실적인 도움입니다. 부족한 리듬을 생활에서 보충하는 시기로 볼 수 있습니다.' },
    ],
  },
  {
    n: '07',
    title: '대운·세운·시기별 흐름',
    subtitle: '10년의 무대 · 올해의 리듬 · 재물 연애 일과 잇는 시기',
    chips: ['지나온 무대', '지금 무대', '해마다의 리듬'],
    highlight: '10년 단위의 흐름은 성격이 바뀌는 사건이 아니라 잘 쓰는 장면이 바뀌는 무대입니다.',
    paragraphs: [
      '지금은 특정 나이 구간의 큰 무대를 지나고 있을 수 있습니다. 어린 시절의 무대는 학업과 정서가 중심이고 성인의 무대는 일 관계 돈이 더 선명해집니다. 미성년의 흐름에 혼인과 재물을 억지로 얹지 않습니다.',
      '한 해의 변화는 재물에서는 숫자와 약속으로 나타나고 연애에서는 대화의 속도로 나타나며 일에서는 역할의 범위로 나타날 수 있습니다. 한 해가 인생을 뒤집는다는 뜻은 아닙니다.',
      '재물만 따로 강조되는 창이 없어도 기록과 지키는 습관이 그 시기의 실체가 됩니다. 연애만 따로 강조되는 창이 없어도 내가 관계에서 쓰는 속도를 다듬는 시기로 볼 수 있습니다.',
      '지나온 10년의 무대는 미래의 약속으로 바꾸지 않습니다. 그 시기에 잘 통했던 방식과 지쳤던 방식을 기억하면 지금 선택이 선명해집니다. 힘들었던 장면을 성격의 실패로 단정하지 않습니다.',
      '커리어만 따로 흔들리는 창이 뚜렷하지 않아도 결과물을 밖으로 보여주는 시기로 볼 수 있습니다. 정체를 실패로 단정하지 않습니다. 분기마다 역할이 자랐는지 한 줄로 점검하면 됩니다.',
      '한 달의 짧은 리듬은 한 달의 사건으로 확대하지 않습니다. 이번 달의 속도와 쉬는 날만 조절하면 충분합니다. 큰 한 방보다 매일의 작은 선택이 흐름을 지킵니다.',
      '흐름은 읽히는데 결과는 늦게 오면 기다림이 힘듭니다. 10년을 1년 목표로 나누고 분기마다 점검하면 간격이 줄어듭니다. 관심사가 달라진 적이 있다면 성격이 무너진 것이 아니라 무대의 장면이 바뀐 것일 수 있습니다.',
    ],
    notes: [
      { label: '중요한 변화 시점', text: '속도가 바뀌는 해의 전후는 참고점입니다. 공동 투자나 이직 혼인을 이 한 줄로 확정하지 않습니다. 지금 무대에서 잘 쓰는 장면 하나와 쉬어야 하는 장면 하나를 적어 두면 지도가 됩니다.' },
      { label: '재물과 연결되는 시기', text: '돈의 주제가 선명해지기 쉬운 무대가 있으면 수입과 조건과 거래가 대화에 자주 오를 수 있습니다. 반드시 큰돈이 들어온다는 뜻이 아닙니다. 남는 칸을 먼저 만들고 움직이는 칸은 작게 둡니다.' },
      { label: '연애와 연결되는 시기', text: '사람 사이의 속도가 빨라지기 쉬운 무대가 있으면 만남과 대화와 약속의 주제가 자주 올라올 수 있습니다. 혼인이 확정된다는 뜻은 아닙니다. 원하는 것을 말로 전하되 결론은 한 박자 쉽니다.' },
      { label: '커리어와 연결되는 시기', text: '일의 판이 움직이기 쉬운 무대가 있으면 역할과 쓰임이 재정의되기 쉽습니다. 반드시 이직하라는 뜻이 아닙니다. 도망치듯 옮기면 같은 패턴이 따라갑니다.' },
      { label: '바로 쓸 수 있는 습관', text: '한 번에 다 하려 하지 말고 이번 주에 하나만 고르면 충분합니다. 잠을 지키고 잘 맞는 공간에서 시간을 조금 두고 잘 맞는 사람을 월 1회 만나는 일이 흐름을 엽니다.' },
    ],
  },
  {
    n: '08',
    title: '종합 해석',
    subtitle: '성향과 재물, 연애, 커리어, 건강, 시기를 한 흐름으로',
    chips: ['생활 방향', '가까운 사람', '작은 습관'],
    highlight: '사주는 이렇게 살라는 명령이 아니라 이런 방식으로 살면 길이 열리기 쉽다는 지도입니다.',
    paragraphs: [
      '앞에서 읽은 성향과 재물, 연애, 커리어, 건강, 대운을 한 흐름으로 잇습니다. 판단이 막힐 때는 잘 맞는 리듬 쪽으로 조금 움직이면 숨이 트이기 쉽습니다.',
      '가까이하면 힘이 되는 사람은 내가 부족한 리듬을 빌려 주기 쉬운 태도를 가진 사람입니다. 공간과 행동도 생각만 바꾸기보다 몸을 움직이는 쪽이 실제로 리듬을 엽니다.',
      '개운은 한 번의 큰 행동이 아니라 매일의 작은 선택입니다. 한 번에 다 하려 하지 말고 이번 주에 하나만 고르면 충분합니다.',
      '성향은 선고가 아닙니다. 잘 쓰는 장면과 조심할 장면을 알면 선택이 한결 쉬워집니다. 돈은 쓰임이 보이는 일을 하고 거친 해에는 지키는 것이 핵심입니다.',
      '연애는 누구를 만나느냐보다 내가 어떤 방식으로 만나느냐가 결과를 정합니다. 직업은 무엇을 하느냐보다 어떤 방식으로 하느냐가 중요합니다. 직장 생활은 내 속도와 팀의 속도를 번역하는 연습입니다.',
      '건강은 흐름을 담는 그릇입니다. 그릇이 얇아지면 좋은 시기도 버티기 어렵습니다. 부족한 리듬을 지키는 일이 곧 흐름을 지키는 일입니다.',
      '사주는 정해진 운명이 아니라 나만의 궤도를 이해하고 더 나은 방향을 선택하기 위한 지도입니다. 흐름은 아는 사람에게 읽히고 지키는 사람에게 남습니다.',
    ],
    notes: [
      { label: '바로 쓸 수 있는 방향', text: '잘 맞는 사람, 공간, 행동을 일상에 스며들게 하면 흐름이 자연히 열릴 수 있습니다. 흐름은 아는 사람에게 읽히고 지키는 사람에게 남습니다.' },
      { label: '지금 채우면 좋은 리듬', text: '판단과 생활이 막힐 때 잘 맞는 쪽으로 움직이면 숨이 트이기 쉽습니다. 부족한 리듬만 반복되면 쉽게 지칠 수 있습니다. 매일의 작은 선택이 개운입니다.' },
      { label: '가까이하면 힘이 되는 사람', text: '내가 부족한 리듬을 빌려 쓰기 쉬운 태도의 사람과 함께 있으면 혼자 버티는 날이 줄어듭니다. 도움을 받는 것은 약점이 아닙니다.' },
      { label: '공간과 행동', text: '생각만 바꾸기보다 몸을 움직이는 쪽이 리듬을 실제로 엽니다. 주 1회 숨이 트이는 공간에서 시간을 보내고 잠을 지키는 일이 가장 쉬운 시작입니다.' },
    ],
  },
]

function SampleReportDocument() {
  return (
    <div className="teaser-report-doc px-5 py-6 sm:px-8 sm:py-8">
      <p className="teaser-report-kicker text-center text-xs font-semibold tracking-[0.28em]">UNCIEL · COSMIC SAJU</p>
      <h4 className="mt-2 break-keep text-center font-serif text-lg font-bold text-[#1f1c18] sm:text-xl">1:1 맞춤 정밀 사주 리포트</h4>
      <p className="teaser-report-muted mt-2 text-center text-sm leading-relaxed">샘플 구성입니다. 개인 정보는 넣지 않았습니다.</p>
      {SAMPLE_REPORT_SECTIONS.map((section) => (
        <article key={section.n} className="teaser-report-rule mt-10 border-b pb-10 last:border-b-0 last:pb-0">
          <div className="mb-4 flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#0e7490]/35 bg-[#0e7490]/10 font-serif text-sm font-bold text-[#0e7490]">{section.n}</span>
            <div className="min-w-0 flex-1">
              <h5 className="break-keep font-serif text-base font-bold text-[#1f1c18] sm:text-lg">{section.title}</h5>
              <p className="teaser-report-muted mt-1 break-keep text-sm leading-relaxed">{section.subtitle}</p>
            </div>
          </div>
          <div className="mb-4 flex flex-wrap gap-2 blur-[6px] select-none">
            {section.chips.map((chip) => (
              <span key={chip} className="teaser-report-chip break-keep rounded-full px-2.5 py-1 text-xs font-semibold">{chip}</span>
            ))}
          </div>
          <div className="blur-[6px] select-none">
            <p className="teaser-report-callout mb-4 rounded-r-xl px-4 py-3 text-sm font-semibold leading-relaxed sm:text-base">{section.highlight}</p>
            <div className="space-y-3">
              {section.paragraphs.map((para) => (
                <p key={para.slice(0, 24)} className="break-keep text-sm leading-[1.85] text-[#2a261f] sm:text-[0.95rem]">{para}</p>
              ))}
            </div>
            <div className="mt-4 space-y-3">
              {section.notes.map((note) => (
                <div key={note.label} className="teaser-report-box rounded-xl p-4">
                  <p className="text-sm font-semibold text-[#0e7490]">{note.label}</p>
                  <p className="teaser-report-muted mt-2 break-keep text-sm leading-[1.85]">{note.text}</p>
                </div>
              ))}
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

function ReportLengthPreview() {
  return (
    <div className="teaser-report-frame mt-6 w-full pointer-events-none" aria-hidden="true">
      <div className="teaser-report-track">
        <SampleReportDocument />
        <SampleReportDocument />
      </div>
    </div>
  )
}

const LOCKED_CHAPTERS = [
  { icon: Wallet, title: '재물·자산', desc: '돈을 대하는 방식부터 들어오는 길과 새는 길 기회를 잡는 방식까지' },
  { icon: Heart, title: '연애·이성·인연', desc: '연애 성향부터 관계 패턴 인연의 흐름까지' },
  { icon: Briefcase, title: '커리어·직업·성공', desc: '나에게 맞는 일의 방식부터 커리어 방향과 변화의 흐름까지' },
  { icon: Building2, title: '직장·사회생활', desc: '조직 안에서의 모습과 상사·동료 관계 갈등 패턴까지' },
  { icon: HeartPulse, title: '건강·생활', desc: '생활 리듬과 무리하기 쉬운 패턴 관리 포인트까지' },
  { icon: Compass, title: '대운', desc: '인생의 큰 흐름과 지나온 무대 앞으로의 시기별 변화' },
  { icon: Calendar, title: '세운', desc: '현재와 앞으로의 연도별 흐름을 재물, 연애, 일과 이어서 읽기' },
  { icon: BookOpen, title: '종합 해석', desc: '여러 영역을 한 이야기로 이은 생활에서 쓰는 방향' },
]

function yangEumLabel(stemHanja: string, elementKr: string): string {
  const yang = '甲丙戊庚壬'
  return `${yang.includes(stemHanja) ? '양' : '음'}${elementKr}`
}

function shiShenKind(raw: string): GodKind {
  if (/日主|일간|일주/.test(raw)) return 'day'
  if (/재|财|財/.test(raw)) return 'wealth'
  if (/관|官|살|杀|殺/.test(raw)) return 'officer'
  if (/식|食|상|伤|傷/.test(raw)) return 'output'
  if (/인|印/.test(raw)) return 'resource'
  if (/비|比|겁|劫/.test(raw)) return 'peer'
  return 'other'
}

function strengthFromChart(result: SajuResult): { level: string; band: 'strong' | 'weak' | 'neutral'; ratioPct: number } {
  const dmCount = result.elementCounts[result.dayMaster.key]
  const total = Object.values(result.elementCounts).reduce((a, b) => a + b, 0)
  const ratio = total > 0 ? dmCount / total : 0.25
  const ratioPct = Math.round(ratio * 100)
  if (ratio >= 0.35) return { level: '극왕', band: 'strong', ratioPct }
  if (ratio >= 0.28) return { level: '신강', band: 'strong', ratioPct }
  if (ratio >= 0.20) return { level: '중화', band: 'neutral', ratioPct }
  if (ratio >= 0.14) return { level: '신약', band: 'weak', ratioPct }
  return { level: '극약', band: 'weak', ratioPct }
}

function strongestField(result: SajuResult): Exclude<GodKind, 'day' | 'other'> | null {
  const counts: Record<Exclude<GodKind, 'day' | 'other'>, number> = {
    wealth: 0,
    officer: 0,
    output: 0,
    resource: 0,
    peer: 0,
  }
  for (const p of result.pillars) {
    const labels = [p.shiShenGan, ...p.shiShenZhi]
    for (const label of labels) {
      const kind = shiShenKind(label ?? '')
      if (kind === 'wealth' || kind === 'officer' || kind === 'output' || kind === 'resource' || kind === 'peer') {
        counts[kind] += 1
      }
    }
  }
  const ranked = (Object.entries(counts) as [Exclude<GodKind, 'day' | 'other'>, number][])
    .sort((a, b) => b[1] - a[1])
  if (!ranked[0] || ranked[0][1] === 0) return null
  return ranked[0][0]
}

function PayCta({
  onPay,
  salePriceLabel,
  originalPriceLabel,
  discountBadge,
}: {
  onPay: () => void
  salePriceLabel: string
  originalPriceLabel: string
  discountBadge: string
}) {
  return (
    <div className="cosmic-paywall mt-0 w-full min-w-0 px-4 py-6 sm:px-8 sm:py-8">
      <p className="break-keep font-serif text-lg font-bold text-foreground sm:text-xl">나의 정밀 사주 리포트 확인하기</p>
      <p className="mx-auto mt-3 max-w-md text-center text-base leading-relaxed text-muted-foreground">
        <span className="block">재물, 연애, 커리어, 직장, 건강을 한 흐름으로 이어서 봅니다.</span>
        <span className="mt-1 block">대운과 세운의 시기까지 확인할 수 있습니다.</span>
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="text-base text-muted-foreground/60 line-through">{originalPriceLabel}</span>
        <span className="rounded-full border border-primary/35 bg-primary/10 px-2.5 py-0.5 text-sm font-bold text-primary">{discountBadge}</span>
      </div>
      <p className="mt-1 text-2xl font-bold text-gradient">{salePriceLabel}</p>
      <button type="button" onClick={onPay} className="cosmic-btn mt-5 w-full min-w-0 sm:w-auto sm:min-w-[18rem]">
        나의 정밀 사주 리포트 확인하기
      </button>
    </div>
  )
}

export function SajuTeaser({
  values,
  result,
  onPay,
  onBack,
  isFreePreview,
  salePriceLabel = '24,900원',
  originalPriceLabel = '49,800원',
  discountBadge = '50% 얼리버드 할인',
}: {
  values: SajuFormValues
  result: SajuResult
  additional: AdditionalAnswers
  onPay: () => void
  onBack: () => void
  isFreePreview?: boolean
  hideRepeatPayCta?: boolean
  salePriceLabel?: string
  originalPriceLabel?: string
  discountBadge?: string
}) {
  const strength = strengthFromChart(result)
  const nature = ELEMENT_NATURE[result.dayMaster.key]
  const yangEum = yangEumLabel(result.dayMasterStem, result.dayMaster.kr)
  const currentDaYun = result.daYun[result.currentDaYunIndex]
  const field = strongestField(result)
  const fieldCopy = field ? FIELD_COPY[field] : null
  const maxCount = Math.max(...Object.values(result.elementCounts))

  const traitMeaning =
    strength.band === 'strong'
      ? '스스로 방향을 정하는 장면이 익숙해지기 쉽다는 뜻입니다. 추진력이 크다는 것이지 매 순간 이기적이라는 뜻은 아닙니다.'
      : strength.band === 'weak'
        ? '바깥 흐름의 영향을 더 잘 받을 수 있다는 뜻입니다. 협력이 중요하다는 것이지 능력이 부족하다는 뜻은 아닙니다.'
        : '한쪽으로 치우치지 않아 상황에 맞춰 속도를 바꾸기 쉽다는 뜻입니다. 결단이 필요할 때는 기준을 따로 세우는 편이 좋습니다.'

  const traitNext =
    strength.band === 'strong'
      ? '따라서 혼자 모든 것을 밀어붙이기보다 중요한 선택에서는 주변 사람의 속도도 함께 검토하는 것이 도움이 될 수 있습니다. 재물과 일에서의 쓰임은 정밀 리포트에서 이어서 볼 수 있습니다.'
      : strength.band === 'weak'
        ? '따라서 혼자 감당하기보다 기준을 정한 뒤 협력의 자리를 열어 두는 것이 도움이 될 수 있습니다. 관계와 일의 세부는 정밀 리포트에서 이어서 볼 수 있습니다.'
        : '따라서 유연함을 강점으로 쓰되 큰 선택 앞에서는 기준을 한 줄로 적어 두는 것이 도움이 될 수 있습니다. 시기별 흐름은 정밀 리포트에서 이어서 볼 수 있습니다.'

  const luckEvidence = currentDaYun
    ? `지금 지나고 있는 10년 무대는 ${currentDaYun.startAge}세부터 ${currentDaYun.endAge}세까지이며 ${currentDaYun.startYear}년부터 ${currentDaYun.endYear}년입니다.`
    : '지금 시기의 10년 무대 데이터가 없어 사주의 오행 균형으로 지금의 결만 읽습니다.'

  const luckMeaning = currentDaYun
    ? `지금 지나고 있는 ${currentDaYun.startAge}세부터 ${currentDaYun.endAge}세까지의 10년 무대에서는 ${withEunNeun(currentDaYun.ganElement.kr)} 판단이 먼저 움직이고 ${withEunNeun(currentDaYun.zhiElement.kr)} 생활 리듬이 배경이 됩니다. 한 가지 사건이 아니라 10년 단위의 배경으로 읽는 것이 맞습니다.`
    : `${withIGa(result.dominant.label)} 두드러지고 ${withIGa(result.weakest.label)} 상대적으로 적습니다. 지금의 리듬은 이 균형에서 출발합니다.`

  const luckNext = '따라서 올해의 선택을 하루의 운으로만 재단하기보다 지금 지나고 있는 10년 무대의 속도에 맞춰 조절하는 편이 도움이 될 수 있습니다. 해마다의 흐름과 재물, 연애, 커리어에서의 세부는 정밀 리포트에서 확인할 수 있습니다.'

  const fieldEvidence = fieldCopy
    ? `태어난 연월일시에서 자주 나타나는 힘을 모으면 ${fieldCopy.title}의 결이 가장 또렷합니다.`
    : `오행 분포에서 ${withIGa(result.dominant.label)} 가장 두드러지고 ${withIGa(result.weakest.label)} 상대적으로 적습니다.`

  const fieldMeaning = fieldCopy
    ? fieldCopy.meaning
    : `${withIGa(result.dominant.label)} 삶의 전면에 잘 나오고 ${withIGa(result.weakest.label)} 보충이 필요할 수 있습니다. 부족한 것이 실패라는 뜻은 아닙니다.`

  const fieldNext = fieldCopy
    ? fieldCopy.next.replace('정밀 분석', '정밀 리포트')
    : `따라서 ${withEulReul(result.weakest.label)} 생활에서 조금씩 채우면 기복이 완만해질 수 있습니다. 재물, 연애, 커리어에서의 쓰임은 정밀 리포트에서 이어서 확인할 수 있습니다.`

  const discoveries = [
    {
      n: '①',
      title: '타고난 성향',
      evidence: `태어난 순간의 나는 ${result.dayMasterStemKr}이며 ${yangEum}의 리듬입니다. 전체에서 ${result.dayMasterStemKr}의 리듬이 차지하는 비중은 ${strength.ratioPct}%입니다.`,
      meaning: `${nature.nature}. ${traitMeaning} ${nature.strength}.`,
      next: traitNext,
    },
    {
      n: '②',
      title: '현재 가장 눈여겨볼 흐름',
      evidence: luckEvidence,
      meaning: luckMeaning,
      next: luckNext,
    },
    {
      n: '③',
      title: '가장 강하게 나타나는 분야',
      evidence: fieldEvidence,
      meaning: fieldMeaning,
      next: fieldNext,
    },
  ]

  return (
    <section id="saju-teaser" className="relative mx-auto w-full min-w-0 max-w-4xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8 w-full min-w-0 text-center">
        <p className="font-display text-xs font-semibold tracking-[0.35em] text-primary uppercase">
          Cosmic Saju
        </p>
        <h2 className="mt-2 break-keep text-2xl font-bold sm:text-3xl">{values.name}님의 핵심 사주 발견</h2>
        <p className="mx-auto mt-3 max-w-md text-center font-serif text-base leading-relaxed text-primary/90 sm:text-lg">
          <span className="block">어려운 사주를 쉽게.</span>
          <span className="block">단순한 운세보다 깊게.</span>
          <span className="block">당신의 삶에 맞게.</span>
        </p>
        <p className="mx-auto mt-3 w-full break-keep text-base leading-relaxed text-muted-foreground">
          출생일 {values.calendar === 'solar' ? '양력' : '음력'} {values.year}년 {values.month}월 {values.day}일
          {values.hour >= 0
            ? ` · 출생시간 ${formatClockTime(values.hour, values.minute ?? 0)} · 시간대 ${shiChenLabel(values.hour, values.minute ?? 0)}`
            : ' · 출생시간 모름'}
        </p>
        <p className="mx-auto mt-3 max-w-md text-center text-base leading-relaxed text-muted-foreground">
          <span className="block">아래는 운시엘이 {values.name}님의 사주를 읽는 방식입니다.</span>
          <span className="mt-1 block">용어를 나열하지 않고 삶에서 어떻게 나타나는지부터 풀어 드립니다.</span>
        </p>
      </div>

      {isFreePreview && <SaveSajuHint />}

      <div className="teaser-panel glass mb-8 w-full min-w-0 rounded-3xl p-4 sm:p-8">
        <h3 className="break-keep mb-4 font-serif text-lg font-semibold sm:text-xl">나의 사주에서 읽히는 특징</h3>
        <div className="grid w-full min-w-0 grid-cols-2 gap-3 lg:grid-cols-4">
          {result.pillars.map((p) => {
            const stemStyle = ELEMENT_STYLES[p.stemElement.key]
            const branchStyle = ELEMENT_STYLES[p.branchElement.key]
            return (
              <div key={p.key} className="teaser-inset min-w-0 overflow-hidden rounded-2xl">
                <div className="border-b border-border/30 py-2 text-center text-sm font-medium text-muted-foreground">{p.name}</div>
                <div className={`flex flex-col items-center gap-1 py-3 ${stemStyle.bg}`}>
                  <span className={`font-hanja text-3xl font-bold ${stemStyle.text}`}>{p.stemHanja}</span>
                  <span className="w-full px-1 text-center text-sm text-muted-foreground">{p.stemKr} · {p.stemElement.kr}</span>
                  <span className="rounded-full bg-background/60 px-2 py-0.5 text-sm font-medium">{displayShiShen(p.shiShenGan) || '—'}</span>
                </div>
                <div className={`flex flex-col items-center gap-1 py-3 ${branchStyle.bg}`}>
                  <span className={`font-hanja text-3xl font-bold ${branchStyle.text}`}>{p.branchHanja}</span>
                  <span className="w-full px-1 text-center text-sm text-muted-foreground">{p.branchKr} · {p.animal}띠</span>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-6 w-full min-w-0">
          <h4 className="mb-3 text-base font-semibold text-muted-foreground">오행 분포</h4>
          <div className="space-y-2">
            {(Object.keys(result.elementCounts) as ElementKey[]).map((key) => {
              const count = result.elementCounts[key]
              const style = ELEMENT_STYLES[key]
              const pct = maxCount > 0 ? (count / maxCount) * 100 : 0
              return (
                <div key={key} className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <span className={`w-8 shrink-0 text-sm font-medium ${style.text}`}>{ELEMENTS[key].kr}</span>
                  <div className="h-5 min-w-0 flex-1 overflow-hidden rounded-full bg-secondary/40">
                    <div className={`h-full rounded-full ${count > 0 ? style.bar : 'bg-transparent'}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 shrink-0 text-right text-sm font-semibold">{count}</span>
                </div>
              )
            })}
          </div>
          <p className="mt-3 w-full break-keep text-base leading-relaxed text-muted-foreground">
            {withIGa(result.dominant.label)} 가장 두드러지고 {withIGa(result.weakest.label)} 상대적으로 적습니다. 이 숫자는 {values.name}님 사주에서 실제로 집계된 오행 분포입니다.
          </p>
        </div>
        </div>

      <div className="mb-10 w-full min-w-0">
        <h3 className="break-keep mb-4 text-center font-serif text-xl font-bold sm:text-2xl">나의 사주에서 발견된 핵심</h3>
        <div className="space-y-5">
          {discoveries.map((item) => (
            <article key={item.title} className="teaser-panel glass w-full min-w-0 rounded-3xl p-4 sm:p-7">
              <p className="break-keep font-serif text-lg font-bold text-foreground">
                {item.n} {item.title}
              </p>
              <div className="mt-4 space-y-4">
                <div className="teaser-inset w-full min-w-0 rounded-2xl p-4">
                  <p className="text-sm font-semibold text-primary">사주에서 읽히는 특징</p>
                  <p className="mt-2 w-full break-keep text-base leading-relaxed text-foreground/90">{item.evidence}</p>
        </div>
                <div className="teaser-inset w-full min-w-0 rounded-2xl p-4">
                  <p className="text-sm font-semibold text-primary">실제 생활에서 나타날 수 있는 모습</p>
                  <p className="mt-2 w-full break-keep text-base leading-relaxed text-foreground/90">{item.meaning}</p>
          </div>
                <div className="teaser-inset w-full min-w-0 rounded-2xl p-4">
                  <p className="text-sm font-semibold text-primary">그래서 나는 무엇을 알아야 하는가</p>
                  <p className="mt-2 w-full break-keep text-base leading-relaxed text-foreground/90">{item.next}</p>
                  </div>
              </div>
            </article>
                ))}
              </div>
            </div>

      <div className="teaser-panel mb-10 w-full min-w-0 rounded-3xl p-4 sm:p-8">
        <h3 className="break-keep text-center font-serif text-xl font-bold sm:text-2xl">실제로 어떤 방식으로 분석하나요</h3>
        <p className="mx-auto mt-3 max-w-md text-center text-base leading-relaxed text-muted-foreground">
          <span className="block">운시엘은 사주 용어를 보여주는 서비스가 아닙니다.</span>
          <span className="mt-1 block">사주에서 읽힌 성향이 하루에 어떻게 나타나는지를 풀어 드립니다.</span>
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { title: '쉬운 언어', body: '처음 보는 사람도 읽을 수 있게 한자와 전문 용어를 생활의 말로 바꿉니다.' },
            { title: '이유에서 활용까지', body: '스스로 기준을 세우려는 성향이 왜 나타나는지부터 실제 삶에서 어떻게 보이는지 그리고 어떻게 쓰면 좋은지까지 이어서 설명합니다.' },
            { title: '여러 영역을 한 흐름으로', body: '재물, 연애, 커리어, 직장, 건강을 따로 떨어뜨리지 않고 시기의 흐름과 함께 읽습니다.' },
          ].map((item) => (
            <div key={item.title} className="teaser-inset rounded-2xl p-4">
              <p className="break-keep font-serif text-base font-semibold text-primary">{item.title}</p>
              <p className="mt-2 break-keep text-base leading-relaxed text-muted-foreground">{item.body}</p>
          </div>
          ))}
        </div>
      </div>

      <div className="teaser-panel mb-10 w-full min-w-0 rounded-3xl p-4 sm:p-8">
        <h3 className="break-keep text-center font-serif text-xl font-bold sm:text-2xl">운시엘이 다른 이유</h3>
        <p className="mx-auto mt-3 max-w-md text-center text-base leading-relaxed text-muted-foreground">
          <span className="block">좋고 나쁨으로 끝내지 않습니다.</span>
          <span className="mt-1 block">나를 이해하는 리포트를 지향합니다.</span>
        </p>
        <ul className="mt-6 space-y-3">
          {[
            '어려운 사주 용어를 일반인이 이해할 수 있는 언어로 풀어냅니다.',
            '한두 줄 운세가 아니라 성향과 삶의 패턴을 깊이 있게 분석합니다.',
            '재물, 연애, 커리어, 직장, 건강과 대운·세운을 하나의 리포트에서 연결합니다.',
            '성향이 실제 생활에서 어떻게 나타날 수 있는지 그리고 어떻게 활용하면 좋은지까지 설명합니다.',
          ].map((line) => (
            <li key={line} className="teaser-inset flex min-w-0 items-start gap-3 rounded-2xl p-4">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
              <p className="min-w-0 flex-1 break-keep text-base leading-relaxed text-foreground/90">{line}</p>
                </li>
              ))}
            </ul>
      </div>

      <div className="teaser-panel mb-10 w-full min-w-0 rounded-3xl p-4 sm:p-8">
        <h3 className="break-keep text-center font-serif text-xl font-bold sm:text-2xl">실제로 받게 되는 리포트</h3>
        <div className="teaser-metric mx-auto mt-6 max-w-xs rounded-3xl px-6 py-6 text-center">
          <p className="font-serif text-4xl font-bold tracking-tight text-primary sm:text-5xl">약 30장</p>
          <p className="mt-2 text-sm font-semibold tracking-[0.2em] text-muted-foreground">PAGE · 종합 사주 리포트</p>
        </div>
        <ReportLengthPreview />
        <p className="mx-auto mt-5 max-w-md text-center text-base leading-relaxed text-muted-foreground">
          <span className="block">정해진 미래를 선고하지 않습니다.</span>
          <span className="mt-1 block">사주에서 읽힌 성향을 생활에 연결하는 지도입니다.</span>
        </p>
      </div>

      <div className="teaser-panel mb-8 w-full min-w-0 rounded-3xl p-4 sm:p-8">
        <div className="mb-2 flex items-center gap-2">
          <Lock className="size-5 shrink-0 text-primary" />
          <h3 className="min-w-0 flex-1 break-keep font-serif text-lg font-bold sm:text-xl">이 리포트에서 다루는 깊이</h3>
        </div>
        <p className="mt-3 w-full break-keep text-base leading-relaxed text-muted-foreground">
          지금 확인한 핵심은 시작입니다. 리포트에서는 각 영역을 아래처럼 이어서 풀어 드립니다.
        </p>
        <div className="mt-5 space-y-3">
          {LOCKED_CHAPTERS.map((chapter) => {
            const Icon = chapter.icon
            return (
              <div key={chapter.title} className="teaser-inset flex min-w-0 items-start gap-3 rounded-2xl p-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
                  <Icon className="size-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="break-keep text-base font-semibold">{chapter.title}</p>
                  <p className="mt-1 w-full break-keep text-base leading-relaxed text-muted-foreground">{chapter.desc}</p>
                </div>
                <Lock className="mt-1 size-4 shrink-0 text-muted-foreground/50" />
              </div>
            )
          })}
        </div>
      </div>

      <PayCta
        onPay={onPay}
        salePriceLabel={salePriceLabel}
        originalPriceLabel={originalPriceLabel}
        discountBadge={discountBadge}
      />

      <button type="button" onClick={onBack} className="mt-8 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> 생년월일 다시 입력
      </button>
    </section>
  )
}
