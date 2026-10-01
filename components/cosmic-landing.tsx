'use client'

import { NineCosmicGuardians } from './nine-cosmic-guardians'

export function CosmicLanding() {
  return (
    <div className="relative w-full overflow-x-hidden bg-[#030307] text-white antialiased">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Anton&family=Condiment&display=swap');

        .font-grotesk {
          font-family: 'Anton', sans-serif;
        }
        .font-condiment {
          font-family: 'Condiment', cursive;
        }

        .liquid-glass-dark {
          background: rgba(255, 255, 255, 0.03);
          background-blend-mode: luminosity;
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: none;
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.16),
            0 12px 36px rgba(0, 0, 0, 0.42);
          position: relative;
          overflow: hidden;
        }
        .liquid-glass-dark::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 1.4px;
          background: linear-gradient(180deg,
            rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.14) 20%,
            rgba(255,255,255,0) 40%, rgba(255,255,255,0) 60%,
            rgba(255,255,255,0.12) 80%, rgba(153,246,228,0.28) 100%);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }
        .liquid-glass-dark:hover {
          background: rgba(255, 255, 255, 0.055);
          box-shadow:
            inset 0 1px 2px rgba(255, 255, 255, 0.22),
            0 16px 40px rgba(45, 212, 191, 0.1);
        }

        .script-glow {
          color: #99f6e4;
          text-shadow: 0 0 22px rgba(94, 234, 212, 0.28);
        }
      `}</style>

      {/* SECTION 2: ABOUT / INTRO */}
      <section className="relative flex min-h-screen w-full flex-col justify-start py-20 sm:py-24">
        <div className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover opacity-70"
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260331_151551_992053d1-3d3e-4b8c-abac-45f22158f411.mp4"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#030307]/80 via-[#030307]/45 to-[#030307]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(94,234,212,0.08),transparent_55%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(139,92,246,0.08),transparent_50%)]" />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-16 px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
            <div className="relative">
              <p className="mb-4 inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs tracking-[0.25em] text-teal-200/80 uppercase backdrop-blur-md">
                Cosmic Saju
              </p>
              <h2 className="font-grotesk text-[32px] leading-none text-white/95 uppercase sm:text-[50px] lg:text-[60px]">
                Hello! <br />
                I&apos;m Unciel
              </h2>
              <span className="script-glow absolute bottom-0 right-0 translate-x-1/4 -rotate-2 select-none whitespace-nowrap font-condiment text-[36px] sm:text-[50px] lg:text-[68px]">
                Unciel
              </span>
            </div>
            <p className="max-w-[320px] text-sm font-light leading-relaxed text-white/70 sm:text-base">
              시간과 공간을 넘어선 우주의 거울.<br />
              운명과 에너지 그리고 고요한 우주를 탐험합니다.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3: NINE COSMIC GUARDIANS */}
      <NineCosmicGuardians />
    </div>
  )
}
