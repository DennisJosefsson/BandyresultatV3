import type { FinalAndBronze, PlayoffGroup, PlayoffTree } from '@/lib/types/table'

type Slot = 1 | 2 | 3 | 4

type RoundGroup = PlayoffGroup & {
  /** The place in the round, from the number in the group code. */
  slot: Slot
  /** The team that is in a later round. Null when that is not known. */
  winnerId: number | null
}

export type PlayoffRound = {
  name: string
  /** Places in the round, also those without a group. */
  slots: 2 | 4
  groups: Array<RoundGroup>
  /** From the place of a group to the place it leads to in the next round. */
  lines: Array<{ from: Slot; to: Slot | 'final' }>
}

const ROUNDS = [
  { category: 'semi', name: 'Semifinaler' },
  { category: 'quarter', name: 'Kvartsfinaler' },
  { category: 'eight', name: 'Åttondelsfinaler' },
]

/**
 * The rounds before the final, from the semifinals and back.
 *
 * Groups can be missing in any round, so the place comes from the group code
 * and not from the order. Nothing in the data says who won a group: wins are
 * not enough, as some were decided on goals. The winner is therefore the team
 * that is found in a later round.
 */
export const getPlayoffRounds = (
  playoffTree: Array<PlayoffTree> | null | undefined,
  finalGames: FinalAndBronze | null | undefined,
): Array<PlayoffRound> => {
  const laterTeams = new Set(
    finalGames?.games.flatMap((game) => [game.homeTeamId, game.awayTeamId]),
  )
  const rounds: Array<PlayoffRound> = []
  let semifinals: Array<RoundGroup> = []

  for (const { category, name } of ROUNDS) {
    const groups = (playoffTree ?? [])
      .filter((round) => round.category.replace('cup-', '') === category)
      .flatMap((round) => round.groupArray)
      .map((group) => ({
        ...group,
        slot: getSlot(group.group),
        winnerId: getWinnerId(group, laterTeams),
      }))
      .sort((a, b) => a.slot - b.slot)
    if (groups.length === 0) continue

    const slots = getSlots(category, groups)
    let lines: PlayoffRound['lines'] = []
    if (category === 'semi') {
      semifinals = groups
      if (finalGames) lines = groups.map(({ slot }) => ({ from: slot, to: 'final' }))
    }
    if (category === 'quarter') lines = getQuarterfinalLines(groups, slots, semifinals)

    rounds.push({ name, slots, groups, lines })
    for (const { team } of groups.flatMap((group) => group.groupArray)) {
      laterTeams.add(team.teamId)
    }
  }

  return rounds
}

const getSlot = (groupCode: string) => Number(groupCode.at(-1)) as Slot

/** Two groups are a full round only when they are the first two. */
const getSlots = (category: string, groups: Array<RoundGroup>) => {
  if (category === 'semi') return 2
  return groups.length === 2 && groups[1].slot === 2 ? 2 : 4
}

const getWinnerId = ({ groupArray }: PlayoffGroup, laterTeams: Set<number>) => {
  const winners = groupArray.filter(({ team }) => laterTeams.has(team.teamId))
  return winners.length === 1 ? winners[0].team.teamId : null
}

/**
 * The first half of the quarterfinals leads to the first semifinal. A few
 * early seasons were drawn in another way, and get no lines.
 */
const getQuarterfinalLines = (
  groups: Array<RoundGroup>,
  slots: 2 | 4,
  semifinals: Array<RoundGroup>,
): PlayoffRound['lines'] => {
  const lines = groups.map(({ slot, winnerId }) => ({
    from: slot,
    to: (slots === 4 ? Math.ceil(slot / 2) : slot) as Slot,
    winnerId,
  }))
  const isDrawnDifferently = lines.some(({ to, winnerId }) =>
    semifinals.some(
      (semifinal) =>
        semifinal.slot !== to && semifinal.groupArray.some(({ team }) => team.teamId === winnerId),
    ),
  )
  if (isDrawnDifferently) return []

  return lines
    .filter(({ to }) => semifinals.some(({ slot }) => slot === to))
    .map(({ from, to }) => ({ from, to }))
}
