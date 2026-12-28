import { getRouteApi } from '@tanstack/react-router'
import SerieGamesList from './SerieGamesList'

const route = getRouteApi('/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit/games')

const SerieGames = () => {
  const { playedGames, unplayedGames } = route.useLoaderData()

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <SerieGamesList games={unplayedGames} title="Kommande" />
      <SerieGamesList games={playedGames} title="Spelade" />
    </div>
  )
}

export default SerieGames
