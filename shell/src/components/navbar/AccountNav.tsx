import type { ComponentType } from 'react'
import { Heart, ShoppingBag, User, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { accountLinks } from '../../constants/navigation'
import CartIndicator from '../indicators/CartIndicator'
import FavoritesIndicator from '../indicators/FavoritesIndicator'

const accountIcons: Record<string, LucideIcon> = {
  Favorites: Heart,
  Cart: ShoppingBag,
  Account: User,
}

const accountIconOverlays: Partial<Record<string, ComponentType>> = {
  Favorites: FavoritesIndicator,
  Cart: CartIndicator,
}

function AccountNav() {
  return (
    <nav aria-label="Account" className="flex shrink-0 items-center gap-5">
      {accountLinks.map(({ label, path }) => {
        const Icon = accountIcons[label]
        const Overlay = accountIconOverlays[label]
        return (
          <Link
            key={label}
            to={path}
            aria-label={label}
            className="text-foreground hover:text-primary-hover relative"
          >
            <Icon size={20} strokeWidth={1.5} />
            {Overlay && <Overlay />}
          </Link>
        )
      })}
    </nav>
  )
}

export default AccountNav
