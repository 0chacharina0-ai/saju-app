import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  accessSourceLabel,
  birthDateLabel,
  birthTimeLabel,
  calendarLabel,
  fetchAdminMemberDetail,
  formatAdminDate,
  genderLabel,
  orderStatusLabel,
  productTypeLabel,
} from '@/lib/admin'
import { formatWon } from '@/lib/product-catalog'
import { AdminMobileList, AdminTable, AdminTableWrap, AdminTd, AdminTh } from '@/components/admin-table'
import { AdminGate } from '@/components/admin-gate'

export const dynamic = 'force-dynamic'

export default async function AdminMemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  let member: Awaited<ReturnType<typeof fetchAdminMemberDetail>> | null = null
  let error = ''
  try {
    member = await fetchAdminMemberDetail(id)
  } catch (e) {
    error = e instanceof Error ? e.message : '회원 정보를 불러오지 못했습니다.'
    if (error.includes('member not found')) notFound()
  }
  if (!member) {
    return (
      <AdminGate>
        <p className="text-sm text-rose-400">{error}</p>
      </AdminGate>
    )
  }

  const saju = member.saju
  const sub = member.subscription
  const themeCreditUsed = Boolean(sub?.theme_credit_used) || (sub?.plan === 'annual' && (sub?.theme_credit_remaining ?? 1) === 0)

  return (
    <AdminGate>
    <div className="space-y-6">
      <p>
        <Link href="/admin/members" className="text-sm text-muted-foreground hover:text-foreground">
          ← 회원 목록
        </Link>
      </p>
      <div className="cosmic-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">기본 회원 정보</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-muted-foreground">이름</dt><dd>{saju?.name || member.display_name || '—'}</dd></div>
          <div><dt className="text-muted-foreground">이메일</dt><dd className="break-all">{member.email || '—'}</dd></div>
          <div><dt className="text-muted-foreground">가입일</dt><dd>{formatAdminDate(member.created_at)}</dd></div>
          <div><dt className="text-muted-foreground">로그인 방식</dt><dd>{member.provider === 'kakao' ? '카카오' : '이메일'}</dd></div>
          <div><dt className="text-muted-foreground">생년월일</dt><dd>{saju ? birthDateLabel(saju.birth_year, saju.birth_month, saju.birth_day) : '—'}</dd></div>
          <div><dt className="text-muted-foreground">양력/음력</dt><dd>{saju ? calendarLabel(saju.calendar_type, saju.is_leap_month) : '—'}</dd></div>
          <div><dt className="text-muted-foreground">성별</dt><dd>{saju ? genderLabel(saju.gender) : '—'}</dd></div>
          <div><dt className="text-muted-foreground">출생시간</dt><dd>{saju ? birthTimeLabel(saju.birth_hour, saju.birth_minute) : '—'}</dd></div>
          <div><dt className="text-muted-foreground">지역</dt><dd>{saju?.region || '—'}</dd></div>
        </dl>
      </div>

      <div className="cosmic-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">구독 상태</h2>
        {sub ? (
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-muted-foreground">플랜</dt><dd>{sub.plan === 'annual' ? '연간' : '월간'}</dd></div>
            <div><dt className="text-muted-foreground">상태</dt><dd>{sub.live ? '활성' : sub.status}</dd></div>
            <div><dt className="text-muted-foreground">시작일</dt><dd>{formatAdminDate(sub.current_period_start)}</dd></div>
            <div><dt className="text-muted-foreground">종료일</dt><dd>{formatAdminDate(sub.current_period_end)}</dd></div>
            <div><dt className="text-muted-foreground">연간 무료 테마</dt><dd>{sub.plan === 'annual' ? (themeCreditUsed ? '사용함' : `남음 ${sub.theme_credit_remaining}`) : '해당 없음'}</dd></div>
          </dl>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">구독 기록이 없습니다.</p>
        )}
      </div>

      <div className="cosmic-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">주문 · 구매 상품</h2>
        <AdminTableWrap>
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>상품</AdminTh>
                <AdminTh>유형</AdminTh>
                <AdminTh>금액</AdminTh>
                <AdminTh>상태</AdminTh>
                <AdminTh>쿠폰</AdminTh>
                <AdminTh>주문일</AdminTh>
              </tr>
            </thead>
            <tbody>
              {member.orders.map((order) => (
                <tr key={order.id}>
                  <AdminTd>{order.title}</AdminTd>
                  <AdminTd>{productTypeLabel(order.product_key)}</AdminTd>
                  <AdminTd nowrap>{formatWon(order.amount)}</AdminTd>
                  <AdminTd>{orderStatusLabel(order.status, order.refunded_at)}</AdminTd>
                  <AdminTd>{order.coupon_code || '없음'}</AdminTd>
                  <AdminTd nowrap>{formatAdminDate(order.created_at)}</AdminTd>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        </AdminTableWrap>
        <AdminMobileList>
          {member.orders.map((order) => (
            <div key={order.id} className="rounded-xl border border-border/40 p-4 text-sm">
              <p className="font-semibold">{order.title}</p>
              <p className="mt-1">{formatWon(order.amount)} · {orderStatusLabel(order.status, order.refunded_at)}</p>
              <p className="mt-1 text-muted-foreground">{accessSourceLabel(order.access_source)}</p>
            </div>
          ))}
        </AdminMobileList>
        {!member.orders.length ? <p className="mt-3 text-sm text-muted-foreground">주문 내역이 없습니다.</p> : null}
      </div>

      <div className="cosmic-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">쿠폰 발급 · 사용</h2>
        <AdminTableWrap>
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>쿠폰</AdminTh>
                <AdminTh>코드</AdminTh>
                <AdminTh>발급</AdminTh>
                <AdminTh>사용</AdminTh>
                <AdminTh>주문 적용</AdminTh>
                <AdminTh>만료</AdminTh>
              </tr>
            </thead>
            <tbody>
              {member.coupon_grants.map((grant) => (
                <tr key={grant.id}>
                  <AdminTd>
                    <Link href={`/admin/coupons/${grant.coupon_id}`} className="text-primary hover:underline">{grant.name}</Link>
                  </AdminTd>
                  <AdminTd nowrap>{grant.code}</AdminTd>
                  <AdminTd nowrap>{formatAdminDate(grant.granted_at)}</AdminTd>
                  <AdminTd>{grant.used ? '사용됨' : '미사용'}</AdminTd>
                  <AdminTd>{grant.order_id ? '주문에 연결됨' : '아직 없음'}</AdminTd>
                  <AdminTd>{grant.expired ? '만료' : grant.is_active ? '유효' : '비활성'}</AdminTd>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        </AdminTableWrap>
        <AdminMobileList>
          {member.coupon_grants.map((grant) => (
            <div key={grant.id} className="rounded-xl border border-border/40 p-4 text-sm">
              <p className="font-semibold">{grant.name} ({grant.code})</p>
              <p className="mt-1">{grant.used ? '사용됨' : '미사용'} · {grant.expired ? '만료' : '유효'}</p>
            </div>
          ))}
        </AdminMobileList>
        {!member.coupon_grants.length ? <p className="mt-3 text-sm text-muted-foreground">연결된 쿠폰이 없습니다.</p> : null}
      </div>
    </div>
    </AdminGate>
  )
}
