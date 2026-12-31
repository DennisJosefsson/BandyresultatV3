import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils/utils'
import { segmentActive, segmentGroup, segmentItem } from '@/components/Common/Tables/segmentStyles'

const tables = [
  { key: 'all', label: 'Alla' },
  { key: 'home', label: 'Hemma' },
  { key: 'away', label: 'Borta' },
] as const

const MaratonTableLinks = () => {
  return (
    <nav aria-label="Tabeller" className={segmentGroup}>
      {tables.map(({ key, label }) => (
        <Link
          key={key}
          from="/maraton/table/$maratonTable"
          to="."
          search={(prev) => ({ women: prev.women })}
          params={{ maratonTable: key }}
          activeOptions={{ includeSearch: false, exact: true }}
          activeProps={{ className: cn(segmentItem, segmentActive) }}
          inactiveProps={{ className: segmentItem }}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}

export default MaratonTableLinks
