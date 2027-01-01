export const getScoredMeta = ({ women }: { women: boolean }) => {
  const breadCrumb = `Gjorda mål`
  const title = `Bandyresultat - Rekord gjorda mål - ${women === true ? 'Damer' : 'Herrar'}`
  const url = `https://bandyresultat.se/maraton/records/scored?women=${women}`
  const description = `Rekord i antalet gjorda mål i bandyns Elitserie för ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
