import { REGION_GROUPS } from './saju'

export type RegionSearchHit = {
  provinceIdx: number
  cityIdx: number
  label: string
  offsetMin: number
}

export type NearbyOffsetRef = {
  name: string
  province: string
  offsetMin: number
}

export type OffsetReferenceGroup = {
  title: string
  cities: NearbyOffsetRef[]
}

export function formatOffsetMin(offsetMin: number) {
  return `${offsetMin > 0 ? '+' : ''}${offsetMin}분`
}

/** 출생시간을 입력한 경우에만 출생지역이 필수. 출생시간 모름이면 빈 지역도 허용. */
export function regionOffsetReady(
  regionSearch: string,
  selectedLabel: string,
  customOffset: number | null,
  hourUnknown = false,
) {
  const trimmed = regionSearch.trim()
  if (!trimmed) return hourUnknown
  if (trimmed === selectedLabel) return true
  return customOffset !== null
}

function findRegisteredCity(name: string): NearbyOffsetRef | null {
  for (const group of REGION_GROUPS) {
    const city = group.cities.find((item) => item.name === name)
    if (!city) continue
    return { name: city.name, province: group.province, offsetMin: city.offsetMin }
  }
  return null
}

/** 직접 입력 UI용. 권역 대표값이 아니라 등록된 도시별 실제 시차만 묶는다. */
const OFFSET_REFERENCE_NAMES: { title: string; names: string[] }[] = [
  { title: '수도권', names: ['서울', '인천', '수원'] },
  { title: '충청권', names: ['대전', '청주', '천안'] },
  { title: '전라권', names: ['광주', '목포', '전주', '보성'] },
  { title: '경상권', names: ['부산', '대구', '창원', '진해', '안동', '경주'] },
  { title: '강원권', names: ['춘천', '원주', '강릉', '속초'] },
  { title: '제주', names: ['제주'] },
  { title: '동쪽 지역', names: ['울릉'] },
]

export function offsetReferenceGroups(): OffsetReferenceGroup[] {
  return OFFSET_REFERENCE_NAMES.map((group) => ({
    title: group.title,
    cities: group.names
      .map((name) => findRegisteredCity(name))
      .filter((city): city is NearbyOffsetRef => city !== null),
  })).filter((group) => group.cities.length > 0)
}

const PROVINCE_ALIASES: Record<string, string> = {
  경기: '수도권',
  경기도: '수도권',
  강원: '강원도',
  강원도: '강원도',
  충남: '충청도',
  충북: '충청도',
  충청: '충청도',
  충청남도: '충청도',
  충청북도: '충청도',
  세종: '충청도',
  경남: '경상도',
  경북: '경상도',
  경상: '경상도',
  경상남도: '경상도',
  경상북도: '경상도',
  전남: '전라도',
  전북: '전라도',
  전라: '전라도',
  전라남도: '전라도',
  전라북도: '전라도',
  제주도: '제주도',
}

/** 시·군·읍·면 별칭 → 등록된 도시명. 기존 도시 시차값은 바꾸지 않는다. */
const PLACE_ALIASES: Record<string, string> = {
  울릉도: '울릉',
  울릉군: '울릉',
  울릉읍: '울릉',
  독도: '울릉',
  진해시: '진해',
  진해구: '진해',
  보성군: '보성',
  벌교: '보성',
  벌교읍: '보성',
  조성: '보성',
  득량: '보성',
  회천: '보성',
  미력: '보성',
  겸백: '보성',
  율어: '보성',
  복내: '보성',
  문덕: '보성',
  부천시: '부천',
  안양시: '안양',
  안산시: '안산',
  화성: '수원',
  평택시: '평택',
  의정부: '서울',
  남양주: '서울',
  하남: '성남',
  광명: '서울',
  과천: '서울',
  군포: '수원',
  의왕: '수원',
  시흥: '인천',
  김포: '인천',
  파주: '고양',
  양주: '고양',
  포천: '서울',
  동두천: '서울',
  가평: '춘천',
  양평: '성남',
  이천: '용인',
  여주: '용인',
  안성: '용인',
  오산: '수원',
  경기광주: '용인',
  홍천: '춘천',
  횡성: '원주',
  평창: '영월',
  정선: '태백',
  철원: '춘천',
  화천: '춘천',
  양구: '춘천',
  인제: '속초',
  양양: '속초',
  동해: '강릉',
  삼척: '강릉',
  공주시: '공주',
  부여: '홍성',
  논산시: '논산',
  계룡: '대전',
  금산: '대전',
  아산시: '아산',
  당진: '서산',
  예산: '홍성',
  청양: '홍성',
  태안: '서산',
  보령: '홍성',
  서천: '홍성',
  제천시: '제천',
  음성: '충주',
  진천: '청주',
  괴산: '충주',
  증평: '청주',
  보은: '청주',
  옥천: '대전',
  영동: '대전',
  단양: '충주',
  영주시: '영주',
  문경: '구미',
  상주: '김천',
  의성: '안동',
  청송: '안동',
  영양: '안동',
  영덕: '포항',
  울진: '포항',
  봉화: '안동',
  예천: '안동',
  청도: '대구',
  경산: '대구',
  영천: '경주',
  군위: '대구',
  고령: '대구',
  성주: '김천',
  칠곡: '구미',
  김해시: '김해',
  양산시: '양산',
  밀양: '창원',
  거제시: '거제',
  통영시: '통영',
  사천: '창원',
  진주시: '진주',
  함안: '창원',
  의령: '창원',
  창녕: '대구',
  하동: '순천',
  남해: '여수',
  산청: '창원',
  함양: '김천',
  거창: '김천',
  합천: '대구',
  익산시: '익산',
  군산시: '군산',
  완주: '전주',
  김제: '전주',
  정읍시: '정읍',
  남원시: '남원',
  순창: '전주',
  임실: '전주',
  진안: '전주',
  무주: '전주',
  장수: '전주',
  고창: '광주',
  부안: '전주',
  담양: '광주',
  장성: '광주',
  화순: '광주',
  곡성: '순천',
  구례: '순천',
  고흥: '여수',
  장흥: '보성',
  강진: '해남',
  영암: '나주',
  무안: '목포',
  함평: '나주',
  영광: '목포',
  완도: '해남',
  진도: '해남',
  신안: '목포',
}

function stripAdminSuffix(value: string) {
  let next = value.replace(/특별자치시|특별자치도|광역시|특별시/g, '')
  if (next.length > 2) {
    next = next.replace(/(시|군|구|읍|면)$/g, '')
  }
  return next
}

function normalizeToken(raw: string) {
  let token = raw.trim()
  if (!token) return ''
  token = token.replace(/울릉도/g, '울릉').replace(/독도/g, '울릉')
  token = token.replace(/전라남도/g, '전남').replace(/전라북도/g, '전북')
  token = token.replace(/경상남도/g, '경남').replace(/경상북도/g, '경북')
  token = token.replace(/충청남도/g, '충남').replace(/충청북도/g, '충북')
  token = token.replace(/강원특별자치도/g, '강원').replace(/제주특별자치도/g, '제주')
  if (token === '경기광주' || token === '경기도광주') return '경기광주'
  token = stripAdminSuffix(token)
  return token
}

function detectProvince(tokens: string[]) {
  for (const token of tokens) {
    if (token === '경기광주') continue
    const mapped = PROVINCE_ALIASES[token]
    if (mapped) return mapped
  }
  return ''
}

function extraNamesForCity(cityName: string) {
  return Object.entries(PLACE_ALIASES)
    .filter(([, target]) => target === cityName)
    .map(([alias]) => alias)
}

function cityMatches(cityName: string, tokens: string[], provinceHint: string) {
  const names = [cityName, ...extraNamesForCity(cityName)].map((name) => normalizeToken(name))
  const placeTokens = tokens.filter((token) => {
    if (token === '경기광주') return true
    if (PROVINCE_ALIASES[token]) return false
    return token.length > 0
  })

  if (tokens.includes('경기광주') && cityName === '용인') return true

  if (placeTokens.length === 0) {
    return Boolean(provinceHint)
  }

  return placeTokens.some((token) => {
    const aliased = PLACE_ALIASES[token] ?? token
    return names.some((name) => name.includes(aliased) || aliased.includes(name) || cityName.includes(token) || token.includes(cityName))
  })
}

export function searchBirthRegions(query: string): RegionSearchHit[] {
  const trimmed = query.trim()
  if (!trimmed) return []

  const tokens = trimmed.split(/\s+/).map(normalizeToken).filter(Boolean)
  if (trimmed.replace(/\s/g, '') === '경기광주' || trimmed.includes('경기 광주')) {
    tokens.push('경기광주')
  }
  const provinceHint = detectProvince(tokens)
  const results: RegionSearchHit[] = []

  REGION_GROUPS.forEach((prov, provinceIdx) => {
    if (provinceHint && prov.province !== provinceHint) return
    prov.cities.forEach((city, cityIdx) => {
      const haystack = `${prov.province} ${city.name}`
      const simpleHit =
        city.name.includes(trimmed) ||
        prov.province.includes(trimmed) ||
        haystack.includes(trimmed)
      const aliasHit = cityMatches(city.name, tokens, provinceHint)
      if (simpleHit || aliasHit) {
        results.push({
          provinceIdx,
          cityIdx,
          label: `${prov.province} ${city.name}`,
          offsetMin: city.offsetMin,
        })
      }
    })
  })

  const unique = new Map<string, RegionSearchHit>()
  results.forEach((item) => {
    unique.set(`${item.provinceIdx}-${item.cityIdx}`, item)
  })

  if (tokens.includes('고성')) {
    REGION_GROUPS.forEach((prov, provinceIdx) => {
      if (provinceHint && prov.province !== provinceHint) return
      const target = prov.province === '강원도' ? '속초' : prov.province === '경상도' ? '창원' : ''
      if (!target) return
      const cityIdx = prov.cities.findIndex((city) => city.name === target)
      if (cityIdx < 0) return
      unique.set(`${provinceIdx}-${cityIdx}`, {
        provinceIdx,
        cityIdx,
        label: `${prov.province} ${prov.cities[cityIdx].name}`,
        offsetMin: prov.cities[cityIdx].offsetMin,
      })
    })
  }

  return [...unique.values()].slice(0, 12)
}
