import type { Outcome } from '@/components/Common/Records/ShareBar'
import { OutcomeSwatch, ShareBar } from '@/components/Common/Records/ShareBar'

export type StatPart = {
  outcome: Outcome
  label: string
  value: number | null
  /** The value as a share or an average. */
  detail: string
}

export type DivisionRow = {
  name: string
  /** The parts of the bar, and the first columns. */
  parts: Array<{ outcome: Outcome; value: number | null }>
  /** A last column, for a value that is not in the bar. */
  total?: number | null
}

type StatPanelProps = {
  title: string
  total: string
  totalDetail?: string
  parts: Array<StatPart>
  divisions: {
    caption: string
    /** The headings of the columns after the division's name. */
    columns: Array<string>
    rows: Array<DivisionRow>
    /** The value of a full bar. */
    max: number
    format: (value: number | null) => string
  } | null
}

export function StatPanel({ title, total, totalDetail, parts, divisions }: StatPanelProps) {
  const hasParts = parts.some((part) => part.value !== null)

  return (
    <div className="min-w-0">
      <h2 className="mb-2 font-header text-lg font-semibold @3xl/records:text-xl">{title}</h2>
      <div className="border bg-card p-3 @sm/records:p-4">
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-header text-3xl font-semibold">{total}</span>
          {totalDetail ? (
            <span className="text-sm font-normal text-muted-foreground">{totalDetail}</span>
          ) : null}
        </p>
        {hasParts ? (
          <>
            <ShareBar parts={parts} className="mt-3 h-3" />
            <dl className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-3">
              {parts.map((part) => (
                <div key={part.outcome}>
                  <dt className="flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
                    <OutcomeSwatch outcome={part.outcome} />
                    {part.label}
                  </dt>
                  <dd className="mt-1 font-semibold tabular-nums">{formatCount(part.value)}</dd>
                  <dd className="text-xs font-normal text-muted-foreground">{part.detail}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : null}
        {divisions ? <Divisions {...divisions} /> : null}
      </div>
    </div>
  )
}

function Divisions({
  caption,
  columns,
  rows,
  max,
  format,
}: NonNullable<StatPanelProps['divisions']>) {
  return (
    <table className="mt-5 w-full border-t text-sm">
      <thead>
        <tr className="text-xs text-muted-foreground">
          <th scope="col" className="pt-4 text-left font-normal">
            {caption}
          </th>
          {columns.map((column) => (
            <th key={column} scope="col" className="w-14 pt-4 pl-2 text-right font-normal">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      {rows.map((row) => (
        <tbody key={row.name}>
          <tr>
            <th scope="row" className="pt-3 text-left align-bottom font-semibold">
              {row.name}
            </th>
            {row.parts.map((part) => (
              <td key={part.outcome} className="pt-3 pl-2 text-right align-bottom tabular-nums">
                {format(part.value)}
              </td>
            ))}
            {row.total === undefined ? null : (
              <td className="pt-3 pl-2 text-right align-bottom font-semibold tabular-nums">
                {format(row.total)}
              </td>
            )}
          </tr>
          <tr aria-hidden>
            <td colSpan={columns.length + 1} className="pt-1.5">
              <ShareBar parts={row.parts} max={max} />
            </td>
          </tr>
        </tbody>
      ))}
    </table>
  )
}

export function formatCount(value: number | null) {
  return (value ?? 0).toLocaleString('sv-SE')
}
