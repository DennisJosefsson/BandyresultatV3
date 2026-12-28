import { useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/base/ui/table'
import { Card } from '@/components/base/ui/card'
import { Button } from '@/components/base/ui/button'
import ListSearch from '../Lists/ListSearch'
import { matchesSearch } from '../../-functions/matchesSearch'

const route = getRouteApi('/_layout/dashboard/seasons/')
const dashboardRoute = getRouteApi('/_layout/dashboard')

const SeasonsList = () => {
  const seasons = route.useLoaderData()
  const lastSeasons = dashboardRoute.useLoaderData({
    select: (s) => [...s.lastSeasons].sort((a, b) => Number(a.women) - Number(b.women)),
  })
  const [filter, setFilter] = useState<string>('')

  // The women's and the men's season of the same year share a row.
  const years = [...new Set(seasons.map((s) => s.year))]
  const shownYears = years.filter((year) => matchesSearch(filter, [year]))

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
      <ListSearch
        value={filter}
        onChange={setFilter}
        label="Sök säsong"
        placeholder="Sök säsong, t.ex. 2025/2026"
        shown={shownYears.length}
        total={years.length}
      />
      <Card className="py-0">
        <Table className="text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="px-4 sm:px-4">Säsong</TableHead>
              <TableHead>Herrar</TableHead>
              <TableHead>Damer</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shownYears.map((year) => (
              <TableRow key={year}>
                <TableCell className="px-4 font-medium tabular-nums sm:px-4">{year}</TableCell>
                {[false, true].map((women) => {
                  const season = seasons.find((s) => s.year === year && Boolean(s.women) === women)
                  return (
                    <TableCell key={String(women)}>
                      {season ? (
                        <Button
                          variant="outline"
                          aria-label={`${women ? 'Damer' : 'Herrar'} ${year}`}
                          render={
                            <route.Link
                              to="/dashboard/season/$seasonId"
                              params={{ seasonId: season.seasonId }}
                              search={{ women }}
                            >
                              Öppna
                            </route.Link>
                          }
                          nativeButton={false}
                        />
                      ) : (
                        <span className="text-muted-foreground">–</span>
                      )}
                    </TableCell>
                  )
                })}
              </TableRow>
            ))}
            {shownYears.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="py-6 text-center text-muted-foreground">
                  Ingen säsong matchar sökningen.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}

export default SeasonsList
