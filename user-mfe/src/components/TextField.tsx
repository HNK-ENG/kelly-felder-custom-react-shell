import { useId, type InputHTMLAttributes } from 'react'

type TextFieldProps = {
  label: string
  error?: string
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>

export default function TextField({ label, error, ...input }: TextFieldProps) {
  const inputId = useId()
  const errorId = useId()
  return (
    <div>
      <label htmlFor={inputId} className="text-foreground block text-sm">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="border-foreground text-foreground focus:ring-foreground aria-invalid:border-error aria-invalid:ring-error mt-2 w-full border bg-transparent px-3 py-3 text-base focus:ring-1 focus:outline-none"
        {...input}
      />
      {error && (
        <p id={errorId} className="text-error mt-1 text-xs">
          {error}
        </p>
      )}
    </div>
  )
}
