import { cn } from '@/lib/utils/utils'

export type Outcome = 'home' | 'draw' | 'away'

const outcomeColors: Record<Outcome, string> = {
  home: 'bg-stat-home',
  draw: 'bg-stat-draw',
  away: 'bg-stat-away',
}

type ShareBarProps = {
  parts: Array<{ outcome: Outcome; value: number | null }>
  /** The value of a full bar. Without it, the parts fill the bar. */
  max?: number
  className?: string
}

/** Hidden from screen readers, so always show the values next to it. */
export function ShareBar({ parts, max, className }: ShareBarProps) {
  const total = parts.reduce((sum, part) => sum + (part.value ?? 0), 0)
  if (total === 0) return null

  return (
    <div aria-hidden className="w-full">
      <div
        className={cn('flex h-2 gap-0.5', className)}
        style={{ width: `${max ? (total / max) * 100 : 100}%` }}
      >
        {parts.map((part) =>
          part.value ? (
            <div
              key={part.outcome}
              className={outcomeColors[part.outcome]}
              style={{ flex: `${part.value} 1 0%` }}
            />
          ) : null,
        )}
      </div>
    </div>
  )
}

export function OutcomeSwatch({ outcome }: { outcome: Outcome }) {
  return (
    <span aria-hidden className={cn('inline-block size-2.5 shrink-0', outcomeColors[outcome])} />
  )
}
