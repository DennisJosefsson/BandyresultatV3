import { zd } from '@/lib/utils/zod'
import { createServerFn } from '@tanstack/react-start'
import { catchError } from './catchError'
import { insertError } from './insertError'

export const logErrorSchema = zd.object({
  name: zd.string(),
  message: zd.string(),
  body: zd.string().optional(),
  production: zd.boolean(),
  backend: zd.boolean(),
  date: zd.string(),
})

export const inputSchema = logErrorSchema.omit({
  production: true,
})

export const logError = createServerFn({ method: 'POST' })
  .validator(inputSchema)
  .handler(async ({ data }) => {
    try {
      const insertedData = await insertError(data)

      return {
        status: 200,
        message: insertedData
          .map((i) => i.message)
          .join(', '),
      }
    } catch (error) {
      catchError(error)
    }
  })
