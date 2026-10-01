import type { ReactNode } from 'react'
import { interestLabel, loveStatusLabel, situationLabel, type MonthlyFocusReport } from '@/lib/subscription-focus'

function TeaserTrail({ lines }: { lines: string[] }) {
  const text = lines.filter(Boolean)
  if (!text.length) return null

  return (
    <div className="relative mt-2 max-h-[4.75rem] overflow-hidden sm:max-h-[5.25rem]" aria-hidden>
      <div className="select-none space-y-2">
        {text.map((line, index) => (
          <p key={`${index}-${line.slice(0, 16)}`} className="cosmic-prose break-keep text-sm leading-relaxed text-foreground/75">
            {line}
          </p>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#080c1c]/35 to-[#080c1c]/88 backdrop-blur-[7px]" />
    </div>
  )
}

export function MonthlyReportPreview({
  report,
  guide,
}: {
  report: MonthlyFocusReport
  guide?: ReactNode
}) {
  const sit = situationLabel(report.situation)
  const love = loveStatusLabel(report.loveStatus)
  const focus = report.interestKeys.map(interestLabel)
  const firstTopic = report.topics[0]
  const restTopics = report.topics.slice(1)
  const firstTiming = report.timings[0]
  const restTimings = report.timings.slice(1)
  const summaryHead = report.summaryParagraphs.slice(0, 2)
  const summaryTail = report.summaryParagraphs.slice(2)

  return (
    <article className="cosmic-card relative space-y-7 overflow-visible p-5 sm:p-7">
      <header className="relative">
        <div className="min-w-0 pr-16 sm:pr-24">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            {report.year}년 {report.month}월 월간 리포트
          </p>
          <p className="mt-2 break-keep text-sm text-muted-foreground">
            강조 분야: {focus.length ? focus.join(' · ') : '기본 구성'}
          </p>
          {sit || love ? (
            <p className="mt-1 break-keep text-sm text-muted-foreground">
              현재 상황: {[sit, love].filter(Boolean).join(' · ')}
            </p>
          ) : null}
          <p className="mt-1 break-keep text-xs text-muted-foreground">샘플 미리보기 · 앞부분만 공개됩니다</p>
        </div>
        {guide ? (
          <div className="pointer-events-none absolute -top-8 -right-3 z-10 w-[16.5rem] sm:-top-12 sm:-right-6 sm:w-[26rem]">
            {guide}
          </div>
        ) : null}
      </header>

      <section>
        <h3 className="text-lg font-semibold text-foreground">이번 달의 핵심 흐름</h3>
        <div className="mt-3 space-y-3">
          {summaryHead.map((text) => (
            <p key={text} className="cosmic-prose break-keep text-foreground/90">
              {text}
            </p>
          ))}
        </div>
        <TeaserTrail
          lines={[
            ...summaryTail,
            firstTopic ? `${firstTopic.scene} ${firstTopic.tip}` : '',
            report.interestKeys.includes('love')
              ? '이번 달 후반으로 갈수록 사람과 마주치는 장면이 더 선명해집니다.'
              : '이번 달 후반으로 갈수록 실행과 정산의 리듬이 더 선명해집니다.',
          ]}
        />
      </section>

      <section>
        <h3 className="text-lg font-semibold text-foreground">나에게 중요한 분야</h3>
        {firstTopic && (
          <div className="mt-3">
            <h4 className="text-base font-semibold text-foreground">{firstTopic.title}</h4>
            <p className="cosmic-prose mt-2 break-keep text-foreground/90">{firstTopic.flow}</p>
          </div>
        )}
        <TeaserTrail
          lines={[
            firstTopic?.scene ?? '',
            firstTopic?.tip ?? '',
            ...restTopics.flatMap((topic) => [topic.title, topic.flow, topic.scene]),
          ]}
        />
      </section>

      <section>
        <h3 className="text-lg font-semibold text-foreground">이번 달 타이밍</h3>
        {firstTiming && (
          <div className="mt-3">
            <p className="text-sm font-semibold text-primary">
              {report.month}월 {firstTiming.day}일 · {firstTiming.title}
            </p>
            <p className="cosmic-prose mt-2 break-keep text-foreground/90">{firstTiming.why}</p>
          </div>
        )}
        <TeaserTrail lines={[firstTiming?.how ?? '', ...restTimings.map((item) => `${item.title}. ${item.why}`)]} />
      </section>

      <section>
        <h3 className="text-lg font-semibold text-foreground">이번 달 한 가지 조언</h3>
        <p className="cosmic-prose mt-3 break-keep text-foreground/90">{report.advice}</p>
        <TeaserTrail
          lines={[
            '이 한 가지를 지킨 뒤에 지출과 약속과 마감을 같은 주에 겹치지 않게 배치하는 법이 이어집니다.',
            '관심 분야별로 이번 달 후반에 다시 점검할 포인트가 정리됩니다.',
          ]}
        />
      </section>

      <section>
        <h3 className="text-lg font-semibold text-foreground">중요한 날짜</h3>
        {restTimings[0] ? (
          <p className="mt-3 text-sm font-semibold text-primary">
            {report.month}월 {restTimings[0].day}일 · {restTimings[0].title}
          </p>
        ) : firstTiming ? (
          <p className="cosmic-prose mt-3 break-keep text-foreground/90">
            {report.month}월의 무게 있는 날은 타이밍 장에서 이어집니다.
          </p>
        ) : null}
        <TeaserTrail
          lines={
            restTimings.length
              ? restTimings.flatMap((item) => [item.why, item.how])
              : ['날짜별 이유와 활용법이 달력 형태로 이어집니다.']
          }
        />
      </section>

      <p className="border-t border-white/10 pt-4 text-center text-sm break-keep text-muted-foreground">
        구독하면 이런 흐름을 더 길고 자세하게 읽어 볼 수 있습니다.
      </p>
    </article>
  )
}
