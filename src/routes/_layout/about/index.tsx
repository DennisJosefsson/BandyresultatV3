import { createFileRoute } from '@tanstack/react-router'
import about from '@/assets/markdown/about.md'
import { TextPage } from '@/components/Common/TextPage'

export const Route = createFileRoute('/_layout/about/')({
  beforeLoad: () => {
    return { sidebarSection: 'about' }
  },
  staticData: { breadcrumb: 'Om sidan' },
  head: () => ({
    meta: [
      {
        title: 'Bandyresultat - Om sidan',
      },
      {
        name: 'description',
        content: 'Information om bandyresultat.se',
      },
      {
        property: 'og:description',
        content: 'Information om bandyresultat.se',
      },
      {
        property: 'og:title',
        content: 'Bandyresultat - Om sidan',
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        property: 'og:url',
        content: 'https://www.bandyresultat.se/about',
      },
      {
        property: 'og:image',
        content:
          'https://github.com/DennisJosefsson/WebsiteImages/blob/main/bandyresultat.jpg?raw=true',
      },
    ],
  }),
  component: About,
})

function About() {
  return <TextPage title="Om det här projektet" text={about} />
}
