'use client'

import { useMemo, useState, type KeyboardEvent } from 'react'
import { REGION_GROUPS, type RegionEntry } from '@/lib/saju'
import { regionOffsetReady, searchBirthRegions } from '@/lib/region-offset'
import {
  BIRTH_REGION_INPUT_ID,
  focusBirthRegionField,
} from '@/components/birth-region-picker'

export const HOUR_REGION_HINT_KNOWN = '출생시간 입력 → 출생지역이 필요합니다.'
export const HOUR_REGION_HINT_UNKNOWN = '출생시간 모름 → 출생지역은 선택 사항입니다.'

export function findRegisteredCity(name: string) {
  const trimmed = name.trim()
  if (!trimmed) return null
  for (let provinceIdx = 0; provinceIdx < REGION_GROUPS.length; provinceIdx += 1) {
    const province = REGION_GROUPS[provinceIdx]
    const cityIdx = province.cities.findIndex((city) => city.name === trimmed)
    if (cityIdx >= 0) {
      return { provinceIdx, cityIdx, label: `${province.province} ${province.cities[cityIdx].name}` }
    }
  }
  return null
}

export function useBirthRegionInput(inputId = BIRTH_REGION_INPUT_ID) {
  const [provinceIndex, setProvinceIndex] = useState(0)
  const [cityIndex, setCityIndex] = useState(0)
  const [customOffset, setCustomOffset] = useState<number | null>(null)
  const [showOffsetModal, setShowOffsetModal] = useState(false)
  const [tempOffset, setTempOffset] = useState(0)
  const [regionSearch, setRegionSearch] = useState('')
  const [showRegionDropdown, setShowRegionDropdown] = useState(false)
  const [highlightIdx, setHighlightIdx] = useState(0)
  const [triedRegionSubmit, setTriedRegionSubmit] = useState(false)

  const selectedProvince = REGION_GROUPS[provinceIndex]
  const selectedCity = selectedProvince.cities[cityIndex]
  const selectedRegion: RegionEntry = selectedCity
  const selectedLabel = `${selectedProvince.province} ${selectedRegion.name}`
  const effectiveOffset = customOffset ?? selectedRegion.offsetMin
  const trimmed = regionSearch.trim()
  const regionChosen = trimmed === selectedLabel || (Boolean(trimmed) && customOffset !== null)
  const cityOffsetMin = regionChosen ? effectiveOffset : 0
  const regionName = regionChosen
    ? (trimmed === selectedLabel ? selectedRegion.name : trimmed)
    : ''

  const searchResults = useMemo(() => searchBirthRegions(regionSearch), [regionSearch])

  const selectFromSearch = (provinceIdx: number, cityIdx: number) => {
    setProvinceIndex(provinceIdx)
    setCityIndex(cityIdx)
    setCustomOffset(null)
    setShowRegionDropdown(false)
    const province = REGION_GROUPS[provinceIdx]
    const city = province.cities[cityIdx]
    setRegionSearch(`${province.province} ${city.name}`)
    setHighlightIdx(0)
    setTriedRegionSubmit(false)
  }

  const handleRegionKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (searchResults.length > 0) {
        const hit = searchResults[Math.min(highlightIdx, searchResults.length - 1)]
        selectFromSearch(hit.provinceIdx, hit.cityIdx)
      }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightIdx((prev) => Math.min(prev + 1, searchResults.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightIdx((prev) => Math.max(prev - 1, 0))
    } else if (e.key === 'Escape') {
      setShowRegionDropdown(false)
    }
  }

  const hydrate = (region: string, offsetMin: number) => {
    const found = findRegisteredCity(region)
    if (found) {
      selectFromSearch(found.provinceIdx, found.cityIdx)
      return
    }
    if (region.trim()) {
      setRegionSearch(region.trim())
      setCustomOffset(offsetMin)
      setTriedRegionSubmit(false)
      return
    }
    setRegionSearch('')
    setCustomOffset(null)
    setProvinceIndex(0)
    setCityIndex(0)
    setTriedRegionSubmit(false)
  }

  const reset = () => hydrate('', 0)

  const isReady = (hourUnknown: boolean) =>
    regionOffsetReady(regionSearch, selectedLabel, customOffset, hourUnknown)

  const blockIfInvalid = (hourUnknown: boolean) => {
    if (isReady(hourUnknown)) return false
    setTriedRegionSubmit(true)
    window.requestAnimationFrame(() => focusBirthRegionField(inputId))
    return true
  }

  const pickerProps = (hour: number, unknownHour: boolean, disabled = false, minute = 0) => ({
    inputId,
    disabled,
    regionSearch,
    onRegionSearchChange: (value: string) => {
      setRegionSearch(value)
      setCustomOffset(null)
    },
    showDropdown: showRegionDropdown,
    onShowDropdown: setShowRegionDropdown,
    highlightIdx,
    onHighlightIdx: setHighlightIdx,
    selectedRegion,
    selectedLabel,
    customOffset,
    effectiveOffset,
    hour,
    minute,
    unknownHour,
    showOffsetModal,
    tempOffset,
    onTempOffset: setTempOffset,
    onSelectFromSearch: selectFromSearch,
    onOpenOffsetModal: () => {
      setTempOffset(effectiveOffset)
      setShowOffsetModal(true)
    },
    onCloseOffsetModal: () => setShowOffsetModal(false),
    onApplyCustomOffset: () => {
      setCustomOffset(tempOffset)
      setShowOffsetModal(false)
      setTriedRegionSubmit(false)
    },
    onResetCustomOffset: () => {
      setCustomOffset(null)
      setShowOffsetModal(false)
    },
    onRegionKeyDown: handleRegionKeyDown,
    triedSubmit: triedRegionSubmit,
  })

  return {
    cityOffsetMin,
    regionName,
    regionSearch,
    isReady,
    blockIfInvalid,
    pickerProps,
    hydrate,
    reset,
    clearTriedSubmit: () => setTriedRegionSubmit(false),
  }
}
