import type { LeagueTableRow } from './leagueTableSort'
import { LeagueTable } from './LeagueTable'

type SerieTableProps = {
  /** Left out when the page title already says which serie it is. */
  name?: string
  rows: Array<LeagueTableRow> | null
  dividers?: Array<number> | null
  comment?: string | null
  /** Shown when the serie has no table. */
  emptyText: string
  currentTeamId?: number
  showMovement?: boolean
}

/** The table of a serie, with its name and the comment about it. */
export function SerieTable({
  name,
  rows,
  dividers,
  comment,
  emptyText,
  currentTeamId,
  showMovement,
}: SerieTableProps) {
  return (
    <div>
      {name ? <h2 className="mb-3 font-header text-lg font-semibold">{name}</h2> : null}
      {rows && rows.length > 0 ? (
        <LeagueTable
          rows={rows}
          dividers={dividers}
          currentTeamId={currentTeamId}
          showMovement={showMovement}
        />
      ) : (
        <p className="text-sm">{emptyText}</p>
      )}
      {comment ? (
        <p className="mt-3 max-w-prose text-sm/relaxed font-normal whitespace-pre-line text-muted-foreground">
          {comment}
        </p>
      ) : null}
    </div>
  )
}
