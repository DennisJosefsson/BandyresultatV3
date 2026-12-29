import type { ReactNode } from 'react'
import type { TeamBaseWithLogo } from '@/lib/types/team'
import { cn } from '@/lib/utils/utils'
import TeamLogo from '@/components/Common/TeamLogo'

export type RecordRow = {
  key: string
  position: number | undefined
  /** One team, or the home and away team of a game. */
  teams?: Array<{
    name: string
    logo: TeamBaseWithLogo['logo']
  }>
  /** Shown instead of teams in a list that is about a single team. */
  label?: ReactNode
  /** Shown below the team name. */
  detail?: ReactNode
  value: ReactNode
  /** Shown below the value. */
  valueDetail?: ReactNode
}

type RecordListProps = {
  title: string
  rows: Array<RecordRow>
  footnote?: ReactNode
}

/**
 * A ranked list that opens with the record holder. Teams that share a
 * position form a group: there is a line only where the position changes.
 */
export function RecordList({ title, rows, footnote }: RecordListProps) {
  const holders = rows.filter((row) => row.position === rows[0].position)

  return (
    <div className="min-w-0">
      <h3 className="mb-2 font-header text-sm font-semibold">{title}</h3>
      <ol className="border bg-card">
        {rows.map((row, index) => {
          const isHolder = index < holders.length
          return (
            <RecordListItem
              key={row.key}
              row={row}
              isHolder={isHolder}
              isLarge={isHolder && holders.length === 1}
              isTied={index > 0 && rows[index - 1].position === row.position}
            />
          )
        })}
      </ol>
      {footnote ? <p className="mt-2 text-sm text-muted-foreground">{footnote}</p> : null}
    </div>
  )
}

type RecordListItemProps = {
  row: RecordRow
  /** Holds the record, alone or shared. */
  isHolder: boolean
  /** Holds it alone, and is shown in a larger size. */
  isLarge: boolean
  /** Has the same position as the row above. */
  isTied: boolean
}

function RecordListItem({ row, isHolder, isLarge, isTied }: RecordListItemProps) {
  const teams = row.teams ?? []
  return (
    <li
      className={cn(
        'flex items-center gap-3 px-3 py-2 @sm/records:px-4',
        isHolder && 'bg-record text-record-foreground',
        isLarge && 'py-4',
        !isTied && 'border-t first:border-t-0',
      )}
    >
      <span
        className={cn(
          'w-5 shrink-0 text-right text-sm font-semibold tabular-nums',
          isTied && 'opacity-60',
        )}
      >
        {row.position}
      </span>

      <div className="flex min-w-0 grow flex-col gap-1.5">
        {row.label ? (
          <p className={cn('text-sm font-semibold', isLarge && 'font-header text-base/snug')}>
            {row.label}
          </p>
        ) : null}
        {teams.map((team, index) => (
          <div key={index} className="flex min-w-0 items-center gap-3">
            <TeamLogo
              logoId={team.logo.logoId}
              hasDark={team.logo.hasDark}
              size={isLarge ? 128 : 64}
              className={cn('shrink-0 object-scale-down', logoSize(isLarge, teams.length))}
            />
            <div className="min-w-0">
              <p
                className={cn(
                  'text-sm font-semibold wrap-break-word',
                  isLarge && 'font-header text-base leading-tight @sm/records:text-lg/tight',
                )}
              >
                {team.name}
              </p>
              {row.detail ? <Detail isHolder={isHolder}>{row.detail}</Detail> : null}
            </div>
          </div>
        ))}
      </div>

      <div className="shrink-0 text-right">
        <p
          className={cn(
            'font-semibold whitespace-nowrap tabular-nums',
            isLarge && 'font-header text-3xl leading-none',
          )}
        >
          {row.value}
        </p>
        {row.valueDetail ? <Detail isHolder={isHolder}>{row.valueDetail}</Detail> : null}
      </div>
    </li>
  )
}

function Detail({ isHolder, children }: { isHolder: boolean; children: ReactNode }) {
  return (
    <p className={cn('mt-0.5 text-xs font-normal', !isHolder && 'text-muted-foreground')}>
      {children}
    </p>
  )
}

function logoSize(isLarge: boolean, teamCount: number) {
  if (teamCount > 1) return isLarge ? 'size-7' : 'size-5'
  return isLarge ? 'size-12' : 'size-7'
}
