import { CalendarIcon, ListIcon, TrophyIcon } from 'lucide-react'
import { Link, useParams, useSearch } from '@tanstack/react-router'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { PageCard, PageCards, pageCardLink } from './PageCard'

const CupStart = ({ name }: { name: string }) => {
  const params = useParams({ from: '/_layout/seasons/$year/cup/$competitionName' })
  const search = useSearch({ from: '__root__', select: ({ women }) => ({ women }) })
  const shared = { params, search, className: pageCardLink }

  return (
    <div className="@container/records">
      <RecordPage title={name}>
        <PageCards>
          <Link to="/seasons/$year/cup/$competitionName/games" {...shared}>
            <PageCard icon={CalendarIcon} title="Matcher" text="Spelade och kommande" />
          </Link>
          <Link to="/seasons/$year/cup/$competitionName/tables" {...shared}>
            <PageCard icon={ListIcon} title="Tabeller" text="Gruppspelets tabeller" />
          </Link>
          <Link to="/seasons/$year/cup/$competitionName/playoff" {...shared}>
            <PageCard icon={TrophyIcon} title="Slutspelsträd" text="Vägen till finalen" />
          </Link>
        </PageCards>
      </RecordPage>
    </div>
  )
}

export default CupStart
