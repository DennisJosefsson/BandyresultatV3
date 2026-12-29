/** The name of a game's serie. Mix games are played between a north and a south serie. */
export const getSerieLabel = (serieName: string) =>
  serieName === 'Mix' ? 'Kombinerad norr/söder' : serieName
