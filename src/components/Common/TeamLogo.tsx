import { useTheme } from '@/lib/contexts/themeContext'
import { clientEnv } from '@/lib/env/clientEnv'
import type { LogoSize } from '@/lib/utils/logoKey'
import { logoKey } from '@/lib/utils/logoKey'
import { cn } from '@/lib/utils/utils'
import type {
  DetailedHTMLProps,
  ObjectHTMLAttributes,
} from 'react'

interface TeamLogoProps extends DetailedHTMLProps<
  ObjectHTMLAttributes<HTMLObjectElement>,
  HTMLObjectElement
> {
  size: LogoSize
  logoId: number | null | undefined
  hasDark: boolean | null | undefined
}

const img_cdn = clientEnv.VITE_IMG_CDN

const TeamLogo = ({
  logoId,
  size,
  hasDark,
  ...props
}: TeamLogoProps) => {
  const { theme } = useTheme()

  const fallbackUrl = `/logos/teams/${size}/default_${size}x${size}.png`
  const imgUrl = logoId
    ? `${img_cdn}/${logoKey({ logoId, size, dark: theme === 'dark' && Boolean(hasDark) })}`
    : fallbackUrl
  return (
    <object
      data={imgUrl}
      type="image/png"
      className={cn('object-scale-down', props.className)}
      {...props}
    >
      <img
        title={props.title ? props.title : 'Default logo'}
        alt={props.title ? props.title : 'Default logo'}
        className={cn('object-scale-down', props.className)}
        src={fallbackUrl}
      />
    </object>
  )
}

export default TeamLogo
