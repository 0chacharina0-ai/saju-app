'use client'

import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { MapPin, Search, Settings2, X } from 'lucide-react'
import { type RegionEntry, formatClockTime } from '@/lib/saju'
import { formatOffsetMin, offsetReferenceGroups, regionOffsetReady, searchBirthRegions } from '@/lib/region-offset'

export { regionOffsetReady }

export const BIRTH_REGION_INPUT_ID = 'birth-region-search'

export function focusBirthRegionField(inputId = BIRTH_REGION_INPUT_ID) {
  const el = document.getElementById(inputId)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  if (el instanceof HTMLInputElement) {
    el.focus()
  }
}

const labelClass =
  'mb-2 flex items-center gap-1.5 text-sm font-medium text-muted-foreground'

export function BirthRegionPicker({
  regionSearch,
  onRegionSearchChange,
  showDropdown,
  onShowDropdown,
  highlightIdx,
  onHighlightIdx,
  selectedRegion,
  selectedLabel,
  customOffset,
  effectiveOffset,
  hour,
  minute = 0,
  unknownHour,
  showOffsetModal,
  tempOffset,
  onTempOffset,
  onSelectFromSearch,
  onOpenOffsetModal,
  onCloseOffsetModal,
  onApplyCustomOffset,
  onResetCustomOffset,
  onRegionKeyDown,
  triedSubmit,
  inputId = BIRTH_REGION_INPUT_ID,
  disabled = false,
}: {
  regionSearch: string
  onRegionSearchChange: (value: string) => void
  showDropdown: boolean
  onShowDropdown: (open: boolean) => void
  highlightIdx: number
  onHighlightIdx: (value: number) => void
  selectedRegion: RegionEntry
  selectedLabel: string
  customOffset: number | null
  effectiveOffset: number
  hour: number
  minute?: number
  unknownHour: boolean
  showOffsetModal: boolean
  tempOffset: number
  onTempOffset: (value: number) => void
  onSelectFromSearch: (provinceIdx: number, cityIdx: number) => void
  onOpenOffsetModal: () => void
  onCloseOffsetModal: () => void
  onApplyCustomOffset: () => void
  onResetCustomOffset: () => void
  onRegionKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void
  triedSubmit?: boolean
  inputId?: string
  disabled?: boolean
}) {
  const searchResults = useMemo(() => searchBirthRegions(regionSearch), [regionSearch])
  const trimmed = regionSearch.trim()
  const pending = Boolean(trimmed) && trimmed !== selectedLabel
  const unrecognized = pending && searchResults.length === 0
  const needsPick = pending && searchResults.length > 0
  const offsetReady = customOffset !== null || !pending
  const regionMissing = !unknownHour && !trimmed
  const showRequiredError = Boolean(triedSubmit) && regionMissing
  const showUnconfirmedError = Boolean(triedSubmit) && pending && !offsetReady
  const clockMinute = minute ?? 0
  const localMinutes = hour < 0
    ? 0
    : ((hour * 60 + clockMinute + effectiveOffset) % 1440 + 1440) % 1440
  const referenceGroups = useMemo(() => offsetReferenceGroups(), [])
  const [tempRefName, setTempRefName] = useState<string | null>(null)
  const [appliedRefName, setAppliedRefName] = useState<string | null>(null)
  const appliedLabel = customOffset !== null && pending
    ? regionSearch.trim() || '직접 입력'
    : selectedRegion.name

  useEffect(() => {
    if (customOffset === null) setAppliedRefName(null)
  }, [customOffset])

  useEffect(() => {
    if (!showOffsetModal) return
    setTempRefName(customOffset !== null ? appliedRefName : null)
  }, [showOffsetModal, customOffset, appliedRefName])

  return (
    <div className={`mb-6 ${disabled ? 'pointer-events-none opacity-60' : ''}`}>
      <label htmlFor={inputId} className={labelClass}>
        <MapPin className="size-4" /> 출생 지역 (경도 시차 보정)
        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${unknownHour ? 'border-border text-muted-foreground' : 'border-primary/40 text-primary'}`}>
          {unknownHour ? '선택' : '필수'}
        </span>
      </label>
      <p className="mb-2 break-keep text-xs text-muted-foreground">
        {unknownHour
          ? '출생시간 모름 → 출생지역은 선택 사항입니다.'
          : '출생시간 입력 → 출생지역이 필요합니다.'}
      </p>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id={inputId}
          type="text"
          value={regionSearch}
          disabled={disabled}
          aria-required={!unknownHour}
          aria-invalid={showRequiredError || showUnconfirmedError}
          onChange={(e) => {
            onRegionSearchChange(e.target.value)
            onShowDropdown(true)
            onHighlightIdx(0)
          }}
          onKeyDown={onRegionKeyDown}
          onFocus={() => onShowDropdown(true)}
          onBlur={() => {
            window.setTimeout(() => {
              const hits = searchBirthRegions(regionSearch)
              if (hits.length === 1 && regionSearch.trim() && regionSearch.trim() !== selectedLabel) {
                onSelectFromSearch(hits[0].provinceIdx, hits[0].cityIdx)
              }
              onShowDropdown(false)
            }, 160)
          }}
          placeholder={unknownHour ? '출생 도시/지역명 검색 (선택)' : '출생 도시/지역명 검색 (예: 서울, 전남 보성, 울릉도)'}
          className={`w-full rounded-lg border bg-[#1e293b] py-2.5 pl-10 pr-3 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus:border-primary/60 focus:ring-2 focus:ring-ring/40 ${
            showRequiredError || showUnconfirmedError ? 'border-rose-500/70' : 'border-border'
          }`}
        />
        {showDropdown && !disabled && searchResults.length > 0 && (
          <div className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-border bg-[#1e293b] py-1 shadow-xl">
            {searchResults.map((r, i) => (
              <button
                key={`${r.provinceIdx}-${r.cityIdx}`}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  onSelectFromSearch(r.provinceIdx, r.cityIdx)
                }}
                className={`flex w-full items-center justify-between px-3 py-2 text-sm transition-colors ${i === highlightIdx ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-secondary/40 hover:text-foreground'}`}
              >
                <span>{r.label}</span>
                <span className="text-xs text-primary/70">{formatOffsetMin(r.offsetMin)}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="mt-2 break-keep text-xs text-muted-foreground/80">
        지역이 자동으로 인식되지 않는 경우 「시차 직접 입력」에서 지역에 맞는 보정값을 선택해주세요.
      </p>

      {unrecognized && (
        <p className="mt-2 break-keep rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
          입력하신 지역의 시차 정보를 찾지 못했습니다. 「시차 직접 입력」에서 가까운 지역의 참고값을 확인해주세요.
        </p>
      )}
      {needsPick && (
        <p className="mt-2 break-keep rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs text-primary/90">
          검색된 지역이 있습니다. 목록에서 지역을 선택한 뒤에 시차가 적용됩니다.
        </p>
      )}
      {showRequiredError && (
        <p className="mt-2 break-keep rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-100">
          출생시간을 입력한 경우 출생지역이 필요합니다.
        </p>
      )}
      {showUnconfirmedError && (
        <p className="mt-2 break-keep rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-100">
          출생 지역이 확정되지 않았습니다. 목록에서 선택하거나 시차를 직접 입력해주세요.
        </p>
      )}

      <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground/70">
          {regionMissing ? (
            <span className="text-amber-200">출생시간을 입력한 경우 출생지역이 필요합니다.</span>
          ) : !trimmed && unknownHour ? (
            <span>출생지역은 선택 사항입니다.</span>
          ) : offsetReady ? (
            customOffset !== null ? (
              appliedRefName ? (
                <>
                  선택한 참고 지역: <span className="font-medium text-primary">{appliedRefName}</span>
                  <span className="ml-1">적용 시차: {formatOffsetMin(effectiveOffset)}</span>
                </>
              ) : (
                <>
                  직접 선택한 시차: <span className="font-medium text-primary">{formatOffsetMin(effectiveOffset)}</span>
                  <span className="ml-1">({appliedLabel})</span>
                </>
              )
            ) : (
              <>
                현재 적용 시차: <span className="font-medium text-primary">{formatOffsetMin(effectiveOffset)}</span>
                {' '}({appliedLabel} 기준)
              </>
            )
          ) : (
            <span className="text-amber-200">현재 적용 시차: 지역 미확인</span>
          )}
        </p>
        <button
          type="button"
          disabled={disabled}
          onClick={onOpenOffsetModal}
          className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1 self-start rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground sm:self-auto"
        >
          <Settings2 className="size-3" /> 시차 직접 입력
        </button>
      </div>

      {offsetReady && Boolean(trimmed) && selectedRegion.longitude !== 135 && !unknownHour && !pending && hour >= 0 && (
        <p className="mt-1.5 break-keep rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary/90">
          입력 시간 {formatClockTime(hour, clockMinute)} 기준 [표준시({formatClockTime(hour, clockMinute)})]와 [{selectedRegion.name} 지방시({formatClockTime(Math.floor(localMinutes / 60), localMinutes % 60)})] 두 시주를 모두 정밀 계산하여 나에게 가장 잘 맞는 운명 궤도를 입체적으로 분석합니다.
        </p>
      )}

      {showOffsetModal && !disabled && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" onClick={onCloseOffsetModal}>
          <div className="glass max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">시차 직접 입력</h3>
              <button type="button" onClick={onCloseOffsetModal} className="text-muted-foreground hover:text-foreground">
                <X className="size-5" />
              </button>
            </div>
            <p className="mb-3 break-keep text-sm text-muted-foreground">
              사주는 표준시(동경 135도)가 아니라 태어난 곳의 실제 시간에 가깝게 보정합니다. 지역에 따라 실제 보정값이 달라질 수 있습니다.
            </p>
            <p className="mb-4 break-keep rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-foreground">
              {unrecognized && (
                <>
                  {tempRefName ? `선택한 참고 지역: ${tempRefName}` : '참고 지역을 고르거나 시차를 직접 입력해주세요.'}
                  <span className="mt-1 block">적용 시차: {formatOffsetMin(tempOffset)}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    이 값은 내 지역의 정확한 자동 계산값이 아니라 선택한 참고 지역의 시차를 직접 적용한 것입니다.
                  </span>
                </>
              )}
              {needsPick && (
                <>
                  검색된 지역의 시차를 쓰려면 목록에서 지역을 선택해주세요. 직접 입력은 목록에 지역이 없을 때만 사용합니다.
                </>
              )}
              {!pending && (
                <>
                  선택한 지역({selectedRegion.name})의 시차 {formatOffsetMin(selectedRegion.offsetMin)}이 적용됩니다.
                </>
              )}
            </p>
            <p className="mb-1 text-xs font-medium text-foreground">가까운 지역의 참고값</p>
            <p className="mb-3 break-keep text-[11px] text-muted-foreground">
              등록된 도시의 실제 시차입니다. 같은 권역이라도 지역에 따라 값이 다를 수 있습니다.
            </p>
            <div className="mb-4 space-y-3">
              {referenceGroups.map((group) => (
                <div key={group.title}>
                  <p className="mb-1.5 text-[11px] font-medium text-muted-foreground">{group.title}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {group.cities.map((item) => {
                      const selected = unrecognized && tempRefName === item.name
                      const className = `rounded-lg border px-2.5 py-2 text-left ${
                        selected
                          ? 'border-primary bg-primary/15 text-primary'
                          : 'border-border bg-secondary/40 text-muted-foreground'
                      } ${unrecognized ? 'transition-colors hover:text-foreground' : ''}`
                      const body = (
                        <>
                          <span className="block text-xs font-medium">{item.name}</span>
                          <span className="mt-0.5 block text-[11px] opacity-80">{formatOffsetMin(item.offsetMin)}</span>
                        </>
                      )
                      if (!unrecognized) {
                        return (
                          <div key={`${group.title}-${item.name}`} className={className}>
                            {body}
                          </div>
                        )
                      }
                      return (
                        <button
                          key={`${group.title}-${item.name}`}
                          type="button"
                          onClick={() => {
                            setTempRefName(item.name)
                            onTempOffset(item.offsetMin)
                          }}
                          className={className}
                        >
                          {body}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
            {unrecognized ? (
              <>
                <p className="mb-3 break-keep text-xs text-muted-foreground">
                  표준시와의 시차를 1분 단위로 직접 입력할 수도 있습니다. 음수는 서쪽(늦은 시간) 그리고 양수는 동쪽(빠른 시간)을 의미합니다.
                </p>
                <div className="mb-6 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setTempRefName(null)
                      onTempOffset(tempOffset - 1)
                    }}
                    className="size-10 rounded-lg border border-border bg-secondary/40 text-lg font-bold text-foreground hover:bg-secondary/60"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={tempOffset}
                    onChange={(e) => {
                      setTempRefName(null)
                      onTempOffset(Number(e.target.value))
                    }}
                    className="w-20 rounded-lg border border-border bg-[#1e1e2e] px-3 py-2.5 text-center text-lg font-bold text-white outline-none focus:border-primary/60"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setTempRefName(null)
                      onTempOffset(tempOffset + 1)
                    }}
                    className="size-10 rounded-lg border border-border bg-secondary/40 text-lg font-bold text-foreground hover:bg-secondary/60"
                  >
                    +
                  </button>
                  <span className="text-sm text-muted-foreground">분</span>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={onResetCustomOffset} className="flex-1 rounded-lg border border-border bg-secondary/40 px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground">닫기</button>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedRefName(tempRefName)
                      onApplyCustomOffset()
                    }}
                    className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/80"
                  >
                    적용하기
                  </button>
                </div>
              </>
            ) : (
              <button type="button" onClick={onCloseOffsetModal} className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/80">확인</button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
