import type { SeriesGamesV2 } from '@/lib/types/game'
import { toGameListItem } from '@/components/Common/Records/gameListItem'
import { PlayedAndUpcoming } from '@/components/Common/Games/PlayedAndUpcoming'
import { GameCards } from '@/components/Common/Games/GameCards'

type GamesProps = {
  gameObject: {
    played: Array<SeriesGamesV2> | null
    unplayed: Array<SeriesGamesV2> | null
  }
  serieName: string
}

const Games = ({ gameObject, serieName }: GamesProps) => {
  const played = gameObject.played ?? []
  const unplayed = gameObject.unplayed ?? []

  if (played.length + unplayed.length === 0) {
    return <p className="mt-2 text-sm">Serien har inga inlagda matcher.</p>
  }

  return (
    <div className="mt-4">
      <PlayedAndUpcoming played={played} upcoming={unplayed}>
        {(list, wide) => (
          <GameCards
            games={list.map((game) => toGameListItem({ ...game, serieName }))}
            showSerie={false}
            wide={wide}
          />
        )}
      </PlayedAndUpcoming>
    </div>
  )
}

export default Games
