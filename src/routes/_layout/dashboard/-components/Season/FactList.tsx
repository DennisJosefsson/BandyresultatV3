import type { ReactNode } from 'react'

/** Labels to the left and values to the right, one fact on each line. */
const FactList = ({ facts }: { facts: Array<{ label: string; value: ReactNode }> }) => {
  return (
    <dl className="divide-y border-t text-sm">
      {facts.map(({ label, value }) => (
        <div key={label} className="flex flex-row justify-between gap-6 py-2">
          <dt className="shrink-0 text-muted-foreground">{label}</dt>
          <dd className="text-right wrap-anywhere">
            {value || <span className="text-muted-foreground">–</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default FactList
