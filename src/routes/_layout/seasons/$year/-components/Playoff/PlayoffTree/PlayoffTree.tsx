import type { FinalAndBronze, PlayoffTree as PlayoffTreeData } from '@/lib/types/table'
import { cn } from '@/lib/utils/utils'
import type { PlayoffRound } from '../../../-functions/playoff/getPlayoffRounds'
import GroupCard from './GroupCard'
import FinalCard from './FinalCard'
import { getPlayoffRounds } from '../../../-functions/playoff/getPlayoffRounds'

type PlayoffTreeProps = {
  finalGames: FinalAndBronze | null
  bronzeGames: FinalAndBronze | null
  playoffTree: Array<PlayoffTreeData> | null
  isSharedTitle?: boolean
}

/**
 * On wide screens each round is a row of eight columns without gaps, which
 * puts every card right above the middle of the two that lead to it.
 */
const row =
  'grid grid-cols-1 gap-2 @md/records:grid-cols-2 @4xl/records:grid-cols-8 @4xl/records:gap-0'
const cell = 'min-w-0 @4xl/records:px-1.5'

const places = {
  2: {
    1: '@md/records:col-start-1 @4xl/records:col-span-2 @4xl/records:col-start-2',
    2: '@md/records:col-start-2 @4xl/records:col-span-2 @4xl/records:col-start-6',
    3: '',
    4: '',
  },
  4: {
    1: '@md/records:col-start-1 @4xl/records:col-span-2 @4xl/records:col-start-1',
    2: '@md/records:col-start-2 @4xl/records:col-span-2 @4xl/records:col-start-3',
    3: '@md/records:col-start-1 @4xl/records:col-span-2 @4xl/records:col-start-5',
    4: '@md/records:col-start-2 @4xl/records:col-span-2 @4xl/records:col-start-7',
  },
}

/** The final at the top, with the rounds that led to it below. */
const PlayoffTree = ({ finalGames, bronzeGames, playoffTree, isSharedTitle }: PlayoffTreeProps) => {
  const rounds = getPlayoffRounds(playoffTree, finalGames)

  return (
    <div className="@4xl/records:-mx-1.5">
      <div className={row}>
        {finalGames ? (
          <div
            className={cn(
              cell,
              '@md/records:col-span-2 @4xl/records:col-span-4 @4xl/records:col-start-3',
            )}
          >
            <FinalCard
              title="Final"
              games={finalGames.games}
              isFinal
              isSharedTitle={isSharedTitle}
            />
          </div>
        ) : null}
        {bronzeGames ? (
          <div
            className={cn(
              cell,
              '@md/records:col-span-2 @4xl/records:col-start-7 @4xl/records:self-end',
            )}
          >
            <FinalCard title="Bronsmatch" games={bronzeGames.games} />
          </div>
        ) : null}
      </div>
      {rounds.map((round) => (
        <section key={round.name}>
          <h2 className="sr-only">{round.name}</h2>
          <Lines round={round} />
          <div className={row}>
            {round.groups.map((group) => (
              <div key={group.serieId} className={cn(cell, places[round.slots][group.slot])}>
                <GroupCard group={group} winnerId={group.winnerId} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/** The middle of a card, counted in columns. */
const getMiddle = (slots: 2 | 4, slot: number) => (slots === 2 ? slot * 4 - 2 : slot * 2 - 1)

function Lines({ round: { slots, lines } }: { round: PlayoffRound }) {
  return (
    <div className="h-8">
      <svg
        viewBox="0 0 8 2"
        preserveAspectRatio="none"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        aria-hidden="true"
        className="hidden size-full text-muted-foreground/50 @4xl/records:block"
      >
        {lines.map(({ from, to }) => (
          <path
            key={from}
            d={`M${getMiddle(slots, from)} 2V1H${to === 'final' ? 4 : getMiddle(2, to)}V0`}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </div>
  )
}

export default PlayoffTree
