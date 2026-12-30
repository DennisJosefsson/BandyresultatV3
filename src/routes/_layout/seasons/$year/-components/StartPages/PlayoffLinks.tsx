import { CalendarIcon, FolderKanbanIcon, MapIcon, TrophyIcon } from 'lucide-react'
import { Link, useParams, useSearch } from '@tanstack/react-router'
import { PageCard, PageCards, pageCardLink } from './PageCard'

/** The pages of the playoffs of a season. */
const PlayoffLinks = () => {
  const params = useParams({
    from: '/_layout/seasons/$year',
    select: ({ year }) => ({ year }),
  })
  const search = useSearch({ from: '__root__', select: ({ women }) => ({ women }) })
  const shared = { params, search, className: pageCardLink }

  return (
    <PageCards columns={4}>
      <Link to="/seasons/$year/playoff/table" {...shared}>
        <PageCard icon={TrophyIcon} title="Slutspelsträd" text="Vägen till finalen" />
      </Link>
      <Link to="/seasons/$year/playoff/games" {...shared}>
        <PageCard icon={CalendarIcon} title="Matcher" text="Slutspelets alla matcher" />
      </Link>
      <Link to="/seasons/$year/playoff/stats" {...shared}>
        <PageCard icon={FolderKanbanIcon} title="Statistik" text="Mål, resultat och sviter" />
      </Link>
      <Link to="/seasons/$year/playoff/map" {...shared}>
        <PageCard icon={MapIcon} title="Karta" text="Var lagen kommer ifrån" />
      </Link>
    </PageCards>
  )
}

export default PlayoffLinks
