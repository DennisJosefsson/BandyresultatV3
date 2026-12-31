import type { ReactNode } from 'react'
import { useState } from 'react'
import { cn } from '@/lib/utils/utils'
import { segmentActive, segmentGroup, segmentItem } from '@/components/Common/Tables/segmentStyles'

type PlayedAndUpcomingProps<T> = {
  played: Array<T>
  upcoming: Array<T>
  /** Shows one of the lists. It is not wide when they are side by side. */
  children: (list: Array<T>, wide: boolean) => ReactNode
}

/**
 * Side by side on wide screens. On narrow ones they take turns, so that the
 * upcoming games are not a whole season of results further down.
 * Needs a parent with `@container/records`.
 */
export function PlayedAndUpcoming<T>({ played, upcoming, children }: PlayedAndUpcomingProps<T>) {
  const [view, setView] = useState<'played' | 'upcoming'>('played')

  if (upcoming.length === 0) return children(played, true)

  if (played.length === 0) {
    return (
      <section>
        <h2 className={heading}>Kommande</h2>
        {children(upcoming, true)}
      </section>
    )
  }

  const lists = [
    { key: 'played', title: 'Spelade', list: played },
    { key: 'upcoming', title: 'Kommande', list: upcoming },
  ] as const

  return (
    <div>
      <div className={cn(segmentGroup, 'mb-6 @3xl/records:hidden')}>
        {lists.map(({ key, title }) => (
          <button
            key={key}
            type="button"
            aria-pressed={view === key}
            onClick={() => setView(key)}
            className={cn(segmentItem, view === key && segmentActive)}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 items-start gap-6 @3xl/records:grid-cols-2">
        {lists.map(({ key, title, list }) => (
          <section key={key} className={cn('min-w-0', view !== key && 'hidden @3xl/records:block')}>
            <h2 className={cn(heading, 'hidden @3xl/records:block')}>{title}</h2>
            {children(list, false)}
          </section>
        ))}
      </div>
    </div>
  )
}

const heading = 'mb-4 font-header text-lg font-semibold'
