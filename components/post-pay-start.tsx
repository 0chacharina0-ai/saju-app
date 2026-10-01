'use client'

import { Sparkles, ArrowRight, PartyPopper } from 'lucide-react'
import { motion } from 'framer-motion'

export function PostPayStart({ onStart }: { onStart: () => void }) {
  return (
    <section id="post-pay-start" className="relative mx-auto max-w-2xl scroll-mt-20 px-5 py-20 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass rounded-3xl p-8 text-center sm:p-12"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10"
        >
          <PartyPopper className="size-8 text-emerald-400" />
        </motion.div>

        <h2 className="mb-3 text-2xl font-bold sm:text-3xl">결제가 완료되었어요!</h2>
        <div className="mx-auto mb-6 max-w-md space-y-2 text-base leading-[1.85] text-muted-foreground">
          <p className="break-keep">이제 본격적인 정밀 분석을 시작합니다.</p>
          <p className="break-keep">먼저 7가지 질문에 답해주세요.</p>
          <p className="break-keep">답변을 사주 분석과 함께 살펴보면 당신에게 더 잘 맞는 심층 보고서를 만들 수 있습니다.</p>
        </div>

        <div className="mb-8 rounded-2xl border border-primary/25 bg-primary/5 px-4 py-6 text-left sm:px-6 sm:py-7">
          <p className="text-lg font-bold leading-snug text-primary sm:text-xl">7가지 질문을 시작하기 전에</p>
          <div className="mt-4 space-y-4 text-base leading-[1.85] text-muted-foreground">
            <p className="break-keep">운시엘은 생년월일만 보고 사주를 해석하지 않습니다.</p>
            <p className="break-keep">사주에서 보이는 성향이 실제 나의 모습과 어떻게 맞아떨어지는지도 함께 살펴봅니다.</p>
            <p className="break-keep">
              그래서 사람들과 어울리는 방식, 생각하고 결정하는 방식, 스트레스를 풀고 회복하는 방식 등을 묻습니다.
            </p>
            <p className="break-keep">이 질문들은 성격을 테스트하기 위한 것이 아닙니다.</p>
          </div>
          <p className="mt-5 break-keep rounded-xl border border-primary/30 bg-primary/10 px-3 py-3.5 text-base font-semibold leading-[1.8] text-foreground sm:px-4 sm:text-lg">
            사주에서 보이는 나와 실제 나를 함께 살펴보고 나에게 맞는 사주 해석을 찾기 위한 과정입니다.
          </p>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="group inline-flex items-center gap-2 rounded-full bg-primary px-10 py-5 text-lg font-bold text-primary-foreground transition-all hover:bg-primary/80 hover:shadow-lg"
        >
          <Sparkles className="size-5" />
          네, 정밀 분석 시작하기
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
        </button>

        <p className="mt-4 text-sm text-muted-foreground/60">약 2분 정도 소요됩니다. 편안한 마음으로 답변해주세요.</p>
      </motion.div>
    </section>
  )
}
