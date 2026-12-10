import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { federation } from '@module-federation/vite'

const shared = {
  react: { singleton: true },
  'react-dom': { singleton: true },
  'react-router': { singleton: true },
}

// Reads a setting from .env (or the real environment). These have no VITE_
// prefix, so they stay in this config and never reach browser code.
function required(env: Record<string, string>, key: string) {
  const value = env[key]
  if (!value) throw new Error(`${key} is not set. Add it to shell/.env.`)
  return value
}

const remote = (name: string, url: string) => ({
  type: 'module' as const,
  name,
  entry: `${url.replace(/\/+$/, '')}/remoteEntry.js`,
  entryGlobalName: name,
  shareScope: 'default',
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const port = Number(required(env, 'SHELL_PORT'))

  return {
    plugins: [
      react(),
      tailwindcss(),
      babel({ presets: [reactCompilerPreset()] }),
      federation({
        name: 'shell',
        remotes: {
          productMfe: remote('productMfe', required(env, 'PRODUCT_MFE_URL')),
          cartMfe: remote('cartMfe', required(env, 'CART_MFE_URL')),
          userMfe: remote('userMfe', required(env, 'USER_MFE_URL')),
        },
        shared,
        dts: false,
      }),
    ],
    build: {
      target: 'esnext',
    },
    server: {
      port,
      strictPort: true,
    },
    preview: {
      port,
      strictPort: true,
    },
  }
})
