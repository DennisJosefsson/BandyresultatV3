import type { T as FavTeam } from '@/lib/cookieFunctions/favTeams'
import { setFavTeamsServerFn } from '@/lib/cookieFunctions/favTeams'
import { useRouter } from '@tanstack/react-router'
import type { PropsWithChildren } from 'react'
import { createContext, use } from 'react'

type CookieContext = {
  favTeams: FavTeam
  setFavTeams: (val: FavTeam) => void
}
type Props = PropsWithChildren<{
  favTeams: FavTeam
}>

const CookieContext = createContext<CookieContext | null>(
  null,
)

export function CookieProvider({
  children,
  favTeams,
}: Props) {
  const router = useRouter()

  function setFavTeams(val: FavTeam) {
    setFavTeamsServerFn({ data: val }).then(() =>
      router.invalidate(),
    )
  }

  return (
    <CookieContext
      value={{
        favTeams,
        setFavTeams,
      }}
    >
      {children}
    </CookieContext>
  )
}

export function useCookies() {
  const val = use(CookieContext)
  if (!val)
    throw new Error(
      'useCookies called outside of CookieProvider!',
    )
  return val
}
