export const getStreakMeta = ({ women }: { women: boolean }) => {
  const breadCrumb = `Sviter`
  const title = `Bandyresultat - Sviter - ${women === true ? 'Damer' : 'Herrar'}`
  const url = `https://bandyresultat.se/maraton/records/streaks?women=${women}`
  const description = `Rekordsviter i bandyns Elitserie för ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
