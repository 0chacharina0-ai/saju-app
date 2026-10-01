'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, CreditCard, Receipt, Ticket } from 'lucide-react'

const ITEMS = [
  { href: '/admin', label: '대시보드', icon: LayoutDashboard },
  { href: '/admin/members', label: '회원 관리', icon: Users },
  { href: '/admin/subscriptions', label: '구독 관리', icon: CreditCard },
  { href: '/admin/orders', label: '주문/결제 관리', icon: Receipt },
  { href: '/admin/coupons', label: '쿠폰 관리', icon: Ticket },
]

export function AdminNav() {
  const pathname = usePathname()
  return (
    <nav className="mb-8 flex gap-2 overflow-x-auto pb-1">
      {ITEMS.map((item) => {
        const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-sm transition-colors ${
              active
                ? 'border-primary bg-primary/15 text-primary'
                : 'border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
