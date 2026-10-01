import { SubscriptionPage } from '@/components/subscription-page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '운시엘 구독 | 매달 내 사주에 맞춘 흐름과 타이밍',
  description:
    '운시엘 월간 4,900원 연간 49,000원. 매달 내 사주를 기준으로 이번 달의 흐름과 중요한 타이밍을 확인하는 구독 서비스입니다.',
}

export default function SubscriptionRoute() {
  return <SubscriptionPage />
}
