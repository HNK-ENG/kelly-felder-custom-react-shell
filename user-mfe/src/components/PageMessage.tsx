import type { ReactNode } from 'react'

type PageMessageProps = {
  title: string
  children?: ReactNode // optional supporting content under the title
}

export default function PageMessage({ title, children }: PageMessageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
      <h2 className="text-foreground font-serif text-2xl tracking-wide uppercase">
        {title}
      </h2>
      {children && (
        <div className="text-foreground-muted mt-4 text-sm">{children}</div>
      )}
    </div>
  )
}
