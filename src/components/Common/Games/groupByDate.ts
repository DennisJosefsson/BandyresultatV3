type MatchDay<T> = { date: string; games: Array<T> }

/** Gathers the games of each date. Keeps the order they are in. */
export const groupByDate = <T extends { date: string }>(games: Array<T>): Array<MatchDay<T>> => {
  const days = new Map<string, Array<T>>()
  for (const game of games) {
    const day = days.get(game.date)
    if (day) day.push(game)
    else days.set(game.date, [game])
  }
  return Array.from(days, ([date, dayGames]) => ({ date, games: dayGames }))
}
