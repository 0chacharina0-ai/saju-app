'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function AdminCouponCreateForm() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [discountType, setDiscountType] = useState<'amount' | 'percent'>('amount')
  const [discountValue, setDiscountValue] = useState('1000')
  const [productKey, setProductKey] = useState('')
  const [maxRedemptions, setMaxRedemptions] = useState('')
  const [startsAt, setStartsAt] = useState('')
  const [endsAt, setEndsAt] = useState('')

  const handleSubmit = async () => {
    setBusy(true)
    setError('')
    try {
      const supabase = createClient()
      const { error: rpcError } = await supabase.rpc('admin_create_coupon', {
        p_name: name,
        p_code: code,
        p_discount_type: discountType,
        p_discount_value: Number(discountValue),
        p_product_key: productKey || null,
        p_max_redemptions: maxRedemptions ? Number(maxRedemptions) : null,
        p_starts_at: startsAt ? new Date(startsAt).toISOString() : null,
        p_ends_at: endsAt ? new Date(endsAt).toISOString() : null,
      })
      if (rpcError) throw rpcError
      setName('')
      setCode('')
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : '쿠폰을 만들지 못했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cosmic-card mb-6 p-5">
      <p className="mb-4 text-sm font-bold">쿠폰 발급</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="cosmic-input" placeholder="쿠폰명" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="cosmic-input" placeholder="쿠폰 코드" value={code} onChange={(e) => setCode(e.target.value)} />
        <select className="cosmic-select" value={discountType} onChange={(e) => setDiscountType(e.target.value as 'amount' | 'percent')}>
          <option value="amount">정액 할인</option>
          <option value="percent">정률 할인</option>
        </select>
        <input className="cosmic-input" type="number" min={1} placeholder="할인 값" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} />
        <select className="cosmic-select" value={productKey} onChange={(e) => setProductKey(e.target.value)}>
          <option value="">전체 상품</option>
          <option value="theme_report">테마 리포트</option>
          <option value="newyear_2027">2027 신년운세</option>
          <option value="saju_full">정밀 사주</option>
          <option value="subscription_monthly">월간 구독</option>
          <option value="subscription_annual">연간 구독</option>
        </select>
        <input className="cosmic-input" type="number" min={1} placeholder="최대 사용 수 (비우면 제한 없음)" value={maxRedemptions} onChange={(e) => setMaxRedemptions(e.target.value)} />
        <input className="cosmic-input" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} aria-label="시작일" />
        <input className="cosmic-input" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} aria-label="종료일" />
      </div>
      <button type="button" disabled={busy} onClick={() => void handleSubmit()} className="cosmic-btn mt-4">
        쿠폰 만들기
      </button>
      {error ? <p className="mt-2 text-sm text-rose-400">{error}</p> : null}
    </div>
  )
}

export function AdminCouponGrantForm({ couponId }: { couponId: string }) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')

  const handleGrant = async () => {
    setBusy(true)
    setError('')
    setOk('')
    try {
      const supabase = createClient()
      const { error: rpcError } = await supabase.rpc('admin_grant_coupon', {
        p_coupon_id: couponId,
        p_email: email,
      })
      if (rpcError) throw rpcError
      setOk('회원에게 쿠폰이 연결되었습니다.')
      setEmail('')
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : '발급에 실패했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row">
      <input className="cosmic-input flex-1" placeholder="회원 이메일" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button type="button" disabled={busy} onClick={() => void handleGrant()} className="cosmic-btn-secondary">
        이 회원에게 발급
      </button>
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      {ok ? <p className="text-sm text-emerald-400">{ok}</p> : null}
    </div>
  )
}

export function AdminCouponActiveButton({ couponId, isActive }: { couponId: string; isActive: boolean }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  return (
    <button
      type="button"
      disabled={busy}
      className="rounded-full border border-border px-3 py-1 text-xs"
      onClick={async () => {
        setBusy(true)
        try {
          const supabase = createClient()
          await supabase.rpc('admin_set_coupon_active', {
            p_coupon_id: couponId,
            p_is_active: !isActive,
          })
          router.refresh()
        } finally {
          setBusy(false)
        }
      }}
    >
      {isActive ? '비활성화' : '활성화'}
    </button>
  )
}
