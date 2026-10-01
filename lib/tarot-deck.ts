export type TarotArcana = 'major' | 'minor'

export type TarotCardData = {
  id: string
  name: string
  nameEn: string
  image: string
  arcana: TarotArcana
}

export type DrawnTarotCard = TarotCardData & {
  reversed: boolean
}

const MAJOR_ARCANA: Array<[string, string, string]> = [
  ['ar00', '0. 바보', 'The Fool'],
  ['ar01', 'I. 마법사', 'The Magician'],
  ['ar02', 'II. 여사제', 'The High Priestess'],
  ['ar03', 'III. 여황제', 'The Empress'],
  ['ar04', 'IV. 황제', 'The Emperor'],
  ['ar05', 'V. 교황', 'The Hierophant'],
  ['ar06', 'VI. 연인', 'The Lovers'],
  ['ar07', 'VII. 전차', 'The Chariot'],
  ['ar08', 'VIII. 힘', 'Strength'],
  ['ar09', 'IX. 은둔자', 'The Hermit'],
  ['ar10', 'X. 운명의 수레바퀴', 'Wheel of Fortune'],
  ['ar11', 'XI. 정의', 'Justice'],
  ['ar12', 'XII. 매달린 사람', 'The Hanged Man'],
  ['ar13', 'XIII. 죽음', 'Death'],
  ['ar14', 'XIV. 절제', 'Temperance'],
  ['ar15', 'XV. 악마', 'The Devil'],
  ['ar16', 'XVI. 탑', 'The Tower'],
  ['ar17', 'XVII. 별', 'The Star'],
  ['ar18', 'XVIII. 달', 'The Moon'],
  ['ar19', 'XIX. 태양', 'The Sun'],
  ['ar20', 'XX. 심판', 'Judgement'],
  ['ar21', 'XXI. 세계', 'The World'],
]

const MINOR_RANKS: Array<[string, string, string]> = [
  ['01', '에이스', 'Ace'],
  ['02', '2', 'Two'],
  ['03', '3', 'Three'],
  ['04', '4', 'Four'],
  ['05', '5', 'Five'],
  ['06', '6', 'Six'],
  ['07', '7', 'Seven'],
  ['08', '8', 'Eight'],
  ['09', '9', 'Nine'],
  ['10', '10', 'Ten'],
  ['11', '시종', 'Page'],
  ['12', '기사', 'Knight'],
  ['13', '여왕', 'Queen'],
  ['14', '왕', 'King'],
]

const MINOR_SUITS: Array<[string, string, string]> = [
  ['wa', '완드', 'Wands'],
  ['cu', '컵', 'Cups'],
  ['sw', '소드', 'Swords'],
  ['pe', '펜타클', 'Pentacles'],
]

function cardImage(id: string) {
  return `/tarot/${id}.png`
}

export const TAROT_DECK: TarotCardData[] = [
  ...MAJOR_ARCANA.map(([id, name, nameEn]) => ({
    id,
    name,
    nameEn,
    image: cardImage(id),
    arcana: 'major' as const,
  })),
  ...MINOR_SUITS.flatMap(([prefix, suitKr, suitEn]) =>
    MINOR_RANKS.map(([num, rankKr, rankEn]) => {
      const id = `${prefix}${num}`
      return {
        id,
        name: `${suitKr} ${rankKr}`,
        nameEn: `${rankEn} of ${suitEn}`,
        image: cardImage(id),
        arcana: 'minor' as const,
      }
    }),
  ),
]

if (TAROT_DECK.length !== 78) {
  throw new Error(`Expected 78 tarot cards, got ${TAROT_DECK.length}`)
}

export const FACE_DOWN_COUNT = 12

export function shuffleDeck<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function dealUniqueSpread(count = FACE_DOWN_COUNT): DrawnTarotCard[] {
  return shuffleDeck(TAROT_DECK)
    .slice(0, count)
    .map((card) => ({
      ...card,
      reversed: Math.random() < 0.5,
    }))
}
