type TeamSeason = { seasonId: number; year: string }

export type Decade = { name: string; seasons: Array<TeamSeason> }

/** The latest first. A season belongs to the decade it ended in. */
export const groupByDecade = (seasons: Array<TeamSeason>): Array<Decade> => {
  const decades: Array<Decade> = []
  for (const season of seasons.toSorted((a, b) => b.seasonId - a.seasonId)) {
    const name = `${Math.floor(season.seasonId / 10) * 10}-talet`
    const decade = decades.at(-1)
    if (decade?.name === name) decade.seasons.push(season)
    else decades.push({ name, seasons: [season] })
  }
  return decades
}
