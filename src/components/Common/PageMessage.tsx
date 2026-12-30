import type { ReactNode } from 'react'

/** In place of a page that has nothing to show. */
export function PageMessage({ children }: { children: ReactNode }) {
  return <p className="max-w-prose py-4 text-base font-normal">{children}</p>
}
