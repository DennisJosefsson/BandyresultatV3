import { useState } from 'react'
import type { GameItem } from '@/components/Common/Games/GameCard'
import { GameCards } from '@/components/Common/Games/GameCards'
import { Datum } from '@/components/Common/Date'

type MatchDayProps = {
  /** Such as "I dag". The date takes its place when there is none. */
  label: string | null
  date: string
  main: Array<GameItem>
  other: Array<GameItem>
}

export function MatchDay({ label, date, main, other }: MatchDayProps) {
  const [showAll, setShowAll] = useState(false)

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
        <h2 className="font-header text-xl font-semibold @3xl/records:text-2xl">
          {label ?? <Datum>{date}</Datum>}
        </h2>
        {label ? <Datum className="text-sm font-normal text-muted-foreground">{date}</Datum> : null}
      </div>
      <GameCards games={showAll ? [...main, ...other] : main} showDate={false} />
      {other.length > 0 ? (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}
          className="mt-2 w-full border bg-card px-3 py-2.5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          {showAll ? 'Visa färre matcher' : `Visa ${other.length} matcher i lägre serier`}
        </button>
      ) : null}
    </section>
  )
}
