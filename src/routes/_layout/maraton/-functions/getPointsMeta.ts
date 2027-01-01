export const getPointsMeta = ({ women }: { women: boolean }) => {
  const breadCrumb = `Poäng`
  const title = `Bandyresultat - Poängrekord - ${women === true ? 'Damer' : 'Herrar'}`
  const url = `https://bandyresultat.se/maraton/records/points?women=${women}`
  const description = `Poängrekord i bandyns Elitserie för ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
