import Link from 'next/link'
import { fetchAdminSubscriptions, formatAdminDate } from '@/lib/admin'
import { formatWon } from '@/lib/product-catalog'
import { AdminMobileList, AdminTable, AdminTableWrap, AdminTd, AdminTh } from '@/components/admin-table'
import { AdminGate } from '@/components/admin-gate'

export const dynamic = 'force-dynamic'

export default async function AdminSubscriptionsPage() {
  let rows: Awaited<ReturnType<typeof fetchAdminSubscriptions>> = []
  let error = ''
  try {
    rows = await fetchAdminSubscriptions()
  } catch (e) {
    error = e instanceof Error ? e.message : '구독 목록을 불러오지 못했습니다.'
  }

  return (
    <AdminGate>
    <div className="cosmic-card p-5 sm:p-6">
      <h2 className="mb-4 text-lg font-semibold">구독 관리</h2>
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      <AdminTableWrap>
        <AdminTable>
          <thead>
            <tr>
              <AdminTh>회원</AdminTh>
              <AdminTh>플랜</AdminTh>
              <AdminTh>상태</AdminTh>
              <AdminTh>시작일</AdminTh>
              <AdminTh>종료일</AdminTh>
              <AdminTh>무료 테마</AdminTh>
              <AdminTh>관련 주문</AdminTh>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <AdminTd>
                  <Link href={`/admin/members/${row.user_id}`} className="text-primary hover:underline">
                    {row.display_name || row.email || row.user_id}
                  </Link>
                </AdminTd>
                <AdminTd>{row.plan === 'annual' ? '연간' : '월간'}</AdminTd>
                <AdminTd>{row.live ? '활성' : row.status}</AdminTd>
                <AdminTd nowrap>{formatAdminDate(row.current_period_start)}</AdminTd>
                <AdminTd nowrap>{formatAdminDate(row.current_period_end)}</AdminTd>
                <AdminTd>
                  {row.plan === 'annual'
                    ? row.theme_credit_used
                      ? '사용함'
                      : `남음 ${row.theme_credit_remaining}`
                    : '해당 없음'}
                </AdminTd>
                <AdminTd>
                  {row.orders.length
                    ? row.orders.map((order) => `${order.title} ${formatWon(order.amount)}`).join(' / ')
                    : '없음'}
                </AdminTd>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      </AdminTableWrap>
      <AdminMobileList>
        {rows.map((row) => (
          <div key={row.id} className="rounded-xl border border-border/40 p-4 text-sm">
            <p className="font-semibold">{row.display_name || row.email}</p>
            <p className="mt-1">{row.plan === 'annual' ? '연간' : '월간'} · {row.live ? '활성' : row.status}</p>
            <p className="mt-1 text-muted-foreground">{formatAdminDate(row.current_period_start)} ~ {formatAdminDate(row.current_period_end)}</p>
          </div>
        ))}
      </AdminMobileList>
      {!rows.length && !error ? <p className="text-sm text-muted-foreground">구독 기록이 없습니다.</p> : null}
    </div>
    </AdminGate>
  )
}
