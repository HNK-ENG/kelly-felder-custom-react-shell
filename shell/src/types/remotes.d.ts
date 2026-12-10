// Types for the federated remotes the shell consumes. The @module-federation
// Vite plugin runs with `dts: false`, so the host declares the remote module
// shapes itself rather than fetching generated .d.ts files from the MFEs.
declare module 'productMfe/App' {
  import type { ComponentType } from 'react'
  const App: ComponentType<{ page?: 'recommendation' }>
  export default App
}

declare module 'cartMfe/App' {
  import type { ComponentType } from 'react'
  const App: ComponentType<{ page?: never }>
  export default App
}

declare module 'userMfe/App' {
  import type { ComponentType } from 'react'
  const App: ComponentType<{ page?: 'login' | 'register' }>
  export default App
}
