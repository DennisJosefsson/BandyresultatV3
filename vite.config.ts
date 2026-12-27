import { defineConfig, loadEnv } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import babel from '@rolldown/plugin-babel'
import { cloudflare } from '@cloudflare/vite-plugin'
import { getLocalDatabaseUrl } from './src/lib/env/getLocalDatabaseUrl'

const config = defineConfig(({ command, mode, isPreview }) => {
  if (command === 'serve' || isPreview) {
    // Locally, Hyperdrive is replaced by a direct connection to this database.
    const { DB_DEVELOPMENT_URL } = loadEnv(mode, process.cwd(), 'DB_DEVELOPMENT_URL')
    process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE = getLocalDatabaseUrl(
      'DB_DEVELOPMENT_URL',
      DB_DEVELOPMENT_URL,
    )
  }

  return {
    resolve: { tsconfigPaths: true },
    plugins: [
      tailwindcss(),
      cloudflare({ viteEnvironment: { name: 'ssr' }, remoteBindings: false }),
      tanstackStart(),
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      {
        name: 'markdown-loader',
        transform(code, id) {
          if (id.slice(-3) === '.md') {
            // For .md files, get the raw content
            return {
              code: `export default ${JSON.stringify(code)};`,
              // There is no source map, as there is no code to map to.
              map: { mappings: '' },
            }
          }
        },
      },
    ],
    optimizeDeps: {
      include: ['cookie'],
    },
  }
})

export default config
