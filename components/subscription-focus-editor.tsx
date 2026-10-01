'use client'

import {
  INTEREST_OPTIONS,
  LOVE_STATUS_OPTIONS,
  SITUATION_OPTIONS,
  type InterestKey,
  type LifeSituation,
  type LoveStatus,
} from '@/lib/subscription-focus'

type Props = {
  interests: InterestKey[]
  situation: LifeSituation | null
  onInterestsChange: (next: InterestKey[]) => void
  onSituationChange: (next: LifeSituation | null) => void
  loveStatus?: LoveStatus
  onLoveStatusChange?: (next: LoveStatus) => void
  onSave?: () => void
  saving?: boolean
  saveLabel?: string
  saveHint?: string
}

export function SubscriptionFocusEditor({
  interests,
  situation,
  onInterestsChange,
  onSituationChange,
  loveStatus,
  onLoveStatusChange,
  onSave,
  saving,
  saveLabel = '관심사 저장하기',
  saveHint,
}: Props) {
  const toggleInterest = (key: InterestKey) => {
    if (interests.includes(key)) {
      onInterestsChange(interests.filter((item) => item !== key))
      return
    }
    onInterestsChange([...interests, key])
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-foreground">관심사 (여러 개 가능)</p>
        <p className="mt-1 break-keep text-sm text-muted-foreground">
          고른 순서가 이번 달 리포트의 강조 순서가 됩니다. 나이로 직업을 추측하지 않습니다.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((item) => {
            const on = interests.includes(item.key)
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleInterest(item.key)}
                className={`min-h-11 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                  on
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-border bg-secondary/30 text-muted-foreground hover:text-foreground'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-foreground">현재 상황 (선택)</p>
        <p className="mt-1 break-keep text-sm text-muted-foreground">
          고르지 않아도 기본 월간 구성은 만들어집니다. 학생이라고 해서 이직 이야기를 넣지 않습니다.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {SITUATION_OPTIONS.map((item) => {
            const on = situation === item.key
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={on}
                onClick={() => onSituationChange(on ? null : item.key)}
                className={`min-h-11 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                  on
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-border bg-secondary/30 text-muted-foreground hover:text-foreground'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      {interests.includes('love') && onLoveStatusChange ? (
        <div>
          <p className="text-sm font-semibold text-foreground">현재 연애 상태</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {LOVE_STATUS_OPTIONS.map((item) => {
              const on = loveStatus === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onLoveStatusChange(item.key)}
                  className={`min-h-11 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                    on
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border bg-secondary/30 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      {onSave && (
        <div>
          <button type="button" onClick={onSave} disabled={saving} className="cosmic-btn">
            {saving ? '저장 중…' : saveLabel}
          </button>
          {saveHint && (
            <p className="mt-2 break-keep text-xs text-muted-foreground">{saveHint}</p>
          )}
        </div>
      )}
    </div>
  )
}
