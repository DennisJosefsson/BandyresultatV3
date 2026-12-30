import type { ReactNode } from 'react'
import { cn } from '@/lib/utils/utils'
import { segmentActive } from '@/components/Common/Tables/segmentStyles'

type CountyListProps = {
  counties: Array<{ county: string; count: number }>
  /** All teams are shown when no county is chosen. */
  chosen: Array<string>
  onChange: (counties: Array<string>) => void
}

const CountyList = ({ counties, chosen, onChange }: CountyListProps) => {
  return (
    <section>
      <h2 className="mb-3 font-header text-lg font-semibold">Län</h2>
      <div className="flex flex-wrap gap-2">
        <CountyButton isChosen={chosen.length === 0} onClick={() => onChange([])}>
          Alla
        </CountyButton>
        {counties.map(({ county, count }) => {
          const isChosen = chosen.includes(county)
          return (
            <CountyButton
              key={county}
              isChosen={isChosen}
              onClick={() =>
                onChange(isChosen ? chosen.filter((name) => name !== county) : [...chosen, county])
              }
            >
              {county} <span className="font-normal tabular-nums">{count}</span>
            </CountyButton>
          )
        })}
      </div>
    </section>
  )
}

type CountyButtonProps = {
  isChosen: boolean
  onClick: () => void
  children: ReactNode
}

function CountyButton({ isChosen, onClick, children }: CountyButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isChosen}
      onClick={onClick}
      className={cn(
        'border bg-card px-3 py-1.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring',
        isChosen ? segmentActive : 'hover:bg-muted',
      )}
    >
      {children}
    </button>
  )
}

export default CountyList
