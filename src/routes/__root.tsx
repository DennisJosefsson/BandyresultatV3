import DefaultErrorComponent from '@/components/ErrorComponents/DefaultErrorComponent'
import { RootNotFound } from '@/components/ErrorComponents/DefaultNotFound'
import { ErrorShell } from '@/components/ErrorComponents/ErrorPage'
import { TooltipProvider } from '@/components/base/ui/tooltip'
import { CookieProvider } from '@/lib/contexts/cookieContext'
import { ThemeProvider } from '@/lib/contexts/themeContext'
import { getFavTeamsServerFn } from '@/lib/cookieFunctions/favTeams'
import { getSortGamesServerFn } from '@/lib/cookieFunctions/sortGames'
import { getSortPlayedGamesServerFn } from '@/lib/cookieFunctions/sortPlayedGames'
import { getSortPlayoffGamesServerFn } from '@/lib/cookieFunctions/sortPlayoffGames'
import { getSortUnplayedGamesServerFn } from '@/lib/cookieFunctions/sortUnplayedGames'
import { getThemeServerFn } from '@/lib/cookieFunctions/theme'
import type { QueryClient } from '@tanstack/react-query'
import type { ErrorComponentProps } from '@tanstack/react-router'
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  retainSearchParams,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { z } from 'zod'
import ClerkProvider from '../integrations/clerk/provider'
import appCss from '../styles.css?url'

interface MyRouterContext {
  queryClient: QueryClient
  sidebarSection:
    | 'seasons'
    | 'year'
    | 'teams'
    | 'singleTeam'
    | 'search'
    | 'dashboard'
    | 'about'
    | 'maraton'
    | undefined
}

const searchWomen = z.object({
  women: z.boolean().catch(false),
})

export const Route =
  createRootRouteWithContext<MyRouterContext>()({
    staticData: {
      breadcrumb: 'Bandyresultat',
    },
    head: () => ({
      meta: [
        {
          charSet: 'utf-8',
        },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1',
        },
        {
          title: 'Bandyresultat',
        },
        {
          name: 'description',
          content:
            'Samlade bandyresultat, från 1907 och framåt.',
        },
        {
          property: 'og:title',
          content: 'Bandyresultat',
        },
        {
          property: 'og:type',
          content: 'website',
        },
        {
          property: 'og:url',
          content: 'https://www.bandyresultat.se/',
        },
        {
          property: 'og:image',
          content:
            'https://github.com/DennisJosefsson/WebsiteImages/blob/main/bandyresultat.jpg?raw=true',
        },
      ],
      links: [
        {
          rel: 'stylesheet',
          href: appCss,
        },
        {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: '/apple-touch-icon.png',
        },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '32x32',
          href: '/favicon-32x32.png',
        },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '16x16',
          href: '/favicon-16x16.png',
        },
        { rel: 'icon', href: '/favicon.ico' },
        {
          rel: 'manifest',
          href: '/site.webmanifest',
        },
      ],
    }),
    validateSearch: searchWomen,
    search: {
      middlewares: [retainSearchParams(['women'])],
    },
    loader: async () => {
      const [
        favTeams,
        sortGames,
        sortPlayoffGames,
        sortPlayedGames,
        sortUnplayedGames,
        theme,
      ] = await Promise.all([
        getFavTeamsServerFn(),
        getSortGamesServerFn(),
        getSortPlayoffGamesServerFn(),
        getSortPlayedGamesServerFn(),
        getSortUnplayedGamesServerFn(),
        getThemeServerFn(),
      ])
      return {
        favTeams,
        theme,
        sortGames,
        sortPlayoffGames,
        sortPlayedGames,
        sortUnplayedGames,
      }
    },
    notFoundComponent: RootNotFound,
    errorComponent: ErrorComponent,
    shellComponent: RootDocument,
  })

/** For when the loader fails, as this also surrounds the error page. */
const defaultSettings = {
  theme: 'system',
  sortGames: 'unplayed',
  sortPlayoffGames: 'unplayed',
  sortPlayedGames: 'desc',
  sortUnplayedGames: 'desc',
} as const

function useSettings() {
  const settings:
    | ReturnType<typeof Route.useLoaderData>
    | undefined = Route.useLoaderData()
  return settings ?? { ...defaultSettings, favTeams: [] }
}

function RootDocument({
  children,
}: {
  children: ReactNode
}) {
  const {
    favTeams,
    theme,
    sortGames,
    sortPlayoffGames,
    sortPlayedGames,
    sortUnplayedGames,
  } = useSettings()

  return (
    <html
      className={theme}
      lang="sv"
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
      </head>
      <body>
        <ClerkProvider>
          <ThemeProvider theme={theme}>
            <CookieProvider
              favTeams={favTeams}
              sortGames={sortGames}
              sortPlayoffGames={sortPlayoffGames}
              sortPlayedGames={sortPlayedGames}
              sortUnplayedGames={sortUnplayedGames}
            >
              <TooltipProvider>
                {children}
              </TooltipProvider>
            </CookieProvider>
          </ThemeProvider>
        </ClerkProvider>

        <Scripts />
      </body>
    </html>
  )
}

function ErrorComponent({ error }: ErrorComponentProps) {
  return (
    <ErrorShell>
      <DefaultErrorComponent error={error} />
    </ErrorShell>
  )
}
