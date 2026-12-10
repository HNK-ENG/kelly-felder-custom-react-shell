import { Link } from 'react-router'
import AccountNav from './navbar/AccountNav'
import CategoryNav from './navbar/CategoryNav'

function Navbar() {
  return (
    <header className="border-border bg-background relative z-30 border-b">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-8">
          <Link
            to="/"
            className="text-foreground shrink-0 font-serif text-xl tracking-wide uppercase"
          >
            Kelly Felder
          </Link>
          <CategoryNav />
        </div>

        <AccountNav />
      </div>
    </header>
  )
}

export default Navbar
