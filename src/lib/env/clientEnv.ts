import { createEnv } from '@t3-oss/env-core'
import { zd } from '../utils/zod'
export const clientEnv = createEnv({
  runtimeEnv: import.meta.env,
  clientPrefix: 'VITE_',
  client: {
    VITE_CLERK_PUBLISHABLE_KEY: zd.string().min(1),
    VITE_SITE_DEV_HOST: zd.string().min(1),
    VITE_SITE_PROD_URL: zd.string().min(1),
    VITE_IMG_CDN: zd.string().min(1),
    // Without it, the maps work but say that a key is required.
    VITE_CARTO_KEY: zd.string().min(1).optional(),
  },
})
