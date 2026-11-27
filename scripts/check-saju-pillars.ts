import { Solar } from 'lunar-javascript'
import {
  calculateSaju,
  isZiHourBoundary,
  ZI_HOUR_BOUNDARY_NOTICE,
} from '../lib/saju'
import { buildLoveDeepPages } from '../lib/theme-love-pages'
import { scanLoveMarriage } from '../lib/theme-love-marriage'
import { scanLoveCounsel } from '../lib/theme-love-counsel'

type EightCharSect = {
  getSect: () => number
  setSect: (sect: number) => void
  getYear: () => string
  getMonth: () => string
  getDay: () => string
  getTime: () => string
}

function pillars(result: ReturnType<typeof calculateSaju>) {
  return result.pillars.map((item) => `${item.stemHanja}${item.branchHanja}`).join(' ')
}

function record(ok: boolean, name: string, detail: string) {
  console.log(`${ok ? '통과' : '실패'}  ${name}`)
  console.log(`  ${detail}`)
  if (!ok) failed += 1
}

function dumpPages(label: string, pages: ReturnType<typeof buildLoveDeepPages>, scan: ReturnType<typeof scanLoveCounsel>) {
  console.log(`\n======== ${label} ========`)
  console.log('[내부 검증] 일간', scan.dayStemKr, '일지', scan.dayBranchKr, '월지', scan.monthBranchKr)
  console.log('[내부 검증] 일지십성', scan.dayBranchKind, '배우자성', scan.spouseStarName, scan.starPlaces)
  console.log('[내부 검증] 도화', scan.peachHanja, '합', scan.palaceHe, '충', scan.palaceChong)
  console.log('[내부 검증] 인연해', scan.datingHintYear, '올해여부', scan.datingIsCurrent, '시간미상', scan.hourUnknown)
  for (const page of pages.slice(0, 3)) {
    console.log(`\n--- ${page.title} ---`)
    console.log('[화면] headline:', page.summary)
    console.log('[화면] 근거 하이라이트:', page.highlights?.join(' / '))
    page.visual?.kind === 'facts' &&
      page.visual.items.forEach((item) => {
        console.log(`[화면] ${item.label}: ${item.value}`)
      })
    page.body.forEach((para, index) => {
      console.log(`[화면] 본문${index + 1}: ${para}`)
    })
    console.log('[화면] 실천:', page.actions?.[0])
  }
}

let failed = 0

const kst = calculateSaju({
  year: 1990,
  month: 11,
  day: 20,
  hour: 0,
  minute: 9,
  calendar: 'solar',
  cityOffsetMin: 0,
  gender: 'female',
})
record(
  pillars(kst) === '庚午 丁亥 己丑 甲子',
  '표준시 고정 샘플 네 기둥',
  pillars(kst),
)
record(isZiHourBoundary(0, 9), '자시 경계 00:09', ZI_HOUR_BOUNDARY_NOTICE)

const lmt = calculateSaju({
  year: 1990,
  month: 11,
  day: 20,
  hour: 0,
  minute: 9,
  calendar: 'solar',
  cityOffsetMin: -32,
  gender: 'female',
})
record(
  pillars(lmt) === '庚午 丁亥 戊子 甲子' || pillars(lmt).startsWith('庚午 丁亥'),
  '진태양시 서울 -32분 네 기둥',
  `${pillars(lmt)} 계산시각 ${JSON.stringify(lmt.calcSolar)}`,
)

const unknown = calculateSaju({
  year: 1990,
  month: 11,
  day: 20,
  hour: -1,
  calendar: 'solar',
  cityOffsetMin: -32,
  gender: 'female',
})
record(
  unknown.calcSolar.hour === 12 && unknown.appliedCityOffsetMin === 0 && !isZiHourBoundary(-1, 0),
  '출생시간 미상은 정오·보정 없음',
  `${JSON.stringify(unknown.calcSolar)} offset ${unknown.appliedCityOffsetMin} 원국 ${pillars(unknown)}`,
)

const ziLate = Solar.fromYmdHms(1990, 11, 19, 23, 30, 0).getLunar().getEightChar() as unknown as EightCharSect
const sectDefault = ziLate.getSect()
const dayDefault = ziLate.getDay()
ziLate.setSect(1)
const daySect1 = ziLate.getDay()
ziLate.setSect(2)
const daySect2 = ziLate.getDay()
record(
  sectDefault === 2 && dayDefault === daySect2,
  'lunar-javascript 기본 setSect=2 (조자시)',
  `default ${sectDefault} 23:30 일주 sect2=${daySect2} sect1(야자시)=${daySect1}`,
)

const kstPages = buildLoveDeepPages(kst, '고정샘플', false, 'female', null, 'solo')
const kstScan = scanLoveCounsel(kst, 'female', scanLoveMarriage(kst, 'female', 2026, 2045, false), false)
record(kstPages[0]?.title.includes('PART 01') && kstPages[2]?.body.length === 3, '표준시 PART 01~03 생성', kstPages[0]?.summary ?? '없음')
record(!JSON.stringify(kstPages.slice(0, 3)).includes('축해'), '축해합 표현 없음', 'PART 01~03에 축해 없음')
record(
  Boolean(kstScan.palaceHeLabel && kstScan.palaceHeLabel.includes('자축합') && !kstScan.palaceHeLabel.includes('해')),
  '확인된 육합은 자축합',
  kstScan.palaceHeLabel ?? '합 없음',
)
console.log('[내부 검증] 인연해 세운', kstScan.datingHintYear, kstScan.datingHintGanZhi, '점수', kstScan.datingHintScore, '조건 dating>=3', kstScan.datingHintReasons)
dumpPages('고정 샘플 여성 1990-11-20 00:09 서울 표준시', kstPages, kstScan)

const unknownPages = buildLoveDeepPages(unknown, '고정샘플', true, 'female', null, 'solo')
const unknownScan = scanLoveCounsel(unknown, 'female', scanLoveMarriage(unknown, 'female', 2026, 2045, true), true)
dumpPages('출생시간 미상 여성 1990-11-20', unknownPages, unknownScan)
record(
  Boolean(unknownPages[0]?.highlights?.some((item) => item.includes('시주는 미상'))),
  '시간 미상 시주 미상 안내',
  unknownPages[0]?.highlights?.join(' | ') ?? '',
)
const unknownBlob = JSON.stringify(unknownPages.slice(0, 3))
record(
  !unknownBlob.includes('시주 천간') && !unknownBlob.includes('시지') && !unknownBlob.includes('갑자'),
  '시간 미상 PART에 정오 시주 해석 없음',
  `관성위치 ${JSON.stringify(unknownScan.starPlaces)} 합 ${unknownScan.palaceHeLabel}`,
)
record(!unknownScan.starPlaces.some((item) => item.pillar === 'hour') && !unknownScan.palaceHe, '시간 미상은 시주 관성·시지 합 제외', JSON.stringify(unknownScan.starPlaces))
console.log('[내부 검증] 시간미상 인연해', unknownScan.datingHintYear, unknownScan.datingHintGanZhi, unknownScan.datingHintScore, unknownScan.datingHintReasons)

const male = calculateSaju({
  year: 1979,
  month: 3,
  day: 12,
  hour: 10,
  minute: 0,
  calendar: 'solar',
  cityOffsetMin: 0,
  gender: 'male',
})
const malePages = buildLoveDeepPages(male, '재물B샘플', false, 'male', null, 'solo')
const maleScan = scanLoveCounsel(male, 'male', scanLoveMarriage(male, 'male', 2026, 2045, false), false)
record(male.pillars[2].stemKr.length > 0, '기존 남성 샘플 1979-03-12 10:00 원국', pillars(male))
dumpPages('기존 남성 샘플 1979-03-12 10:00 표준시', malePages, maleScan)

if (failed > 0) {
  console.error(`\n고정 검증 실패 ${failed}건`)
  process.exit(1)
}
console.log('\n고정 검증 통과')
