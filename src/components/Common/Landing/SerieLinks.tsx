import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils/utils'
import { segmentGroup, segmentItem } from '@/components/Common/Tables/segmentStyles'

type SerieLinksProps = {
  title: string
  year: number
  women: boolean
}

/** The pages of the highest division this season. */
export function SerieLinks({ title, year, women }: SerieLinksProps) {
  const search = { women }
  const className = cn(segmentItem, 'text-foreground hover:bg-muted')

  return (
    <nav aria-label={title}>
      <h2 className="mb-2 font-header text-sm font-semibold">{title}</h2>
      <div className={segmentGroup}>
        <Link
          to="/seasons/$year/$group/tables/$table"
          params={{ year, group: 'elitserien', table: 'all' }}
          search={search}
          className={className}
        >
          Tabell
        </Link>
        <Link
          to="/seasons/$year/$group/games"
          params={{ year, group: 'elitserien' }}
          search={search}
          className={className}
        >
          Matcher
        </Link>
        <Link
          to="/seasons/$year/playoff/table"
          params={{ year }}
          search={search}
          className={className}
        >
          Slutspel
        </Link>
      </div>
    </nav>
  )
}
