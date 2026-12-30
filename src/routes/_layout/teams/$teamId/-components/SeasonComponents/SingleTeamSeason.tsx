import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import { getRouteApi } from '@tanstack/react-router'
import { SerieTable } from '@/components/Common/Tables/SerieTable'
import { Button } from '@/components/base/ui/button'
import Games from './Games/Games'

const route = getRouteApi('/_layout/teams/$teamId/seasons/$seasonId/')

const SingleTeamSeason = () => {
  const data = route.useLoaderData()
  const teamId = route.useParams({ select: (p) => p.teamId })
  if (data.status === 404) return null

  return (
    <div className="@container/records mt-2 flex flex-col gap-2 sm:mt-4">
      <div className="flex flex-row items-center justify-center gap-10">
        <route.Link
          to="/teams/$teamId/seasons/$seasonId"
          search={(prev) => ({ ...prev })}
          params={(prev) => ({
            ...prev,
            seasonId: data.previousSeason?.seasonId ?? data.lastSeason?.seasonId,
          })}
        >
          <Button variant="ghost" size="icon" aria-label="Gå till föregående säsong">
            <ArrowLeftIcon className="size-3 lg:size-6" />
            <span className="sr-only">Tidigare säsong</span>
          </Button>
        </route.Link>
        <span className="w-24 text-center text-sm font-semibold md:text-base">
          {data.seasonYear}
        </span>
        <route.Link
          to="/teams/$teamId/seasons/$seasonId"
          search={(prev) => ({ ...prev })}
          params={(prev) => ({
            ...prev,
            seasonId: data.nextSeason?.seasonId ?? data.firstSeason?.seasonId,
          })}
        >
          <Button variant="ghost" size="icon" aria-label="Gå till nästa säsong">
            <ArrowRightIcon className="size-3 lg:size-6" />
            <span className="sr-only">Senare säsong</span>
          </Button>
        </route.Link>
      </div>
      <div className="flex flex-col gap-10">
        {data.seasonResult.map((comp) => (
          <section key={comp.competitionName} className="flex flex-col gap-6">
            <h1 className="font-header text-2xl font-semibold tracking-tight">
              {comp.competitionName}
            </h1>
            {comp.seriesArray === null ? (
              <p className="text-sm">Laget har inga matcher i tävlingen än.</p>
            ) : (
              comp.seriesArray.map((serie) => (
                <div key={serie.serieName} className="flex flex-col gap-2">
                  <SerieTable
                    name={serie.serieName}
                    rows={serie.tableArray}
                    dividers={serie.serieStructure}
                    comment={serie.comment}
                    emptyText="Inga tabeller genererade för denna serie."
                    currentTeamId={teamId}
                  />
                  <Games gameObject={serie.games} serieName={serie.serieName} />
                </div>
              ))
            )}
          </section>
        ))}
      </div>
    </div>
  )
}

export default SingleTeamSeason
