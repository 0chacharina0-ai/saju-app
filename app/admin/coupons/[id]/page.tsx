import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchAdminCouponDetail, formatAdminDate, productTypeLabel } from '@/lib/admin'
import { formatWon } from '@/lib/product-catalog'
import { AdminCouponGrantForm } from '@/components/admin-coupon-forms'
import { AdminMobileList, AdminTable, AdminTableWrap, AdminTd, AdminTh } from '@/components/admin-table'
import { AdminGate } from '@/components/admin-gate'

export const dynamic = 'force-dynamic'

export default async function AdminCouponDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  let coupon: Awaited<ReturnType<typeof fetchAdminCouponDetail>> | null = null
  let error = ''
  try {
    coupon = await fetchAdminCouponDetail(id)
  } catch (e) {
    error = e instanceof Error ? e.message : '쿠폰을 불러오지 못했습니다.'
    if (error.includes('coupon not found')) notFound()
  }
  if (!coupon) {
    return (
      <AdminGate>
        <p className="text-sm text-rose-400">{error}</p>
      </AdminGate>
    )
  }

  return (
    <AdminGate>
    <div className="space-y-6">
      <p>
        <Link href="/admin/coupons" className="text-sm text-muted-foreground hover:text-foreground">
          ← 쿠폰 목록
        </Link>
      </p>
      <div className="cosmic-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">{coupon.name}</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-muted-foreground">코드</dt><dd>{coupon.code}</dd></div>
          <div><dt className="text-muted-foreground">할인</dt><dd>{coupon.discount_type === 'percent' ? `${coupon.discount_value}%` : formatWon(coupon.discount_value)}</dd></div>
          <div><dt className="text-muted-foreground">적용 상품</dt><dd>{productTypeLabel(coupon.product_key)}</dd></div>
          <div><dt className="text-muted-foreground">발급 / 사용 / 남은 수량</dt><dd>{coupon.issued_count} / {coupon.used_count} / {coupon.remaining_count == null ? '제한 없음' : coupon.remaining_count}</dd></div>
          <div><dt className="text-muted-foreground">기간</dt><dd>{formatAdminDate(coupon.starts_at)} ~ {formatAdminDate(coupon.ends_at)}</dd></div>
          <div><dt className="text-muted-foreground">상태</dt><dd>{coupon.expired ? '만료' : coupon.is_active ? '활성' : '비활성'}</dd></div>
        </dl>
      </div>

      <div className="cosmic-card p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold">회원 연결 검증</h2>
        <AdminCouponGrantForm couponId={coupon.id} />
        <AdminTableWrap>
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>회원</AdminTh>
                <AdminTh>발급</AdminTh>
                <AdminTh>연결</AdminTh>
                <AdminTh>사용</AdminTh>
                <AdminTh>주문 적용</AdminTh>
                <AdminTh>중복 사용</AdminTh>
                <AdminTh>만료</AdminTh>
              </tr>
            </thead>
            <tbody>
              {coupon.grants.map((grant) => (
                <tr key={`${grant.user_id}-${grant.granted_at}`}>
                  <AdminTd>
                    <Link href={`/admin/members/${grant.user_id}`} className="text-primary hover:underline">
                      {grant.display_name || grant.email || grant.user_id}
                    </Link>
                  </AdminTd>
                  <AdminTd>{grant.issued ? '정상 발급' : '미발급'}</AdminTd>
                  <AdminTd>{grant.email ? '회원 연결됨' : '이메일 없음'}</AdminTd>
                  <AdminTd>{grant.used ? '사용 처리됨' : '미사용'}</AdminTd>
                  <AdminTd>{grant.applied_on_order ? '주문에 적용됨' : '주문 없음'}</AdminTd>
                  <AdminTd>{grant.duplicate_use ? '중복' : '없음'}</AdminTd>
                  <AdminTd>{grant.expired ? '만료' : '유효'}</AdminTd>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        </AdminTableWrap>
        <AdminMobileList>
          {coupon.grants.map((grant) => (
            <div key={`${grant.user_id}-${grant.granted_at}`} className="rounded-xl border border-border/40 p-4 text-sm">
              <p className="font-semibold">{grant.display_name || grant.email}</p>
              <p className="mt-1">발급 {grant.issued ? '예' : '아니오'} · 사용 {grant.used ? '예' : '아니오'} · 주문 {grant.applied_on_order ? '예' : '아니오'}</p>
            </div>
          ))}
        </AdminMobileList>
        {!coupon.grants.length ? <p className="text-sm text-muted-foreground">아직 발급된 회원이 없습니다.</p> : null}
      </div>
    </div>
    </AdminGate>
  )
}
