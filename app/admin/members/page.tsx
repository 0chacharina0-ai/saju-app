import Link from 'next/link'
import {
  birthDateLabel,
  birthTimeLabel,
  calendarLabel,
  fetchAdminMembers,
  formatAdminDate,
  genderLabel,
} from '@/lib/admin'
import { formatWon } from '@/lib/product-catalog'
import { AdminMobileList, AdminTable, AdminTableWrap, AdminTd, AdminTh } from '@/components/admin-table'
import { AdminGate } from '@/components/admin-gate'

export const dynamic = 'force-dynamic'

export default async function AdminMembersPage() {
  let members: Awaited<ReturnType<typeof fetchAdminMembers>> = []
  let error = ''
  try {
    members = await fetchAdminMembers()
  } catch (e) {
    error = e instanceof Error ? e.message : '회원 목록을 불러오지 못했습니다.'
  }

  return (
    <AdminGate>
    <div className="cosmic-card p-5 sm:p-6">
      <h2 className="mb-4 text-lg font-semibold">회원 관리</h2>
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      <AdminTableWrap>
        <AdminTable>
          <thead>
            <tr>
              <AdminTh>이름</AdminTh>
              <AdminTh>이메일</AdminTh>
              <AdminTh>가입일</AdminTh>
              <AdminTh>생년월일</AdminTh>
              <AdminTh>성별</AdminTh>
              <AdminTh>출생시간</AdminTh>
              <AdminTh>지역</AdminTh>
              <AdminTh>양력/음력</AdminTh>
              <AdminTh>구독</AdminTh>
              <AdminTh>최근 주문</AdminTh>
              <AdminTh>쿠폰</AdminTh>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <AdminTd>
                  <Link href={`/admin/members/${member.id}`} className="text-primary hover:underline">
                    {member.saju_name || member.display_name || '이름 없음'}
                  </Link>
                </AdminTd>
                <AdminTd nowrap>{member.email || '—'}</AdminTd>
                <AdminTd nowrap>{formatAdminDate(member.created_at)}</AdminTd>
                <AdminTd nowrap>{birthDateLabel(member.birth_year, member.birth_month, member.birth_day)}</AdminTd>
                <AdminTd>{genderLabel(member.gender)}</AdminTd>
                <AdminTd nowrap>{birthTimeLabel(member.birth_hour, member.birth_minute)}</AdminTd>
                <AdminTd>{member.region || '—'}</AdminTd>
                <AdminTd>{calendarLabel(member.calendar_type, member.is_leap_month)}</AdminTd>
                <AdminTd>
                  {member.subscription_live ? `활성 · ${member.subscription_plan === 'annual' ? '연간' : '월간'}` : member.subscription_status || '없음'}
                </AdminTd>
                <AdminTd>
                  {member.last_order
                    ? `${member.last_order.title} (${formatWon(member.last_order.amount)})`
                    : '없음'}
                </AdminTd>
                <AdminTd nowrap>
                  보유 {member.coupon_grant_count} · 사용 {member.coupon_used_count}
                </AdminTd>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      </AdminTableWrap>
      <AdminMobileList>
        {members.map((member) => (
          <Link key={member.id} href={`/admin/members/${member.id}`} className="block rounded-xl border border-border/40 p-4">
            <p className="font-semibold">{member.saju_name || member.display_name || '이름 없음'}</p>
            <p className="mt-1 break-all text-sm text-muted-foreground">{member.email}</p>
            <p className="mt-2 text-sm">
              {birthDateLabel(member.birth_year, member.birth_month, member.birth_day)} · {genderLabel(member.gender)} · {calendarLabel(member.calendar_type, member.is_leap_month)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {member.region || '지역 없음'} · {birthTimeLabel(member.birth_hour, member.birth_minute)}
            </p>
            <p className="mt-1 text-sm">
              구독 {member.subscription_live ? '활성' : '없음'} · 쿠폰 보유 {member.coupon_grant_count}
            </p>
          </Link>
        ))}
      </AdminMobileList>
      {!members.length && !error ? <p className="text-sm text-muted-foreground">아직 회원이 없습니다.</p> : null}
    </div>
    </AdminGate>
  )
}
