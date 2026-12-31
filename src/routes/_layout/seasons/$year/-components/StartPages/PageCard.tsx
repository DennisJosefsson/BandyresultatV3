import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils/utils'

/** For the link around a PageCard. */
export const pageCardLink =
  'block border bg-card px-3 py-3 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring @sm/records:px-4'

type PageCardsProps = {
  /** The most cards to show side by side. */
  columns?: 3 | 4
  children: ReactNode
}

export function PageCards({ columns = 3, children }: PageCardsProps) {
  return (
    <nav
      className={cn(
        'grid grid-cols-1 gap-2 @xl/records:grid-cols-2',
        columns === 3 ? '@4xl/records:grid-cols-3' : '@4xl/records:grid-cols-4',
      )}
    >
      {children}
    </nav>
  )
}

type PageCardProps = {
  icon: LucideIcon
  title: string
  /** What the page shows. */
  text: string
}

/** The content of a link to one of the pages of a serie, the playoffs or a cup. */
export function PageCard({ icon: Icon, title, text }: PageCardProps) {
  return (
    <span className="flex items-start gap-3">
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
      <span className="min-w-0">
        <span className="block font-header text-base font-semibold">{title}</span>
        <span className="block text-sm font-normal text-muted-foreground">{text}</span>
      </span>
    </span>
  )
}

export function LinkRows({ children }: { children: ReactNode }) {
  return (
    <ul className="grid grid-cols-1 gap-2 @2xl/records:grid-cols-2 @5xl/records:grid-cols-3">
      {children}
    </ul>
  )
}

const rowLink =
  'flex items-center px-3 py-2.5 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring'

/** The two shortcuts go below the name on the narrowest screens. */
export const linkRow = {
  row: 'grid grid-cols-[minmax(0,1fr)_auto_auto] divide-x border bg-card @max-[19rem]/records:grid-cols-2',
  name: cn(
    rowLink,
    'font-semibold wrap-anywhere @max-[19rem]/records:col-span-2 @max-[19rem]/records:border-r-0 @max-[19rem]/records:border-b',
  ),
  shortcut: cn(rowLink, 'justify-center font-medium text-muted-foreground hover:text-foreground'),
}
