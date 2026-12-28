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
import ListLogo from '../Lists/ListLogo'
import { matchesSearch } from '../../-functions/matchesSearch'

const route = getRouteApi('/_layout/dashboard/teams/')

const TeamsList = () => {
  const women = route.useSearch({ select: (s) => Boolean(s.women) })
  const allTeams = route.useLoaderData({ select: (s) => s.teams })
  const [filter, setFilter] = useState('')

  const teams = allTeams.filter((team) => team.women === women)
  const shownTeams = teams.filter(({ teamname, city }) =>
    matchesSearch(filter, [teamname.casualName, teamname.name, teamname.shortName, city]),
  )

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-2">
      <div className="flex flex-row flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-semibold">Lag</h1>
        <div className="flex flex-row">
          {[false, true].map((value) => (
            <Button
              key={String(value)}
              variant={women === value ? 'default' : 'outline'}
              render={
                <route.Link to="/dashboard/teams" search={{ women: value }}>
                  {value ? 'Damer' : 'Herrar'}
                </route.Link>
              }
              nativeButton={false}
            />
          ))}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Nya lag läggs till från{' '}
        <route.Link
          to="/dashboard/teamnames"
          search={(prev) => ({ women: prev.women })}
          className="text-foreground underline underline-offset-4"
        >
          lagnamnen
        </route.Link>
        .
      </p>
      <ListSearch
        value={filter}
        onChange={setFilter}
        label="Sök lag"
        placeholder="Sök på namn eller ort"
        shown={shownTeams.length}
        total={teams.length}
      />
      <Card className="py-0">
        <Table className="text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="px-4 sm:px-4">Lag</TableHead>
              <TableHead className="hidden sm:table-cell">Ort</TableHead>
              <TableHead className="hidden sm:table-cell">Förkortning</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Id</TableHead>
              <TableHead className="px-4 sm:px-4">
                <span className="sr-only">Ändra</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shownTeams.map(({ teamId, teamname, city }) => (
              <TableRow key={teamId}>
                <TableCell className="px-4 whitespace-normal sm:px-4">
                  <div className="flex flex-row items-center gap-3">
                    <ListLogo logoId={teamname.logoId} hasDark={teamname.logo?.hasDark} />
                    <div>
                      <div className="font-medium">{teamname.casualName}</div>
                      <div className="text-xs text-muted-foreground">
                        {teamname.name}
                        <span className="sm:hidden">, {city}</span>
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">{city}</TableCell>
                <TableCell className="hidden sm:table-cell">{teamname.shortName}</TableCell>
                <TableCell className="hidden text-right text-muted-foreground tabular-nums sm:table-cell">
                  {teamId}
                </TableCell>
                <TableCell className="px-4 text-right sm:px-4">
                  <Button
                    variant="outline"
                    aria-label={`Ändra ${teamname.name}`}
                    render={
                      <route.Link
                        to="/dashboard/team/$teamId"
                        params={{ teamId }}
                        search={(prev) => ({ women: prev.women })}
                      >
                        Ändra
                      </route.Link>
                    }
                    nativeButton={false}
                  />
                </TableCell>
              </TableRow>
            ))}
            {shownTeams.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-6 text-center text-muted-foreground">
                  Inget lag matchar sökningen.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}

export default TeamsList
