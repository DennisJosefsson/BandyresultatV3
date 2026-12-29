import { clientEnv } from '@/lib/env/clientEnv'
import { logoKey } from '@/lib/utils/logoKey'
import { useTheme } from '@/lib/contexts/themeContext'

type ListLogoProps = {
  logoId: number | null | undefined
  hasDark: boolean | null | undefined
}

/**
 * A small logo beside a name in a long list. Unlike TeamLogo it is not loaded
 * until it is about to be seen, and it leaves an empty space if there is none.
 */
const ListLogo = ({ logoId, hasDark }: ListLogoProps) => {
  const { theme } = useTheme()

  if (!logoId) return <span className="size-6 shrink-0" />

  const key = logoKey({ logoId, size: 32, dark: theme === 'dark' && Boolean(hasDark) })

  return (
    <img
      src={`${clientEnv.VITE_IMG_CDN}/${key}`}
      alt=""
      width={24}
      height={24}
      loading="lazy"
      className="size-6 shrink-0 object-scale-down"
    />
  )
}

export default ListLogo
