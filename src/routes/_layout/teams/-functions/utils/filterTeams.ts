type NamedTeam = { teamname: { name: string; casualName: string; shortName: string } }

/** The teams with the text in any of their names. */
export const filterTeams = <T extends NamedTeam>(teams: Array<T>, text: string): Array<T> => {
  const wanted = text.trim().toLocaleLowerCase('sv')
  return teams.filter(({ teamname: { name, casualName, shortName } }) =>
    [name, casualName, shortName].some((value) => value.toLocaleLowerCase('sv').includes(wanted)),
  )
}
