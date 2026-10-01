import Link from 'next/link'
import {
  accessSourceLabel,
  fetchAdminOrders,
  formatAdminDate,
  orderStatusLabel,
  productTypeLabel,
} from '@/lib/admin'
import { formatWon } from '@/lib/product-catalog'
import { AdminMobileList, AdminTable, AdminTableWrap, AdminTd, AdminTh } from '@/components/admin-table'
import { AdminGate } from '@/components/admin-gate'

export const dynamic = 'force-dynamic'

export default async function AdminOrdersPage() {
  let orders: Awaited<ReturnType<typeof fetchAdminOrders>> = []
  let error = ''
  try {
    orders = await fetchAdminOrders()
  } catch (e) {
    error = e instanceof Error ? e.message : '주문 목록을 불러오지 못했습니다.'
  }

  return (
    <AdminGate>
    <div className="cosmic-card p-5 sm:p-6">
      <h2 className="mb-4 text-lg font-semibold">주문/결제 관리</h2>
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      <AdminTableWrap>
        <AdminTable>
          <thead>
            <tr>
              <AdminTh>회원</AdminTh>
              <AdminTh>상품명</AdminTh>
              <AdminTh>유형</AdminTh>
              <AdminTh>주문금액</AdminTh>
              <AdminTh>할인</AdminTh>
              <AdminTh>상태</AdminTh>
              <AdminTh>환불</AdminTh>
              <AdminTh>쿠폰</AdminTh>
              <AdminTh>구분</AdminTh>
              <AdminTh>주문일</AdminTh>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <AdminTd>
                  {order.user_id ? (
                    <Link href={`/admin/members/${order.user_id}`} className="text-primary hover:underline">
                      {order.display_name || order.email || '회원'}
                    </Link>
                  ) : (
                    order.email || '—'
                  )}
                </AdminTd>
                <AdminTd>{order.title}</AdminTd>
                <AdminTd>{productTypeLabel(order.product_key)}</AdminTd>
                <AdminTd nowrap>{formatWon(order.amount)}</AdminTd>
                <AdminTd nowrap>{formatWon(order.discount_amount || 0)}</AdminTd>
                <AdminTd>{orderStatusLabel(order.status, order.refunded_at)}</AdminTd>
                <AdminTd>{order.refunded_at ? formatAdminDate(order.refunded_at) : '없음'}</AdminTd>
                <AdminTd>{order.coupon_applied || order.coupon_code ? order.coupon_code || '적용됨' : '없음'}</AdminTd>
                <AdminTd>{accessSourceLabel(order.access_source)}</AdminTd>
                <AdminTd nowrap>{formatAdminDate(order.created_at)}</AdminTd>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      </AdminTableWrap>
      <AdminMobileList>
        {orders.map((order) => (
          <div key={order.id} className="rounded-xl border border-border/40 p-4 text-sm">
            <p className="font-semibold">{order.title}</p>
            <p className="mt-1">{order.display_name || order.email}</p>
            <p className="mt-1">{formatWon(order.amount)} · {orderStatusLabel(order.status, order.refunded_at)}</p>
            <p className="mt-1 text-muted-foreground">{accessSourceLabel(order.access_source)} · {formatAdminDate(order.created_at)}</p>
          </div>
        ))}
      </AdminMobileList>
      {!orders.length && !error ? <p className="text-sm text-muted-foreground">주문 내역이 없습니다.</p> : null}
    </div>
    </AdminGate>
  )
}
