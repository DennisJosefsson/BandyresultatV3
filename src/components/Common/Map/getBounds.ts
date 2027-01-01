type Position = { lat: number; long: number }

/** The south-western and north-eastern corners around the teams, for a map. */
export const getBounds = (teams: Array<Position>): [[number, number], [number, number]] => {
  // Sweden, when there is nothing to show.
  if (teams.length === 0)
    return [
      [11, 55.3],
      [24, 66],
    ]
  const longs = teams.map((team) => team.long)
  const lats = teams.map((team) => team.lat)
  return [
    [Math.min(...longs), Math.min(...lats)],
    [Math.max(...longs), Math.max(...lats)],
  ]
}

/** Keeps the markers off the edges, and some of the surroundings in view. */
export const fitOptions = { padding: 36, maxZoom: 10 }
