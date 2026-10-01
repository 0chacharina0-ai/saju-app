'use client'

import { Sparkles } from 'lucide-react'
import type { DrawnTarotCard, TarotCardData } from '@/lib/tarot-deck'

export type { DrawnTarotCard, TarotCardData }
export { TAROT_DECK, FACE_DOWN_COUNT, dealUniqueSpread, shuffleDeck } from '@/lib/tarot-deck'

export function TarotCardBack() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-teal-200/20 bg-gradient-to-br from-[#07080f] via-[#12183a] to-[#030307] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_24px_rgba(0,0,0,0.35)]">
      <div className="absolute inset-[7%] rounded-lg border border-teal-200/15" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(94,234,212,0.16),transparent_58%)]" />
      <div className="flex flex-col items-center justify-center text-teal-100/80">
        <Sparkles className="size-6" />
        <span className="mt-2 text-[11px] tracking-[0.28em] uppercase">Unciel</span>
      </div>
    </div>
  )
}

export interface TarotCardFrontProps {
  card: TarotCardData
  reversed?: boolean
  position?: string
}

export function TarotCardFront({ card, reversed = false, position }: TarotCardFrontProps) {
  return (
    <div className="relative flex h-full w-full overflow-hidden rounded-xl border border-primary/30 bg-[#07080f] shadow-xl">
      <img
        src={card.image}
        alt={`${card.name} (${card.nameEn})`}
        className={`h-full w-full object-cover ${reversed ? 'rotate-180' : ''}`}
        draggable={false}
      />
      {position && (
        <p className="absolute left-2 top-2 rounded-md bg-[#030307]/70 px-1.5 py-0.5 text-[11px] font-semibold leading-tight text-teal-100/90 backdrop-blur-sm sm:text-xs">
          {position}
        </p>
      )}
    </div>
  )
}

export interface TarotCardFlipProps {
  card: DrawnTarotCard
  flipped?: boolean
  selected?: boolean
  disabled?: boolean
  onClick?: () => void
}

export function TarotFlipStyles() {
  return (
    <style>{`
      .tarot-flip-scene {
        aspect-ratio: 300 / 527;
        perspective: 1200px;
        transform-style: preserve-3d;
      }
      .tarot-flip-inner {
        position: relative;
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        transition: transform 0.75s cubic-bezier(0.22, 0.61, 0.36, 1);
      }
      .tarot-flip-inner.is-flipped {
        transform: rotateY(180deg);
      }
      .tarot-flip-face {
        position: absolute;
        inset: 0;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
      }
      .tarot-flip-front {
        transform: rotateY(180deg);
      }
      @media (prefers-reduced-motion: reduce) {
        .tarot-flip-inner {
          transition: none;
        }
      }
    `}</style>
  )
}

export function TarotCardFlip({ card, flipped = false, selected = false, disabled = false, onClick }: TarotCardFlipProps) {
  const isOpen = Boolean(flipped)

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      data-card-id={card.id}
      aria-pressed={selected}
      className={`tarot-flip-scene relative w-full rounded-xl transition-transform duration-300 ${
        selected ? 'scale-[1.03] ring-2 ring-primary/80 ring-offset-2 ring-offset-[#030307]' : 'hover:scale-[1.02]'
      } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
    >
      <TarotFlipStyles />
      <span className="sr-only">
        {isOpen ? `${card.name}${card.reversed ? ', 역방향' : ', 정방향'}` : selected ? '선택한 뒷면 카드' : '뒷면 카드 선택'}
      </span>
      <div className={`tarot-flip-inner ${isOpen ? 'is-flipped' : ''}`}>
        <div className="tarot-flip-face tarot-flip-back">
          <TarotCardBack />
        </div>
        <div className="tarot-flip-face tarot-flip-front">
          <TarotCardFront card={card} reversed={card.reversed} />
        </div>
      </div>
    </button>
  )
}
