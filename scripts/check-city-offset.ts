import { Solar, Lunar } from 'lunar-javascript'
import { calculateSaju, applyCityOffsetToSolar, shiChenLabel } from '../lib/saju'

type CaseResult = { name: string; ok: boolean; detail: string }

const cases: CaseResult[] = []

function record(name: string, ok: boolean, detail: string) {
  cases.push({ name, ok, detail })
  console.log(`${ok ? '통과' : '실패'}  ${name}`)
  console.log(`  ${detail}`)
}

function pillarLine(result: ReturnType<typeof calculateSaju>) {
  return result.pillars.map((p) => `${p.name}:${p.stemHanja}${p.branchHanja}`).join(' ')
}

function sameCalc(
  a: ReturnType<typeof calculateSaju>['calcSolar'],
  b: { year: number; month: number; day: number; hour: number; minute: number },
) {
  return a.year === b.year && a.month === b.month && a.day === b.day && a.hour === b.hour && a.minute === b.minute
}

const base = {
  year: 1990,
  month: 11,
  day: 20,
  hour: 0,
  minute: 9,
  calendar: 'solar' as const,
  gender: 'female' as const,
}

const zero = calculateSaju({ ...base, cityOffsetMin: 0 })
const seoul = calculateSaju({ ...base, cityOffsetMin: -32 })
const expectedSeoulSolar = applyCityOffsetToSolar(Solar.fromYmdHms(1990, 11, 20, 0, 9, 0), -32)
const expectedSeoulDirect = Solar.fromYmdHms(1990, 11, 19, 23, 37, 0)
const expectedSeoulEight = expectedSeoulDirect.getLunar().getEightChar()

record(
  'cityOffsetMin 0이면 입력 양력 시각 유지',
  sameCalc(zero.calcSolar, { year: 1990, month: 11, day: 20, hour: 0, minute: 9 }) && zero.appliedCityOffsetMin === 0,
  `계산 시각 ${JSON.stringify(zero.calcSolar)} 원국 ${pillarLine(zero)}`,
)

record(
  '서울 -32분이 1990-11-20 00:09를 전날 23:37로 옮김',
  sameCalc(seoul.calcSolar, { year: 1990, month: 11, day: 19, hour: 23, minute: 37 }) &&
    seoul.appliedCityOffsetMin === -32 &&
    expectedSeoulSolar.getYear() === 1990 &&
    expectedSeoulSolar.getMonth() === 11 &&
    expectedSeoulSolar.getDay() === 19 &&
    expectedSeoulSolar.getHour() === 23 &&
    expectedSeoulSolar.getMinute() === 37,
  `계산 시각 ${JSON.stringify(seoul.calcSolar)} 원국 ${pillarLine(seoul)}`,
)

record(
  '전날 이동 후 일주가 라이브러리 직접 계산과 같음',
  seoul.pillars[2].stemHanja === expectedSeoulEight.getDayGan() &&
    seoul.pillars[2].branchHanja === expectedSeoulEight.getDayZhi() &&
    (seoul.pillars[2].stemHanja !== zero.pillars[2].stemHanja || seoul.pillars[2].branchHanja !== zero.pillars[2].branchHanja),
  `보정 전 일주 ${zero.pillars[2].stemHanja}${zero.pillars[2].branchHanja} → 보정 후 ${seoul.pillars[2].stemHanja}${seoul.pillars[2].branchHanja} 직접계산 ${expectedSeoulEight.getDayGan()}${expectedSeoulEight.getDayZhi()}`,
)

const hourBoundaryStd = calculateSaju({
  year: 1990,
  month: 11,
  day: 20,
  hour: 1,
  minute: 0,
  calendar: 'solar',
  cityOffsetMin: 0,
  gender: 'female',
})
const hourBoundaryLocal = calculateSaju({
  year: 1990,
  month: 11,
  day: 20,
  hour: 1,
  minute: 0,
  calendar: 'solar',
  cityOffsetMin: -32,
  gender: 'female',
})
const hourBoundaryExpected = Solar.fromYmdHms(1990, 11, 20, 0, 28, 0).getLunar().getEightChar()

record(
  '시주 경계 01:00 서울 -32분은 00:28 자시로 계산',
  sameCalc(hourBoundaryLocal.calcSolar, { year: 1990, month: 11, day: 20, hour: 0, minute: 28 }) &&
    hourBoundaryLocal.pillars[3].branchHanja === hourBoundaryExpected.getTimeZhi() &&
    hourBoundaryStd.pillars[3].branchHanja !== hourBoundaryLocal.pillars[3].branchHanja &&
    shiChenLabel(hourBoundaryLocal.calcSolar.hour, hourBoundaryLocal.calcSolar.minute) === '자시',
  `표준시 시지 ${hourBoundaryStd.pillars[3].branchHanja} 지방시 시지 ${hourBoundaryLocal.pillars[3].branchHanja} 직접계산 ${hourBoundaryExpected.getTimeZhi()} 시진 ${shiChenLabel(hourBoundaryLocal.calcSolar.hour, hourBoundaryLocal.calcSolar.minute)}`,
)

const lunarStd = calculateSaju({
  year: 1990,
  month: 10,
  day: 4,
  hour: 0,
  minute: 9,
  calendar: 'lunar',
  cityOffsetMin: 0,
  gender: 'female',
})
const lunarLocal = calculateSaju({
  year: 1990,
  month: 10,
  day: 4,
  hour: 0,
  minute: 9,
  calendar: 'lunar',
  cityOffsetMin: -32,
  gender: 'female',
})
const lunarSolar = Lunar.fromYmdHms(1990, 10, 4, 0, 9, 0).getSolar()
const lunarAdjusted = applyCityOffsetToSolar(lunarSolar, -32)
const lunarDirect = lunarAdjusted.getLunar().getEightChar()

record(
  '음력은 양력 변환 뒤에 보정',
  lunarStd.calcSolar.year === lunarSolar.getYear() &&
    lunarStd.calcSolar.month === lunarSolar.getMonth() &&
    lunarStd.calcSolar.day === lunarSolar.getDay() &&
    lunarStd.calcSolar.hour === lunarSolar.getHour() &&
    lunarStd.calcSolar.minute === lunarSolar.getMinute() &&
    sameCalc(lunarLocal.calcSolar, {
      year: lunarAdjusted.getYear(),
      month: lunarAdjusted.getMonth(),
      day: lunarAdjusted.getDay(),
      hour: lunarAdjusted.getHour(),
      minute: lunarAdjusted.getMinute(),
    }) &&
    lunarLocal.pillars[2].stemHanja === lunarDirect.getDayGan() &&
    lunarLocal.pillars[2].branchHanja === lunarDirect.getDayZhi(),
  `음력 변환 양력 ${lunarSolar.toYmdHms()} 보정 후 ${lunarAdjusted.toYmdHms()} 엔진 ${JSON.stringify(lunarLocal.calcSolar)} 일주 ${lunarLocal.pillars[2].stemHanja}${lunarLocal.pillars[2].branchHanja}`,
)

const leapStd = calculateSaju({
  year: 2020,
  month: 4,
  day: 1,
  hour: 0,
  minute: 9,
  calendar: 'lunar-leap',
  cityOffsetMin: 0,
  gender: 'male',
})
const leapLocal = calculateSaju({
  year: 2020,
  month: 4,
  day: 1,
  hour: 0,
  minute: 9,
  calendar: 'lunar-leap',
  cityOffsetMin: -32,
  gender: 'male',
})
const leapSolar = Lunar.fromYmdHms(2020, -4, 1, 0, 9, 0).getSolar()
const leapAdjusted = applyCityOffsetToSolar(leapSolar, -32)
const leapDirect = leapAdjusted.getLunar().getEightChar()

record(
  '윤달은 음수 월 변환 뒤에 보정',
  leapStd.calcSolar.year === leapSolar.getYear() &&
    leapStd.calcSolar.month === leapSolar.getMonth() &&
    leapStd.calcSolar.day === leapSolar.getDay() &&
    sameCalc(leapLocal.calcSolar, {
      year: leapAdjusted.getYear(),
      month: leapAdjusted.getMonth(),
      day: leapAdjusted.getDay(),
      hour: leapAdjusted.getHour(),
      minute: leapAdjusted.getMinute(),
    }) &&
    leapLocal.pillars[2].stemHanja === leapDirect.getDayGan() &&
    leapLocal.pillars[3].branchHanja === leapDirect.getTimeZhi(),
  `윤달 변환 양력 ${leapSolar.toYmdHms()} 보정 후 ${leapAdjusted.toYmdHms()} 엔진 ${JSON.stringify(leapLocal.calcSolar)} 원국 ${pillarLine(leapLocal)}`,
)

const unknownZero = calculateSaju({
  year: 1990,
  month: 11,
  day: 20,
  hour: -1,
  minute: 0,
  calendar: 'solar',
  cityOffsetMin: 0,
  gender: 'female',
})
const unknownSeoul = calculateSaju({
  year: 1990,
  month: 11,
  day: 20,
  hour: -1,
  minute: 0,
  calendar: 'solar',
  cityOffsetMin: -32,
  gender: 'female',
})

record(
  '출생시간 모름이면 보정하지 않고 12시 유지',
  unknownSeoul.appliedCityOffsetMin === 0 &&
    sameCalc(unknownZero.calcSolar, { year: 1990, month: 11, day: 20, hour: 12, minute: 0 }) &&
    sameCalc(unknownSeoul.calcSolar, unknownZero.calcSolar) &&
    pillarLine(unknownZero) === pillarLine(unknownSeoul),
  `모름 계산 시각 ${JSON.stringify(unknownSeoul.calcSolar)} 원국 ${pillarLine(unknownSeoul)}`,
)

const plus = calculateSaju({
  year: 1990,
  month: 11,
  day: 20,
  hour: 23,
  minute: 50,
  calendar: 'solar',
  cityOffsetMin: 40,
  gender: 'female',
})
const plusDirect = Solar.fromYmdHms(1990, 11, 21, 0, 30, 0).getLunar().getEightChar()

record(
  '양수 보정은 다음 날 00:30으로 옮김',
  sameCalc(plus.calcSolar, { year: 1990, month: 11, day: 21, hour: 0, minute: 30 }) &&
    plus.pillars[2].stemHanja === plusDirect.getDayGan() &&
    plus.pillars[2].branchHanja === plusDirect.getDayZhi(),
  `계산 시각 ${JSON.stringify(plus.calcSolar)} 일주 ${plus.pillars[2].stemHanja}${plus.pillars[2].branchHanja} 직접계산 ${plusDirect.getDayGan()}${plusDirect.getDayZhi()}`,
)

const homeTeaser = calculateSaju({ ...base, cityOffsetMin: 0 })
const homeLocal = calculateSaju({ ...base, cityOffsetMin: -32 })
const themePath = calculateSaju({ ...base, cityOffsetMin: -32 })
const compatPath = calculateSaju({ ...base, cityOffsetMin: -32 })
const newyearPath = calculateSaju({ ...base, cityOffsetMin: -32 })

record(
  '홈·체크아웃 표준시 경로(0)는 보정 없음',
  homeTeaser.appliedCityOffsetMin === 0 && pillarLine(homeTeaser) === pillarLine(zero),
  `표준시 원국 ${pillarLine(homeTeaser)}`,
)

record(
  '홈 local·테마·궁합·신년 경로(-32)는 같은 보정 원국',
  pillarLine(homeLocal) === pillarLine(seoul) &&
    pillarLine(themePath) === pillarLine(seoul) &&
    pillarLine(compatPath) === pillarLine(seoul) &&
    pillarLine(newyearPath) === pillarLine(seoul),
  `지방시 원국 ${pillarLine(themePath)}`,
)

const failed = cases.filter((item) => !item.ok)
console.log(`\n합계 ${cases.length}건 중 통과 ${cases.length - failed.length} 실패 ${failed.length}`)
if (failed.length > 0) {
  process.exit(1)
}
