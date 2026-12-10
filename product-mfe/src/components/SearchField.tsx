import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Search, X } from 'lucide-react'

const DEBOUNCE_MS = 400

type SearchFieldProps = {
  value: string
  onSearch: (search: string) => void
}

export default function SearchField({ value, onSearch }: SearchFieldProps) {
  const inputId = useId()
  const [open, setOpen] = useState(value !== '')
  const [draft, setDraft] = useState(value)
  const [sent, setSent] = useState(value)
  const [seen, setSeen] = useState(value)
  if (value !== seen) {
    setSeen(value)
    if (value !== sent) {
      setSent(value)
      setDraft(value)
      if (value !== '') setOpen(true)
    }
  }

  useEffect(() => {
    const search = draft.trim()
    if (search === sent) return
    const timer = setTimeout(() => {
      setSent(search)
      onSearch(search)
    }, DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [draft, sent, onSearch])

  const inputRef = useRef<HTMLInputElement | null>(null)
  const focusOnMount = useRef(false)
  const attachInput = (input: HTMLInputElement | null) => {
    inputRef.current = input
    if (input && focusOnMount.current) {
      focusOnMount.current = false
      input.focus()
    }
  }

  const openField = () => {
    focusOnMount.current = true
    setOpen(true)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const search = draft.trim()
    if (search !== sent) {
      setSent(search)
      onSearch(search)
    }
    inputRef.current?.blur()
  }

  const clear = () => {
    setDraft('')
    setOpen(false)
    if (sent !== '') {
      setSent('')
      onSearch('')
    }
  }

  return (
    <form role="search" onSubmit={submit} className="flex items-center gap-2">
      {open && (
        <div className="border-border flex items-center gap-1 border-b">
          <label htmlFor={inputId} className="sr-only">
            Search products
          </label>
          <input
            ref={attachInput}
            id={inputId}
            type="text"
            enterKeyHint="search"
            autoComplete="off"
            placeholder="Search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') clear()
            }}
            className="text-foreground placeholder:text-foreground-muted w-32 bg-transparent py-1 text-sm focus:outline-none sm:w-56"
          />
          <button
            type="button"
            aria-label="Clear search"
            onClick={clear}
            className="text-foreground-muted hover:text-primary-hover"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
      )}
      <button
        type={open ? 'submit' : 'button'}
        aria-label="Search"
        onClick={open ? undefined : openField}
        className="text-foreground hover:text-primary-hover"
      >
        <Search size={20} strokeWidth={1.5} />
      </button>
    </form>
  )
}
