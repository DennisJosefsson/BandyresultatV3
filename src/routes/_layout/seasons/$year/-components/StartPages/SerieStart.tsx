import {
  CalendarIcon,
  ChartLineIcon,
  ChevronsLeftRightEllipsisIcon,
  FolderKanbanIcon,
  ListIcon,
  MapIcon,
} from 'lucide-react'
import { Link, useParams, useSearch } from '@tanstack/react-router'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import PlayoffLinks from './PlayoffLinks'
import { PageCard, PageCards, pageCardLink } from './PageCard'

type SerieStartProps = {
  serieName: string
  /** Only the final table is known, so there is nothing to show day by day. */
  hasStatic: boolean
}

const SerieStart = ({ serieName, hasStatic }: SerieStartProps) => {
  const params = useParams({ from: '/_layout/seasons/$year/$group' })
  const { women } = useSearch({ from: '__root__' })
  const shared = { params, search: { women }, className: pageCardLink }

  return (
    <div className="@container/records">
      <RecordPage title={serieName}>
        <PageCards>
          <Link
            to="/seasons/$year/$group/tables/$table"
            {...shared}
            params={{ ...params, table: 'all' }}
          >
            <PageCard icon={ListIcon} title="Tabeller" text="Alla, hemma och borta" />
          </Link>
          <Link to="/seasons/$year/$group/games" {...shared}>
            <PageCard icon={CalendarIcon} title="Matcher" text="Spelade och kommande" />
          </Link>
          {hasStatic ? null : (
            <>
              <Link to="/seasons/$year/$group/development" {...shared} search={{ women, index: 0 }}>
                <PageCard
                  icon={ChartLineIcon}
                  title="Utveckling"
                  text="Tabellen efter varje matchdag"
                />
              </Link>
              <Link to="/seasons/$year/$group/interval" {...shared} search={{ women, start: 0 }}>
                <PageCard
                  icon={ChevronsLeftRightEllipsisIcon}
                  title="Intervall"
                  text="Tabellen mellan två datum"
                />
              </Link>
              <Link to="/seasons/$year/$group/stats" {...shared}>
                <PageCard
                  icon={FolderKanbanIcon}
                  title="Statistik"
                  text="Mål, resultat och sviter"
                />
              </Link>
            </>
          )}
          <Link to="/seasons/$year/$group/map" {...shared}>
            <PageCard icon={MapIcon} title="Karta" text="Var lagen kommer ifrån" />
          </Link>
        </PageCards>
        <section className="flex flex-col gap-3">
          <h2 className="font-header text-lg font-semibold @3xl/records:text-xl">Slutspel</h2>
          <PlayoffLinks />
        </section>
      </RecordPage>
    </div>
  )
}

export default SerieStart
