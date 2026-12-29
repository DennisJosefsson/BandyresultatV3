import { eq } from 'drizzle-orm'
import { createServerFn } from '@tanstack/react-start'
import { editTeamLogoObject } from '@/lib/types/team'
import { errorMiddleware } from '@/lib/middlewares/errors/errorMiddleware'
import { catchError } from '@/lib/middlewares/errors/catchError'
import { authMiddleware } from '@/lib/middlewares/auth/authMiddleware'
import { teamlogos } from '@/db/schema'
import { db } from '@/db'
import { createLogoFiles, storeLogoFiles } from './logoFiles'

export const editTeamLogo = createServerFn({
  method: 'POST',
})
  .middleware([authMiddleware, errorMiddleware])
  .validator((data: FormData) =>
    editTeamLogoObject.parse({
      ...Object.fromEntries(data),
      hasDark: data.get('hasDark') === 'true',
    }),
  )
  .handler(async ({ data: { teamlogoId, hasDark, logo, darkLogo } }) => {
    try {
      const files = logo ? await createLogoFiles(logo) : undefined
      const darkFiles = darkLogo ? await createLogoFiles(darkLogo) : undefined

      const { logoId, hadDark } = await db.transaction(async (tx) => {
        const current = await tx.query.teamlogos.findFirst({
          where: eq(teamlogos.teamlogoId, teamlogoId),
        })
        if (!current) {
          throw new Error('Logo-id finns inte.')
        }

        await tx
          .update(teamlogos)
          .set({ hasDark: hasDark || Boolean(darkFiles) })
          .where(eq(teamlogos.teamlogoId, teamlogoId))
        if (files) await storeLogoFiles(files, { logoId: current.logoId, dark: false })
        if (darkFiles) await storeLogoFiles(darkFiles, { logoId: current.logoId, dark: true })

        return { logoId: current.logoId, hadDark: current.hasDark }
      })

      // The CDN keeps an image for two hours and browsers for four.
      const isReplaced = files || (darkFiles && hadDark)
      return {
        status: 200,
        message:
          `TeamLogo med logoId ${logoId} ändrades.` +
          (isReplaced ? ' Den gamla bilden kan visas i upp till sex timmar.' : ''),
      }
    } catch (error) {
      catchError(error)
    }
  })
