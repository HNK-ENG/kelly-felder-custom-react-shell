import type { ReactNode } from 'react'

type SubmitButtonProps = {
  pending: boolean
  children: ReactNode
}

export default function SubmitButton({ pending, children }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="bg-primary text-background hover:bg-primary-hover disabled:bg-foreground-disabled mt-6 w-full py-4 text-sm font-semibold tracking-wide uppercase"
    >
      {children}
    </button>
  )
}
