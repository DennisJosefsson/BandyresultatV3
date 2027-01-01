export const getMaratonMeta = ({
  women,
  table,
}: {
  women: boolean
  table: 'all' | 'home' | 'away'
}) => {
  const breadCrumb = `${table === 'all' ? 'Alla matcher' : table === 'home' ? 'Hemmamatcher' : 'Bortamatcher'}`
  const title = `Bandyresultat - Maratontabell ${table === 'all' ? 'Alla' : table === 'home' ? 'Hemmamatcher' : 'Bortamatcher'} ${women === true ? 'Damer' : 'Herrar'}`
  const url = `https://bandyresultat.se/maraton/table/${table}?women=${women}`

  return { breadCrumb, meta: { title, url } }
}
