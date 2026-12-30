import { clientEnv } from '@/lib/env/clientEnv'
import { svSE } from '@clerk/localizations'
import { ClerkProvider } from '@clerk/react'
import { shadcn } from '@clerk/ui/themes'
// import '@clerk/ui/themes/shadcn.css'

const PUBLISHABLE_KEY = clientEnv.VITE_CLERK_PUBLISHABLE_KEY
if (!PUBLISHABLE_KEY) {
  throw new Error(
    'Add your Clerk Publishable Key to the .env.local file',
  )
}

export default function AppClerkProvider({
  children,
}: {
  children: React.ReactNode
}) {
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
      localization={svSE}
    >
      {children}
    </ClerkProvider>
  )
}
