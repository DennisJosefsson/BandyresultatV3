import { createContext, use, useEffect } from 'react'

type SwedishTexts = {
  /** False until there is no longer a reason to wait for the texts. */
  isReady: boolean
  load: () => void
}

export const SwedishTextsContext = createContext<SwedishTexts | null>(null)

/**
 * Loads the Swedish texts of Clerk's components. They are large and most
 * visitors never see such a component, so everything that shows one calls this.
 */
export function useSwedishTexts() {
  const context = use(SwedishTextsContext)
  if (!context) throw new Error('useSwedishTexts must be used within the ClerkProvider')

  const { isReady, load } = context
  useEffect(() => load(), [load])

  return isReady
}
