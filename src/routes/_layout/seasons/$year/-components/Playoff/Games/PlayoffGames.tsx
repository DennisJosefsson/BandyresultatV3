import type { PlayoffGames as PlayoffGamesType } from '@/lib/types/game'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { toGameListItem } from '@/components/Common/Records/gameListItem'
import { PlayedAndUpcoming } from '@/components/Common/Games/PlayedAndUpcoming'
import { GameCards } from '@/components/Common/Games/GameCards'

type PlayoffGamesProps = {
  games: PlayoffGamesType
}

const PlayoffGames = ({ games }: PlayoffGamesProps) => {
  return (
    <div className="@container/records">
      <RecordPage title="Slutspelsmatcher">
        <PlayedAndUpcoming played={games.played} upcoming={games.unplayed}>
          {(groups, wide) => (
            <div className="flex flex-col gap-8">
              {groups.map((group) => (
                <section key={group.group}>
                  <h3 className="mb-2 font-header text-base font-semibold">{group.name}</h3>
                  <GameCards
                    games={group.dates.flatMap((day) =>
                      day.games.map((game) => toGameListItem({ ...game, serieName: group.name })),
                    )}
                    showSerie={false}
                    wide={wide}
                  />
                </section>
              ))}
            </div>
          )}
        </PlayedAndUpcoming>
      </RecordPage>
    </div>
  )
}

export default PlayoffGames
