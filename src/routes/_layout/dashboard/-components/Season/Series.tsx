import { EllipsisIcon, PlusIcon } from 'lucide-react'
import { getRouteApi } from '@tanstack/react-router'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/base/ui/dropdown-menu'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'
import { Button } from '@/components/base/ui/button'
import type { getSeasonInfo } from '../../-functions/SeasonFunctions/getSeasonInfo'

const route = getRouteApi('/_layout/dashboard/season/$seasonId/')

type Competition = NonNullable<Awaited<ReturnType<typeof getSeasonInfo>>>['series'][number]

const Series = () => {
  const { seasonId } = route.useParams()
  const competitions = route.useLoaderData({ select: (s) => s.series })

  return (
    <Card className="pb-0">
      <CardHeader className="items-center">
        <CardTitle className="text-base font-semibold">Serier</CardTitle>
        <CardAction>
          <Button
            variant="outline"
            render={
              <route.Link
                to="/dashboard/season/$seasonId/info/competition/newCompetition"
                params={{ seasonId }}
                search={(prev) => ({ women: prev.women })}
              >
                <PlusIcon /> Lägg till turnering
              </route.Link>
            }
            nativeButton={false}
          />
        </CardAction>
      </CardHeader>
      {competitions.length === 0 ? (
        <CardContent className="pb-4">
          <p className="text-sm text-muted-foreground">Inga turneringar i säsongen.</p>
        </CardContent>
      ) : (
        <div className="text-sm">
          {competitions.map((competition) => (
            <CompetitionSeries key={competition.competitionId} competition={competition} />
          ))}
        </div>
      )}
    </Card>
  )
}

export default Series

function CompetitionSeries({ competition }: { competition: Competition }) {
  const { seasonId } = route.useParams()
  const { competitionId, competitionName, isCup, series } = competition
  const params = { seasonId, competitionId }

  const generateLink = (
    <route.Link
      to={
        isCup
          ? '/dashboard/season/$seasonId/info/competition/$competitionId/generateCupSerie'
          : '/dashboard/season/$seasonId/info/competition/$competitionId/generateSerie'
      }
      params={params}
      search={(prev) => ({ women: prev.women })}
    >
      Generera serier
    </route.Link>
  )

  return (
    <section>
      <div className="flex flex-row items-center justify-between gap-2 border-y bg-muted px-4 py-1.5">
        <h2 className="font-semibold">{competitionName}</h2>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" aria-label={`Fler val för ${competitionName}`}>
                <EllipsisIcon />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              render={
                <route.Link
                  to="/dashboard/season/$seasonId/info/competition/$competitionId/edit"
                  params={params}
                  search={(prev) => ({ women: prev.women })}
                >
                  Ändra turnering
                </route.Link>
              }
            />
            <DropdownMenuItem
              render={
                <route.Link
                  to="/dashboard/season/$seasonId/info/competition/$competitionId/teamcompetition"
                  params={params}
                  search={(prev) => ({ women: prev.women })}
                >
                  Lägg till lag
                </route.Link>
              }
            />
            <DropdownMenuItem render={generateLink} />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {series.length === 0 ? (
        <div className="flex flex-row items-center justify-between gap-2 px-4 py-2">
          <span className="text-muted-foreground">Inga serier än.</span>
          <Button variant="outline" render={generateLink} nativeButton={false} />
        </div>
      ) : (
        <ul className="divide-y">
          {series.map((serie) => {
            const serieParams = { seasonId, serieId: serie.serieId }
            const form = isCup ? ('cup' as const) : ('serie' as const)
            return (
              <li
                key={serie.serieId}
                className="flex flex-row items-center justify-between gap-4 px-4 py-1.5"
              >
                <span>{serie.serieName}</span>
                <div className="flex shrink-0 flex-row gap-2">
                  <Button
                    variant="outline"
                    aria-label={`Matcher i ${serie.serieName}`}
                    render={
                      <route.Link
                        to="/dashboard/season/$seasonId/info/serie/$serieId/edit/games"
                        params={serieParams}
                        search={(prev) => ({ women: prev.women, form })}
                      >
                        Matcher
                      </route.Link>
                    }
                    nativeButton={false}
                  />
                  <Button
                    variant="outline"
                    aria-label={`Ändra ${serie.serieName}`}
                    render={
                      <route.Link
                        to="/dashboard/season/$seasonId/info/serie/$serieId/edit"
                        params={serieParams}
                        search={(prev) => ({ women: prev.women, form })}
                      >
                        Ändra
                      </route.Link>
                    }
                    nativeButton={false}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
