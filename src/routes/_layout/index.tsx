import { createFileRoute } from '@tanstack/react-router'
import { useCookies } from '@/lib/contexts/cookieContext'
import { toGameListItem } from '@/components/Common/Records/gameListItem'
import { SerieLinks } from '@/components/Common/Landing/SerieLinks'
import { PitchLines } from '@/components/Common/Landing/PitchLines'
import { MatchDay } from '@/components/Common/Landing/MatchDay'
import { useGetFirstAndLastSeason } from './seasons/$year/-hooks/useGetFirstAndLastSeason'
import { getMatchDays } from './-functions/getMatchDays'
import { getIndexGames } from './-functions/getIndexGames'

export const Route = createFileRoute('/_layout/')({
  loader: async () => {
    const games = await getIndexGames()
    if (!games) {
      throw new Error('Games missing from index route')
    }

    return games
  },
  component: App,
})

function App() {
  return (
    <div className="@container/records">
      <div className="flex max-w-7xl flex-col gap-8 pb-10 @3xl/records:gap-10">
        <Hero />
        <IndexGames />
      </div>
    </div>
  )
}

function Hero() {
  const { lastSeason } = useGetFirstAndLastSeason()

  return (
    <div className="relative overflow-hidden bg-record text-record-foreground">
      {/* Narrow screens are inside the penalty area, so that it curves around the text. */}
      <PitchLines className="absolute top-1/2 -left-[13.5%] w-[615%] max-w-none -translate-y-1/2 text-pitch-line @max-[19rem]/records:opacity-45 @3xl/records:left-[62%] @3xl/records:h-[170%] @3xl/records:w-auto @5xl/records:left-1/2" />
      <div className="relative flex flex-col gap-8 px-4 py-8 @3xl/records:gap-12 @3xl/records:px-10 @3xl/records:py-14">
        <div>
          <h1 className="max-w-[12ch] font-header text-3xl font-semibold tracking-tight text-balance @xl/records:text-5xl @5xl/records:text-6xl">
            Ett stycke bandyhistoria
          </h1>
          <p className="mt-4 max-w-[34ch] text-sm font-medium @xl/records:text-base">
            Samlade resultat från de högsta serierna, från 1907 och framåt.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-5">
          <SerieLinks title="Elitserien herrar" year={lastSeason} women={false} />
          <SerieLinks title="Elitserien damer" year={lastSeason} women />
        </div>
      </div>
    </div>
  )
}

function IndexGames() {
  const data = Route.useLoaderData()
  const { favTeams } = useCookies()
  if (data.status === 404) return null

  const toItem = (game: (typeof data.games)[number]) =>
    toGameListItem({
      ...game,
      serieName: `${game.group.includes('cup-') ? game.competition.competitionName + ' ' : ''}${game.serie.serieName} ${game.women ? 'Damer' : 'Herrar'}`,
    })

  return getMatchDays(data.games, favTeams).map(({ date, main, other }) => (
    <MatchDay
      key={date}
      label={getDayLabel(date, data.today)}
      date={date}
      main={main.map(toItem)}
      other={other.map(toItem)}
    />
  ))
}

const getDayLabel = (date: string, today: string) => {
  const days = (Date.parse(date) - Date.parse(today)) / (24 * 60 * 60 * 1000)
  if (days === 0) return 'I dag'
  if (days === 1) return 'I morgon'
  return null
}
