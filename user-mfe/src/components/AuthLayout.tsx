import type { ReactNode } from 'react'

type AuthLayoutProps = {
  title: string
  children: ReactNode
}

export default function AuthLayout({ title, children }: AuthLayoutProps) {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="text-foreground text-center text-base tracking-wide uppercase">
        {title}
      </h1>
      <div className="mt-8">{children}</div>
    </div>
  )
}
