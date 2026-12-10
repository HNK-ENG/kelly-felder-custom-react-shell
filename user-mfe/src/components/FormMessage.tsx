import type { ReactNode } from 'react'

type FormMessageProps = {
  tone: 'info' | 'error'
  children: ReactNode
}

export default function FormMessage({ tone, children }: FormMessageProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`bg-background-alt mt-6 p-4 text-sm ${
        tone === 'error' ? 'text-error' : 'text-foreground'
      }`}
    >
      {children}
    </div>
  )
}
