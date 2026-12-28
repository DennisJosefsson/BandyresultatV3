import { useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { Input } from '@/components/base/ui/input'
import { Button } from '@/components/base/ui/button'

const route = getRouteApi('/_layout/dashboard/seasons/')
const dashboardRoute = getRouteApi('/_layout/dashboard')

const SeasonsList = () => {
  const seasons = route.useLoaderData()
  const lastSeasons = dashboardRoute.useLoaderData({
    select: (s) => [...s.lastSeasons].sort((a, b) => Number(a.women) - Number(b.women)),
  })
  const [filter, setFilter] = useState<string>('')

  const seasonsList = seasons.filter((s) => s.year.includes(filter))

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-2">
      <div className="flex flex-row flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-semibold">Säsonger</h1>
        <Button
          variant="outline"
          render={
            <route.Link to="/dashboard/newseason" search={(prev) => ({ women: prev.women })}>
              Generera ny säsong
            </route.Link>
          }
          nativeButton={false}
        />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:gap-4">
        {lastSeasons.map((season) => (
          <route.Link
            key={season.seasonId}
            to="/dashboard/season/$seasonId"
            params={{ seasonId: season.seasonId }}
            search={{ women: Boolean(season.women) }}
            className="flex flex-col bg-card p-4 ring-1 ring-foreground/10 transition-colors hover:bg-muted"
          >
            <span className="text-xs text-muted-foreground">Senaste säsongen</span>
            <span className="text-base font-semibold sm:text-lg">
              {season.women ? 'Damer' : 'Herrar'} {season.year}
            </span>
          </route.Link>
        ))}
      </div>
      <Input
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Sök säsong, t.ex. 2025/2026"
        aria-label="Sök säsong"
      />
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-6">
        {seasonsList.map((season) => {
          return (
            <div key={season.seasonId.toString()} className="bg-muted/50">
              <route.Link
                to="/dashboard/season/$seasonId"
                search={{
                  women: season.women ? true : false,
                }}
                params={{ seasonId: season.seasonId }}
              >
                <span className="font-semibold">{`${season.year} ${season.women ? 'Damer' : 'Herrar'}`}</span>
              </route.Link>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default SeasonsList
