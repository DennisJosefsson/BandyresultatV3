export const getGeneralStatsMeta = ({ women }: { women: boolean }) => {
  const breadCrumb = `Statistik`
  const title = `Bandyresultat - Statistik Elitserien - ${women === true ? 'Damer' : 'Herrar'}`
  const url = `https://bandyresultat.se/maraton/records/stats?women=${women}`
  const description = `Statistik för bandyns Elitserie för ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
