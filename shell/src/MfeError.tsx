import { RemoteLoadError } from './remoteLoadError'

type MfeErrorProps = {
  label: string
  error: unknown
  onRetry: () => void
}

export default function MfeError({ label, error, onRetry }: MfeErrorProps) {
  const notLoaded = error instanceof RemoteLoadError

  return (
    <div
      role="alert"
      className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 lg:px-8"
    >
      <h2 className="text-foreground font-serif text-xl tracking-wide uppercase">
        {notLoaded
          ? `We couldn't load ${label}`
          : `Something went wrong with ${label}`}
      </h2>
      <p className="text-foreground-muted mt-4 text-sm">
        {notLoaded
          ? 'This part of the page is temporarily unavailable. The rest of the site still works.'
          : 'This part of the page stopped working. The rest of the site still works.'}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="text-foreground hover:text-primary-hover mt-4 cursor-pointer text-sm underline"
      >
        Try again
      </button>
    </div>
  )
}
