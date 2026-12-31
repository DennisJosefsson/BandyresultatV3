import type { Serie } from '@/lib/types/serie'
import type { SeriesGamesV2 } from '@/lib/types/game'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { toGameListItem } from '@/components/Common/Records/gameListItem'
import { PlayedAndUpcoming } from '@/components/Common/Games/PlayedAndUpcoming'
import { GamesByDate } from '@/components/Common/Games/GameCards'

type SeasonGamesProps = {
  games: {
    played: Array<SeriesGamesV2>
    unplayed: Array<SeriesGamesV2>
  }
  serie: Serie
}

export const SeasonGames = ({ games, serie }: SeasonGamesProps) => {
  const toItem = (game: SeriesGamesV2) => toGameListItem({ ...game, serieName: serie.serieName })

  return (
    <div className="@container/records">
      <RecordPage title={`Matcher ${serie.serieName}`}>
        {serie.comment ? (
          <p className="max-w-prose text-sm font-normal text-muted-foreground">{serie.comment}</p>
        ) : null}
        {games.played.length + games.unplayed.length === 0 ? (
          <p className="text-sm">Inga matcher i {serie.serieName} än denna säsong.</p>
        ) : (
          <PlayedAndUpcoming played={games.played} upcoming={games.unplayed}>
            {(list, wide) => <GamesByDate games={list.map(toItem)} showSerie={false} wide={wide} />}
          </PlayedAndUpcoming>
        )}
      </RecordPage>
    </div>
  )
}
