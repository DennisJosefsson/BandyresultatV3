import { createEnv } from '@t3-oss/env-core'
import { zd } from '../utils/zod'

export const serverEnv = createEnv({
  server: {
    DB_TEST_URL: zd.string().min(1).optional(),
  },
  runtimeEnv: process.env,
  isServer: typeof window === 'undefined',
})
