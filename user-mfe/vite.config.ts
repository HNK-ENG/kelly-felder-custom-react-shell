import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { federation } from '@module-federation/vite'

// react, react-dom and react-router come from the share scope. `singleton`
// means the shell's copy wins when this MFE runs inside the shell, so there
// is exactly one React and one router on the page; standalone, this MFE is
// the only provider and uses its own.
const shared = {
  react: { singleton: true },
  'react-dom': { singleton: true },
  'react-router': { singleton: true },
}

// Reads a server setting from .env (or the real environment). These have no
// VITE_ prefix, so they stay in this config and never reach browser code.
function required(env: Record<string, string>, key: string) {
  const value = env[key]
  if (!value) throw new Error(`${key} is not set. Add it to user-mfe/.env.`)
  return value
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const host = required(env, 'MFE_HOST').replace(/\/+$/, '')
  const port = Number(required(env, 'MFE_PORT'))

  return {
    plugins: [
      react(),
      tailwindcss(),
      babel({ presets: [reactCompilerPreset()] }),
      federation({
        name: 'userMfe',
        filename: 'remoteEntry.js',
        exposes: {
          './App': './src/App.tsx',
        },
        shared,
        dts: false,
      }),
    ],
    build: {
      target: 'esnext',
    },
    // `cors` and `origin` let the shell fetch this remote's entry and
    // its chunks in dev.
    server: {
      port,
      strictPort: true,
      cors: true,
      origin: `${host}:${port}`,
    },
    preview: {
      port,
      strictPort: true,
      cors: true,
    },
  }
})
