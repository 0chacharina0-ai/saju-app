import Link from 'next/link'
import { fetchAdminCoupons, formatAdminDate, productTypeLabel } from '@/lib/admin'
import { formatWon } from '@/lib/product-catalog'
import { AdminCouponActiveButton, AdminCouponCreateForm } from '@/components/admin-coupon-forms'
import { AdminMobileList, AdminTable, AdminTableWrap, AdminTd, AdminTh } from '@/components/admin-table'
import { AdminGate } from '@/components/admin-gate'

export const dynamic = 'force-dynamic'

function discountLabel(type: string, value: number) {
  if (type === 'percent') return `${value}%`
  return formatWon(value)
}

export default async function AdminCouponsPage() {
  let coupons: Awaited<ReturnType<typeof fetchAdminCoupons>> = []
  let error = ''
  try {
    coupons = await fetchAdminCoupons()
  } catch (e) {
    error = e instanceof Error ? e.message : '쿠폰 목록을 불러오지 못했습니다.'
  }

  return (
    <AdminGate>
    <div>
      <AdminCouponCreateForm />
      <div className="cosmic-card p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold">쿠폰 관리</h2>
        {error ? <p className="text-sm text-rose-400">{error}</p> : null}
        <AdminTableWrap>
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>쿠폰명</AdminTh>
                <AdminTh>코드</AdminTh>
                <AdminTh>할인</AdminTh>
                <AdminTh>적용 상품</AdminTh>
                <AdminTh>발급</AdminTh>
                <AdminTh>사용</AdminTh>
                <AdminTh>남은 수량</AdminTh>
                <AdminTh>시작</AdminTh>
                <AdminTh>종료</AdminTh>
                <AdminTh>상태</AdminTh>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id}>
                  <AdminTd>
                    <Link href={`/admin/coupons/${coupon.id}`} className="text-primary hover:underline">
                      {coupon.name}
                    </Link>
                  </AdminTd>
                  <AdminTd nowrap>{coupon.code}</AdminTd>
                  <AdminTd nowrap>{coupon.discount_type === 'percent' ? '정률' : '정액'} {discountLabel(coupon.discount_type, coupon.discount_value)}</AdminTd>
                  <AdminTd>{productTypeLabel(coupon.product_key)}</AdminTd>
                  <AdminTd>{coupon.issued_count}</AdminTd>
                  <AdminTd>{coupon.used_count}</AdminTd>
                  <AdminTd>{coupon.remaining_count == null ? '제한 없음' : coupon.remaining_count}</AdminTd>
                  <AdminTd nowrap>{formatAdminDate(coupon.starts_at)}</AdminTd>
                  <AdminTd nowrap>{formatAdminDate(coupon.ends_at)}</AdminTd>
                  <AdminTd>
                    <div className="flex items-center gap-2">
                      <span>{coupon.expired ? '만료' : coupon.is_active ? '활성' : '비활성'}</span>
                      <AdminCouponActiveButton couponId={coupon.id} isActive={coupon.is_active} />
                    </div>
                  </AdminTd>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        </AdminTableWrap>
        <AdminMobileList>
          {coupons.map((coupon) => (
            <Link key={coupon.id} href={`/admin/coupons/${coupon.id}`} className="block rounded-xl border border-border/40 p-4">
              <p className="font-semibold">{coupon.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{coupon.code}</p>
              <p className="mt-1 text-sm">발급 {coupon.issued_count} · 사용 {coupon.used_count} · {coupon.expired ? '만료' : coupon.is_active ? '활성' : '비활성'}</p>
            </Link>
          ))}
        </AdminMobileList>
        {!coupons.length && !error ? <p className="text-sm text-muted-foreground">아직 쿠폰이 없습니다. 위에서 발급할 수 있습니다.</p> : null}
      </div>
    </div>
    </AdminGate>
  )
}
