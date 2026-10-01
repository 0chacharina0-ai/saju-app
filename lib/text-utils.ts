// UNCIEL 본문: 한국어 쉼표는 명사 나열과 숫자만 남긴다.

const LIST_CONJ = /^(그리고|또는|혹은|및)(?:\s|$)/

/** 절을 잇는 말. 이 뒤에서 쉼표가 오면 삭제한다. */
const CLAUSE_END =
  /(?:고|며|면|거나|지만|요|다|죠|까|채|뿐|대신|위해|때문|이자|이며|하고|이고|라고|다고|든지|아도|어도|여도|해도|보여도|있어도|없어도|않아도|아니라|아닌|으니|니까|므로|면서|도록|려고|보다|는데|아서|어서|하되|말되|으며|처럼|듯이|으로|와|과|전에|뒤에|후에|때|수록|커녕|통해)$/

function lastWord(chunk: string) {
  const match = chunk.match(/[가-힣0-9A-Za-z]+$/)
  return match ? match[0] : ''
}

function firstWord(chunk: string) {
  const match = chunk.trim().match(/^[가-힣0-9A-Za-z]+/)
  return match ? match[0] : ''
}

function isNounListItem(word: string) {
  if (!word || word.length < 1 || word.length > 12) return false
  if (LIST_CONJ.test(`${word} `) || LIST_CONJ.test(word)) return false
  if (/^(하지만|따라서|그러나|그런데|그래서|더해|대해)$/.test(word)) return false
  if (/(?:한|된|할|는|은|을|를)$/.test(word)) return false
  if (CLAUSE_END.test(word)) return false
  return /^[가-힣0-9A-Za-z]+$/.test(word)
}

/** 명사 나열·숫자 외의 쉼표를 제거한다. 그리고/또는/혹은/및 앞 쉼표도 제거한다. */
export function softenConnectiveCommas(text: string): string {
  if (!text) return text
  return text.replace(/,(?=\s)/g, (_, offset: number, full: string) => {
    const before = full.slice(0, offset)
    const after = full.slice(offset + 1)
    if (/\d$/.test(before) && /^\s*\d/.test(after)) return ','

    const right = after.trim()
    if (LIST_CONJ.test(right)) return ''

    const leftWord = lastWord(before)
    const rightWord = firstWord(after)
    if (CLAUSE_END.test(leftWord)) return ''
    if (isNounListItem(leftWord) && isNounListItem(rightWord)) return ','
    return ''
  })
}

export function cleanText(text: string): string {
  if (!text) return text
  return softenConnectiveCommas(text)
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ +\n/g, '\n')
    .replace(/\n +/g, '\n')
    .trim()
}

/** 의미 단위로 문단을 나눈다. 한 문장씩 강제 줄바꿈하지 않는다. */
export function toMeaningParagraphs(text: string): string[] {
  const cleaned = cleanText(text)
  if (!cleaned) return []

  if (cleaned.includes('\n\n')) {
    return cleaned
      .split(/\n{2,}/)
      .map((part) => part.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
  }

  const sentences = cleaned
    .split(/(?<=(?:요|다|죠|예요|이에요|까)\.|[!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean)

  if (sentences.length <= 2) {
    return [sentences.join(' ')]
  }

  return [sentences.slice(0, 2).join(' '), sentences.slice(2).join(' ')].filter(Boolean)
}

function particleBase(text: string): string {
  const trimmed = text.replace(/[\s'"“”‘’]+/g, ' ').trim()
  const beforeParen = trimmed.split(/[（(]/)[0]?.trim() ?? trimmed
  return beforeParen || trimmed
}

function lastHangulSyllable(text: string): string {
  const chars = particleBase(text).match(/[가-힣]/g)
  return chars?.[chars.length - 1] ?? ''
}

function jongseongIndex(text: string): number {
  const syllable = lastHangulSyllable(text)
  if (!syllable) return 0
  return (syllable.charCodeAt(0) - 0xac00) % 28
}

/** 마지막 한글 음절에 받침이 있으면 true. 따옴표와 공백은 무시한다. */
export function hasBatchim(text: string): boolean {
  return jongseongIndex(text) !== 0
}

export function eunNeun(text: string): string {
  return hasBatchim(text) ? '은' : '는'
}

export function iGa(text: string): string {
  return hasBatchim(text) ? '이' : '가'
}

export function eulReul(text: string): string {
  return hasBatchim(text) ? '을' : '를'
}

export function gwaWa(text: string): string {
  return hasBatchim(text) ? '과' : '와'
}

/** 받침 없음 또는 ㄹ 받침이면 로, 그 외는 으로. */
export function euroRo(text: string): string {
  const jong = jongseongIndex(text)
  if (jong === 0 || jong === 8) return '로'
  return '으로'
}

export function iMeoro(text: string): string {
  return hasBatchim(text) ? '이므로' : '므로'
}

export function withEunNeun(text: string): string {
  return `${text}${eunNeun(text)}`
}

export function withIGa(text: string): string {
  return `${text}${iGa(text)}`
}

export function withEulReul(text: string): string {
  return `${text}${eulReul(text)}`
}

export function withGwaWa(text: string): string {
  return `${text}${gwaWa(text)}`
}

export function withEuroRo(text: string): string {
  return `${text}${euroRo(text)}`
}

export function withIMeoro(text: string): string {
  return `${text}${iMeoro(text)}`
}

/** 받침 있으면 이라, 없으면 라. 예: 신강이라 / 중화라 */
export function iRa(text: string): string {
  return hasBatchim(text) ? '이라' : '라'
}

export function withIRa(text: string): string {
  return `${text}${iRa(text)}`
}

export function quotedWith(text: string, particle: (word: string) => string): string {
  return `'${text}'${particle(text)}`
}

/** 금과 화가, 수와 토가 */
export function gwaWaIGa(left: string, right: string): string {
  return `${left}${gwaWa(left)} ${right}${iGa(right)}`
}

const SHISHEN_DISPLAY: Record<string, string> = {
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

const DISHI_DISPLAY: Record<string, string> = {
  長生: '장생',
  长生: '장생',
  沐浴: '목욕',
  冠帶: '관대',
  冠带: '관대',
  臨官: '임관',
  临官: '임관',
  建祿: '건록',
  建禄: '건록',
  帝旺: '제왕',
  衰: '쇠',
  病: '병',
  死: '사',
  墓: '묘',
  絕: '절',
  絶: '절',
  胎: '태',
  養: '양',
  养: '양',
}

/** 십신·운성 한자를 화면용 한국어 명칭으로 바꾼다. 계산 원본은 바꾸지 않는다. */
export function displayShiShen(raw: string): string {
  if (!raw) return ''
  const trimmed = raw.trim()
  return SHISHEN_DISPLAY[trimmed] ?? trimmed
}

export function displayDiShi(raw: string): string {
  if (!raw) return ''
  const trimmed = raw.trim()
  return DISHI_DISPLAY[trimmed] ?? trimmed
}

export function displayShiShenList(labels: string[]): string {
  return labels.map(displayShiShen).filter(Boolean).join(' · ')
}

const STEM_LETTER: Record<string, string> = {
  甲: '갑', 乙: '을', 丙: '병', 丁: '정', 戊: '무',
  己: '기', 庚: '경', 辛: '신', 壬: '임', 癸: '계',
}

const BRANCH_LETTER: Record<string, string> = {
  子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사',
  午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해',
}

const NAYIN_DISPLAY: Record<string, string> = {
  海中金: '해중금', 爐中火: '노중화', 炉中火: '노중화', 大林木: '대림목',
  路旁土: '노방토', 劍鋒金: '검봉금', 剑锋金: '검봉금', 山頭火: '산두화', 山头火: '산두화',
  澗下水: '간하수', 涧下水: '간하수', 城頭土: '성두토', 城头土: '성두토',
  白蠟金: '백랍금', 白蜡金: '백랍금', 楊柳木: '양류목', 杨柳木: '양류목',
  泉中水: '천중수', 屋上土: '옥상토', 霹靂火: '벽력화', 霹雳火: '벽력화',
  松柏木: '송백목', 長流水: '장류수', 长流水: '장류수', 砂中金: '사중금', 沙中金: '사중금',
  山下火: '산하화', 平地木: '평지목', 壁上土: '벽상토', 金箔金: '금박금',
  覆燈火: '복등화', 覆灯火: '복등화', 天河水: '천하수', 大驛土: '대역토', 大驿土: '대역토',
  釵釧金: '채천금', 钗钏金: '채천금', 桑柘木: '상자목', 大溪水: '대계수',
  沙中土: '사중토', 天上火: '천상화', 石榴木: '석류목', 大海水: '대해수',
}

function mapStemBranchChars(raw: string): string {
  return [...raw].map((ch) => STEM_LETTER[ch] ?? BRANCH_LETTER[ch] ?? ch).join('')
}

/** 간지 한자 쌍을 화면용 한글 음으로 바꾼다. 계산 원본은 바꾸지 않는다. */
export function displayGanZhi(gz: string): string {
  if (!gz) return ''
  const trimmed = gz.trim()
  if (/없음|미상|—|-/.test(trimmed) && !/[甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥]/.test(trimmed)) {
    return trimmed
  }
  return mapStemBranchChars(trimmed)
}

/** 설명 문장 안의 천간·지지만 한글로 바꾸고 괄호 뒤 조사를 맞춘다. */
export function displaySajuProse(text: string): string {
  if (!text) return text
  const mapped = mapStemBranchChars(text)
  return mapped.replace(/\(([^)]+)\)([와과이가을를은는])/g, (_, inner: string, p: string) => {
    let particle = p
    if (p === '와' || p === '과') particle = gwaWa(inner)
    else if (p === '이' || p === '가') particle = iGa(inner)
    else if (p === '을' || p === '를') particle = eulReul(inner)
    else if (p === '은' || p === '는') particle = eunNeun(inner)
    return `(${inner})${particle}`
  })
}

export function displayStemLetter(hanja: string): string {
  if (!hanja || hanja === ' ') return ''
  return STEM_LETTER[hanja] ?? hanja
}

export function displayHideGan(stems: string[]): string {
  const named = stems.map((g) => displayStemLetter(g?.trim() ?? '')).filter(Boolean)
  return named.length ? named.join(' · ') : '—'
}

export function displayNaYin(raw: string): string {
  if (!raw) return '—'
  const key = raw.replace(/\s+/g, '')
  return NAYIN_DISPLAY[key] ?? NAYIN_DISPLAY[raw.trim()] ?? mapStemBranchChars(raw)
}

export function displayKongWang(raw: string): string {
  if (!raw) return '—'
  const trimmed = raw.trim()
  if (/^(无|無|없음|无空亡)$/.test(trimmed)) return '없음'
  return mapStemBranchChars(trimmed)
}
