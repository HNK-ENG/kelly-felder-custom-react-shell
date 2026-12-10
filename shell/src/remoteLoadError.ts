import type { MfeName } from './shellRoutes'

export class RemoteLoadError extends Error {
  readonly mfe: MfeName

  constructor(mfe: MfeName, cause: unknown) {
    super(`Could not load the ${mfe} MFE`, { cause })
    this.name = 'RemoteLoadError'
    this.mfe = mfe
  }
}
