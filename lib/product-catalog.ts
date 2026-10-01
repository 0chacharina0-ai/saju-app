/** 화면 표시가와 서버 RPC 상수는 같은 숫자를 쓴다. PG 검증 금액이 아니다. */

export const SAJU_FULL_PRODUCT_KEY = 'saju_full'
export const SAJU_FULL_LISTED_AMOUNT = 28900

export const THEME_REPORT_PRODUCT_KEY = 'theme_report'
export const THEME_REPORT_LISTED_AMOUNT = 14900
/** 활성 구독자 테마 추가 구매 정액 할인. 15%가 아니다. */
export const THEME_SUBSCRIBER_DISCOUNT_AMOUNT = 2000
export const THEME_SUBSCRIBER_AMOUNT =
  THEME_REPORT_LISTED_AMOUNT - THEME_SUBSCRIBER_DISCOUNT_AMOUNT

export const NEWYEAR_PRODUCT_KEY = 'newyear_2027'
export const NEWYEAR_LISTED_AMOUNT = 19900

export const SUBSCRIPTION_MONTHLY_KEY = 'subscription_monthly'
export const SUBSCRIPTION_ANNUAL_KEY = 'subscription_annual'
export const SUBSCRIPTION_MONTHLY_AMOUNT = 4900
export const SUBSCRIPTION_ANNUAL_AMOUNT = 49000
export const SUBSCRIPTION_MONTHLY_YEARLY_TOTAL =
  SUBSCRIPTION_MONTHLY_AMOUNT * 12
export const SUBSCRIPTION_ANNUAL_SAVINGS =
  SUBSCRIPTION_MONTHLY_YEARLY_TOTAL - SUBSCRIPTION_ANNUAL_AMOUNT
/** 구독료 절약과 연간 테마 1회 무료 가치를 더한 첫해 상당액. 단일 할인이 아니다. */
export const SUBSCRIPTION_ANNUAL_FIRST_YEAR_VALUE =
  SUBSCRIPTION_ANNUAL_SAVINGS + THEME_REPORT_LISTED_AMOUNT

export type SubscriptionPlan = 'monthly' | 'annual'

export function formatWon(amount: number) {
  return `${amount.toLocaleString('ko-KR')}원`
}
