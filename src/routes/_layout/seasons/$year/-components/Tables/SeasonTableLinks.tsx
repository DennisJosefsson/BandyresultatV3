import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils/utils'
import { segmentActive, segmentGroup, segmentItem } from '@/components/Common/Tables/segmentStyles'

const tables = [
  { key: 'all', label: 'Alla' },
  { key: 'home', label: 'Hemma' },
  { key: 'away', label: 'Borta' },
] as const

/** Series with a static table have no games to make home and away tables from. */
const SeasonTableLinks = ({ hasStatic }: { hasStatic: boolean }) => {
  return (
    <nav aria-label="Tabeller" className={segmentGroup}>
      {tables.map(({ key, label }) => (
        <Link
          key={key}
          from="/seasons/$year/$group/tables/$table"
          to="."
          search={(prev) => ({ women: prev.women })}
          params={(prev) => ({ ...prev, table: key })}
          activeOptions={{ includeSearch: false, exact: true }}
          activeProps={{ className: cn(segmentItem, segmentActive) }}
          inactiveProps={{ className: segmentItem }}
          disabled={hasStatic && key !== 'all'}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}

export default SeasonTableLinks
