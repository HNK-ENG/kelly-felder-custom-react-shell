import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

type DrawerProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
}

export default function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
}: DrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !open) return

    dialog.showModal()
    // Keep the page behind the drawer from scrolling.
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'

    return () => {
      dialog.close()
      root.style.overflow = previousOverflow
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="bg-background text-foreground backdrop:bg-background-overlay m-0 ml-auto h-dvh max-h-none w-full max-w-sm p-0 transition-transform duration-300 ease-out starting:open:translate-x-full"
    >
      {open && (
        <div className="flex h-full flex-col">
          <div className="border-border flex items-center justify-between border-b px-4 py-4 sm:px-6">
            <h2
              id={titleId}
              className="text-sm font-semibold tracking-wide uppercase"
            >
              {title}
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="text-foreground hover:text-primary-hover"
            >
              <X size={20} strokeWidth={1.5} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
            {children}
          </div>
          {footer && (
            <div className="border-border border-t px-4 py-4 sm:px-6">
              {footer}
            </div>
          )}
        </div>
      )}
    </dialog>
  )
}
