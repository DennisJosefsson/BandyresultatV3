import type { LogoSize } from '@/lib/utils/logoKey'
import { logoKey, logoSizes } from '@/lib/utils/logoKey'
import { IMAGES, LOGOS } from '@/lib/bindings'

const LARGEST_SIZE = 256

type LogoFile = { size: LogoSize; bytes: ArrayBuffer }

const readImageInfo = async (file: File) => {
  try {
    return await IMAGES.info(file.stream())
  } catch (error) {
    throw new Error('Bilden kunde inte läsas.', { cause: error })
  }
}

/** Checks an uploaded logo and creates every size of it, without saving anything. */
export const createLogoFiles = async (file: File): Promise<Array<LogoFile>> => {
  const { format, width, height } = await readImageInfo(file)

  if (format !== 'image/png') {
    throw new Error('Bilden måste vara en PNG-fil.')
  }
  if (!width || width !== height) {
    throw new Error('Bilden måste vara kvadratisk.')
  }
  if (width < LARGEST_SIZE) {
    throw new Error(`Bilden måste vara minst ${LARGEST_SIZE}x${LARGEST_SIZE} pixlar.`)
  }

  return Promise.all(
    logoSizes.map(async (size) => {
      if (size === width) return { size, bytes: await file.arrayBuffer() }

      const image = await IMAGES.input(file.stream())
        .transform({ width: size, height: size, fit: 'scale-down' })
        .output({ format: 'image/png' })
      return { size, bytes: await image.response().arrayBuffer() }
    }),
  )
}

/** Saves the files in the bucket and replaces any with the same names. */
export const storeLogoFiles = async (
  files: Array<LogoFile>,
  { logoId, dark }: { logoId: number; dark: boolean },
) => {
  await Promise.all(
    files.map(({ size, bytes }) =>
      LOGOS.put(logoKey({ logoId, size, dark }), bytes, {
        httpMetadata: { contentType: 'image/png' },
      }),
    ),
  )
}
