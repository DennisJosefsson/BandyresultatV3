import { clientEnv } from '@/lib/env/clientEnv'
import { ClerkProvider } from '@clerk/react'
import { shadcn } from '@clerk/ui/themes'
import { useCallback, useMemo, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { SwedishTextsContext } from './swedishTexts'
// import '@clerk/ui/themes/shadcn.css'

const PUBLISHABLE_KEY = clientEnv.VITE_CLERK_PUBLISHABLE_KEY
if (!PUBLISHABLE_KEY) {
  throw new Error(
    'Add your Clerk Publishable Key to the .env.local file',
  )
}

type Localization = ComponentProps<
  typeof ClerkProvider
>['localization']

export default function AppClerkProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [localization, setLocalization] =
    useState<Localization>()
  const [isReady, setIsReady] = useState(false)
  const isLoading = useRef(false)

  const load = useCallback(() => {
    if (isLoading.current) return
    isLoading.current = true
    import('@clerk/localizations/sv-SE')
      .then(({ svSE }) => setLocalization(svSE))
      // Logging in works in English too.
      .catch((error: unknown) =>
        console.error('Clerk texts: ', error),
      )
      .finally(() => setIsReady(true))
  }, [])

  const swedishTexts = useMemo(
    () => ({ isReady, load }),
    [isReady, load],
  )

  return (
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY}
      afterSignOutUrl="/"
      appearance={{
        cssLayerName: 'clerk',
        // Takes its colors from the variables in styles.css.
        theme: shadcn,
        variables: { borderRadius: '0' },
        elements: {
          // Fits the button text on the narrowest screens.
          card: {
            '@media (max-width: 20rem)': {
              paddingInline: '1rem',
            },
          },
          userButtonAvatarBox: {
            width: '1.125rem',
            height: '1.125rem',
          },
        },
      }}
      localization={localization}
    >
      <SwedishTextsContext value={swedishTexts}>
        {children}
      </SwedishTextsContext>
    </ClerkProvider>
  )
}
