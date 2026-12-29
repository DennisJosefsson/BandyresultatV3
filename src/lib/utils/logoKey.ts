export const logoSizes = [32, 64, 128, 256] as const

export type LogoSize = (typeof logoSizes)[number]

/** The name of a logo in the R2 bucket, and its path on the CDN. */
export const logoKey = ({
  logoId,
  size,
  dark,
}: {
  logoId: number
  size: LogoSize
  dark: boolean
}) => `${size}/${logoId}${dark ? '_dark' : ''}_${size}x${size}.png`
