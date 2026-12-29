import type { ReactNode } from 'react'
import { cn } from '@/lib/utils/utils'

type RecordPageProps = {
  title: string
  /** Buttons next to the title. */
  actions?: ReactNode
  children: ReactNode
}

export function RecordPage({ title, actions, children }: RecordPageProps) {
  return (
    <div className="flex max-w-7xl flex-col gap-10 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-header text-2xl font-semibold tracking-tight @3xl/records:text-3xl">
          {title}
        </h1>
        {actions ? <div className="flex gap-2">{actions}</div> : null}
      </div>
      {children}
    </div>
  )
}

type RecordSectionProps = {
  title?: string
  /** The most lists to show side by side. */
  columns?: 2 | 3
  children: ReactNode
}

export function RecordSection({ title, columns = 3, children }: RecordSectionProps) {
  return (
    <section className="flex flex-col gap-4">
      {title ? (
        <h2 className="font-header text-lg font-semibold @3xl/records:text-xl">{title}</h2>
      ) : null}
      <div
        className={cn(
          'grid grid-cols-1 items-start gap-x-6 gap-y-8 @2xl/records:grid-cols-2',
          columns === 3 && '@5xl/records:grid-cols-3',
        )}
      >
        {children}
      </div>
    </section>
  )
}
