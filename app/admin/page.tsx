import { Users, CreditCard, Receipt, Ticket } from 'lucide-react'
import { fetchAdminOverview, fetchAdminOrders, formatAdminDate, orderStatusLabel, accessSourceLabel } from '@/lib/admin'
import { formatWon } from '@/lib/product-catalog'
import { AdminMobileList, AdminTable, AdminTableWrap, AdminTd, AdminTh } from '@/components/admin-table'
import { AdminGate } from '@/components/admin-gate'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  let overview = {
    member_count: 0,
    live_subscription_count: 0,
    order_count: 0,
    revenue_amount: 0,
    test_order_count: 0,
    coupon_count: 0,
  }
  let orders: Awaited<ReturnType<typeof fetchAdminOrders>> = []
  let error = ''
  try {
    overview = await fetchAdminOverview()
    orders = (await fetchAdminOrders()).slice(0, 8)
  } catch (e) {
    error = e instanceof Error ? e.message : '대시보드를 불러오지 못했습니다.'
  }

  const cards = [
    { label: '회원 수', value: overview.member_count.toLocaleString(), icon: Users },
    { label: '활성 구독', value: overview.live_subscription_count.toLocaleString(), icon: CreditCard },
    { label: '주문 수', value: overview.order_count.toLocaleString(), icon: Receipt },
    { label: '쿠폰 수', value: overview.coupon_count.toLocaleString(), icon: Ticket },
  ]

  return (
    <AdminGate>
    <div>
      {error ? <p className="mb-4 text-sm text-rose-400">{error}</p> : null}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="cosmic-card p-5">
              <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                <Icon className="size-4" />
                <span className="text-xs font-medium">{card.label}</span>
              </div>
              <p className="text-2xl font-bold">{card.value}</p>
            </div>
          )
        })}
      </div>
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <div className="cosmic-card p-5">
          <p className="text-xs text-muted-foreground">주문 합계 금액</p>
          <p className="mt-2 text-xl font-bold text-primary">{formatWon(overview.revenue_amount)}</p>
        </div>
        <div className="cosmic-card p-5">
          <p className="text-xs text-muted-foreground">테스트 결제 주문</p>
          <p className="mt-2 text-xl font-bold">{overview.test_order_count.toLocaleString()}건</p>
        </div>
      </div>
      <div className="cosmic-card p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold">최근 주문</h2>
        <AdminTableWrap>
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>회원</AdminTh>
                <AdminTh>상품</AdminTh>
                <AdminTh>금액</AdminTh>
                <AdminTh>상태</AdminTh>
                <AdminTh>구분</AdminTh>
                <AdminTh>주문일</AdminTh>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <AdminTd>{order.display_name || order.email || '—'}</AdminTd>
                  <AdminTd>{order.title}</AdminTd>
                  <AdminTd nowrap>{formatWon(order.amount)}</AdminTd>
                  <AdminTd>{orderStatusLabel(order.status, order.refunded_at)}</AdminTd>
                  <AdminTd>{accessSourceLabel(order.access_source)}</AdminTd>
                  <AdminTd nowrap>{formatAdminDate(order.created_at)}</AdminTd>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        </AdminTableWrap>
        <AdminMobileList>
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border border-border/40 p-4">
              <p className="font-semibold">{order.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{order.display_name || order.email}</p>
              <p className="mt-2 text-sm">{formatWon(order.amount)} · {orderStatusLabel(order.status, order.refunded_at)}</p>
              <p className="mt-1 text-xs text-muted-foreground">{accessSourceLabel(order.access_source)} · {formatAdminDate(order.created_at)}</p>
            </div>
          ))}
        </AdminMobileList>
        {!orders.length && !error ? <p className="text-sm text-muted-foreground">아직 주문이 없습니다.</p> : null}
      </div>
    </div>
    </AdminGate>
  )
}
