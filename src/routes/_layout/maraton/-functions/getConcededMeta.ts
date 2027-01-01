export const getConcededMeta = ({ women }: { women: boolean }) => {
  const breadCrumb = `Insläppta mål`
  const title = `Bandyresultat - Rekord insläppta mål - ${women === true ? 'Damer' : 'Herrar'}`
  const url = `https://bandyresultat.se/maraton/records/conceded?women=${women}`
  const description = `Rekord i antalet insläppta mål i bandyns Elitserie för ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
