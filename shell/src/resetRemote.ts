import { getInstance } from '@module-federation/runtime'
import { CART, PRODUCT, USER, type MfeName } from './shellRoutes'

const REMOTE_ALIASES: Record<MfeName, string> = {
  [PRODUCT]: 'productMfe',
  [CART]: 'cartMfe',
  [USER]: 'userMfe',
}

// Browsers remember a failed import() of a URL for the life of the page, so
// loading a remote again needs a new URL for its remoteEntry.js. This
// re-registers the remote under one, dropping what the runtime cached for it.
export function resetRemote(mfe: MfeName): void {
  const host = getInstance()
  const remote = host?.options.remotes.find(
    (candidate) => candidate.alias === REMOTE_ALIASES[mfe],
  )
  if (!host || !remote || !('entry' in remote)) return

  const entry = new URL(remote.entry)
  entry.searchParams.set('retry', String(Date.now()))
  host.registerRemotes([{ ...remote, entry: entry.href }], { force: true })
}
