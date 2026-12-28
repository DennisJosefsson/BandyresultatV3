import { Button } from '@/components/base/ui/button'
import { zd } from '@/lib/utils/zod'
import { createFileRoute } from '@tanstack/react-router'
import GamesList from '../-components/Games/GamesList'
import { sortByDate } from '../-functions/GameFunctions/resultRows'
import { getUnplayedGames } from '../-functions/GameFunctions/getUnplayedGames'

export const Route = createFileRoute(
  '/_layout/dashboard/games/$today',
)({
  params: {
    parse: (params) => ({
      today: zd.enum(['true', 'false']).parse(params.today),
    }),
    stringify: ({ today }) => ({ today: `${today}` }),
  },
  loader: async ({ params }) => {
    const games = await getUnplayedGames({
      data: { today: params.today },
    })
    if (!games) throw new Error('Data saknas')

    return sortByDate(games)
  },
  component: RouteComponent,
})

function RouteComponent() {
  const games = Route.useLoaderData()
  const { today } = Route.useParams()

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-2">
      <div className="flex flex-row flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-semibold">
          Matcher utan resultat
        </h1>
        <div className="flex flex-row">
          {(
            [
              { value: 'false', label: 'Alla' },
              { value: 'true', label: 'Idag' },
            ] as const
          ).map(({ value, label }) => (
            <Button
              key={value}
              variant={
                value === today ? 'default' : 'outline'
              }
              render={
                <Route.Link
                  to="/dashboard/games/$today"
                  params={{ today: value }}
                  search={(prev) => ({ ...prev })}
                >
                  {label}
                </Route.Link>
              }
              nativeButton={false}
            />
          ))}
        </div>
      </div>
      {games.length === 0 ? (
        <p className="mt-10 text-center text-sm">
          Inga matcher som saknar resultat.
        </p>
      ) : (
        // A new form when the games change, as after saving.
        <GamesList
          key={games.map((game) => game.gameId).join()}
          games={games}
        />
      )}
    </div>
  )
}
