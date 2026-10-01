import type { ReactNode } from 'react'
import Link from 'next/link'
import { fetchAdminSession } from '@/lib/admin'
import { AdminNav } from '@/components/admin-nav'

export async function AdminGate({ children }: { children: ReactNode }) {
  const session = await fetchAdminSession()

  return (
    <main className="cosmic-bg">
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {!session.configured ? (
          <div className="cosmic-card p-6">
            <h1 className="text-xl font-bold">관리자</h1>
            <p className="cosmic-prose mt-3 break-keep text-sm text-muted-foreground">
              Supabase 환경 변수가 없어 관리자 페이지를 열 수 없습니다.
            </p>
          </div>
        ) : !session.loggedIn ? (
          <div className="cosmic-card mx-auto max-w-lg p-6 sm:p-8">
            <h1 className="text-center text-xl font-bold">관리자 로그인</h1>
            <p className="cosmic-prose mt-3 break-keep text-center text-sm text-muted-foreground">
              관리자 페이지는 로그인한 뒤에만 열립니다. 마이페이지에서 같은 계정으로 로그인해 주세요.
            </p>
            <Link href="/mypage" className="cosmic-btn mt-6 flex justify-center">
              마이페이지로 이동
            </Link>
          </div>
        ) : session.schemaMissing ? (
          <div className="cosmic-card mx-auto max-w-lg p-6 sm:p-8">
            <h1 className="text-center text-xl font-bold">관리자 DB가 아직 없습니다</h1>
            <p className="cosmic-prose mt-3 break-keep text-center text-sm text-muted-foreground">
              Supabase에 관리자 마이그레이션을 적용한 뒤 `supabase/sql/designate_first_admin.sql`에서 로그인 이메일을 넣고 SQL Editor로 실행하세요.
            </p>
          </div>
        ) : !session.isAdmin ? (
          <div className="cosmic-card mx-auto max-w-lg p-6 sm:p-8">
            <h1 className="text-center text-xl font-bold">접근 권한이 없습니다</h1>
            <p className="cosmic-prose mt-3 break-keep text-center text-sm text-muted-foreground">
              이 계정은 관리자가 아닙니다. 일반 회원은 관리자 메뉴와 회원·주문 목록을 볼 수 없습니다.
            </p>
            <Link href="/" className="cosmic-btn-secondary mt-6 flex justify-center">
              홈으로
            </Link>
          </div>
        ) : (
          <>
            <header className="mb-6">
              <p className="cosmic-eyebrow">UNCIEL Admin</p>
              <h1 className="cosmic-title mt-2">관리자</h1>
              <p className="mt-2 break-keep text-sm text-muted-foreground">회원, 구독, 주문, 쿠폰의 실제 DB 상태를 확인합니다.</p>
            </header>
            <AdminNav />
            {children}
          </>
        )}
      </section>
    </main>
  )
}
