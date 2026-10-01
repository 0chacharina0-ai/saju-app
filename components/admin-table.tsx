import type { ReactNode } from 'react'

export function AdminTableWrap({ children }: { children: ReactNode }) {
  return <div className="hidden overflow-x-auto lg:block">{children}</div>
}

export function AdminTable({ children }: { children: ReactNode }) {
  return <table className="w-full min-w-[52rem] text-left text-sm">{children}</table>
}

export function AdminTh({ children }: { children: ReactNode }) {
  return <th className="whitespace-nowrap border-b border-border pb-3 pr-4 font-medium text-muted-foreground">{children}</th>
}

export function AdminTd({ children, nowrap }: { children: ReactNode; nowrap?: boolean }) {
  return <td className={`border-b border-border/50 py-3 pr-4 ${nowrap ? 'whitespace-nowrap' : 'break-keep'}`}>{children}</td>
}

export function AdminMobileList({ children }: { children: ReactNode }) {
  return <div className="space-y-3 lg:hidden">{children}</div>
}
