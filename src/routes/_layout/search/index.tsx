import { createFileRoute } from '@tanstack/react-router'
import { getSearchResults } from './-functions/getSearchResults'
import Search from './-components/Search'

export const Route = createFileRoute('/_layout/search/')({
  // The address holds the whole search, so that it can be shared, reloaded and
  // returned to.
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    if (!deps.submit) return null
    const results = await getSearchResults({ data: deps })
    if (!results) throw new Error('Missing search results')

    return results
  },
  head: () => ({
    meta: [
      {
        title: 'Bandyresultat - Sök',
      },
      {
        name: 'description',
        content: 'Sök resultat från bandymatcher.',
      },
      {
        property: 'og:description',
        content: 'Sök resultat från bandymatcher.',
      },
      {
        property: 'og:title',
        content: 'Bandyresultat - Sök',
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        property: 'og:url',
        content: 'https://www.bandyresultat.se/search',
      },
      {
        property: 'og:image',
        content:
          'https://github.com/DennisJosefsson/WebsiteImages/blob/main/bandyresultat.jpg?raw=true',
      },
    ],
  }),
  component: Search,
})
