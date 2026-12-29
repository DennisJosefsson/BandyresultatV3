import { max } from 'drizzle-orm'
import { createServerFn } from '@tanstack/react-start'
import { addTeamLogoObject } from '@/lib/types/team'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { authMiddleware } from '@/lib/middlewares/auth/authMiddleware'
import { teamlogos } from '@/db/schema'
import { db } from '@/db'
import { createLogoFiles, storeLogoFiles } from './logoFiles'

export const addTeamLogo = createServerFn({
  method: 'POST',
})
  .middleware([authMiddleware, errorMiddleware])
  .validator((data: FormData) => addTeamLogoObject.parse(Object.fromEntries(data)))
  .handler(async ({ data: { logo, darkLogo } }) => {
    try {
      const files = await createLogoFiles(logo)
      const darkFiles = darkLogo ? await createLogoFiles(darkLogo) : undefined

      // The files are saved before the row is committed, so that a logo in the
      // database always has its files. If saving them fails, the id is still
      // free and the next attempt replaces whatever was saved.
      const logoId = await db.transaction(async (tx) => {
        const [last] = await tx.select({ logoId: max(teamlogos.logoId) }).from(teamlogos)
        const newLogoId = (last.logoId ?? 0) + 1

        await tx.insert(teamlogos).values({ logoId: newLogoId, hasDark: Boolean(darkFiles) })
        await storeLogoFiles(files, { logoId: newLogoId, dark: false })
        if (darkFiles) await storeLogoFiles(darkFiles, { logoId: newLogoId, dark: true })

        return newLogoId
      })

      return {
        status: 200,
        message: `Ny logga med logoId ${logoId} inlagd.`,
      }
    } catch (error) {
      catchError(error)
    }
  })
