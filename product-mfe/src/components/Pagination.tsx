import { Link, type To } from 'react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type PaginationProps = {
  currentPage: number // 1-based
  totalPages: number
  pageHref: (page: number) => To
}

type PageItem = number | 'ellipsis'

function getPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages = [1, currentPage - 1, currentPage, currentPage + 1, totalPages]
    .filter((page) => page >= 1 && page <= totalPages)
    .filter((page, index, all) => all.indexOf(page) === index)
    .sort((a, b) => a - b)

  const items: PageItem[] = []
  for (const page of pages) {
    const previous = items.at(-1)
    if (typeof previous === 'number') {
      if (page - previous === 2) items.push(previous + 1)
      else if (page - previous > 2) items.push('ellipsis')
    }
    items.push(page)
  }
  return items
}

const itemClassName = 'flex h-10 min-w-10 items-center justify-center'

export default function Pagination({
  currentPage,
  totalPages,
  pageHref,
}: PaginationProps) {
  const hasPrevious = currentPage > 1
  const hasNext = currentPage < totalPages

  return (
    <nav aria-label="Pagination" className="flex justify-center">
      <ul className="flex items-center gap-2 text-base sm:gap-6">
        <li>
          {hasPrevious ? (
            <Link
              to={pageHref(currentPage - 1)}
              aria-label="Previous page"
              className={`${itemClassName} text-foreground hover:text-primary-hover`}
            >
              <ChevronLeft size={22} strokeWidth={1.5} />
            </Link>
          ) : (
            <span aria-hidden="true" className={`${itemClassName} text-border`}>
              <ChevronLeft size={22} strokeWidth={1.5} />
            </span>
          )}
        </li>

        {getPageItems(currentPage, totalPages).map((item, index) => (
          <li key={item === 'ellipsis' ? `ellipsis-${index}` : item}>
            {item === 'ellipsis' ? (
              <span className={`${itemClassName} text-foreground-muted`}>
                …
              </span>
            ) : item === currentPage ? (
              <span
                aria-current="page"
                className={`${itemClassName} text-foreground`}
              >
                {item}
              </span>
            ) : (
              <Link
                to={pageHref(item)}
                aria-label={`Page ${item}`}
                className={`${itemClassName} text-foreground-muted hover:text-primary-hover`}
              >
                {item}
              </Link>
            )}
          </li>
        ))}

        <li>
          {hasNext ? (
            <Link
              to={pageHref(currentPage + 1)}
              aria-label="Next page"
              className={`${itemClassName} text-foreground hover:text-primary-hover`}
            >
              <ChevronRight size={22} strokeWidth={1.5} />
            </Link>
          ) : (
            <span aria-hidden="true" className={`${itemClassName} text-border`}>
              <ChevronRight size={22} strokeWidth={1.5} />
            </span>
          )}
        </li>
      </ul>
    </nav>
  )
}
