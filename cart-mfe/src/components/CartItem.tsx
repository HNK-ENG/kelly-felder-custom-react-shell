import { Minus, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { productDetailPath } from '../constants/routes'
import type { Product } from '../types/catalog'
import { formatPrice } from '../utils/formatPrice'

type CartItemProps = {
  product: Product
  quantity: number
  onQuantityChange: (quantity: number) => void
}

export default function CartItem({
  product,
  quantity,
  onQuantityChange,
}: CartItemProps) {
  const detailPath = productDetailPath(product.id)
  const overStock = quantity > product.stockCount

  return (
    <li className="border-border flex gap-4 border-b py-6 sm:gap-6">
      <Link
        to={detailPath}
        tabIndex={-1}
        className="bg-background-alt border-border aspect-3/4 w-28 shrink-0 overflow-hidden border sm:w-36"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-foreground-muted text-xs tracking-wide uppercase">
              {product.subcategory.name}
            </p>
            <h3 className="text-foreground mt-1 text-base">
              <Link to={detailPath} className="hover:text-primary-hover">
                {product.name}
              </Link>
            </h3>
            <p className="text-foreground-muted mt-1 text-sm">
              {formatPrice(product.price)}
            </p>
          </div>
          <p className="text-foreground shrink-0 text-base font-semibold">
            {formatPrice(product.price * quantity)}
          </p>
        </div>

        {overStock && (
          <p className="text-error mt-3 text-xs">
            {product.stockCount === 0
              ? 'Out of stock'
              : `Only ${product.stockCount} left in stock`}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-4 pt-4">
          <QuantityStepper
            productName={product.name}
            quantity={quantity}
            max={product.stockCount}
            onChange={onQuantityChange}
          />
          <button
            type="button"
            onClick={() => onQuantityChange(0)}
            className="text-foreground hover:text-primary-hover text-xs underline"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}

type QuantityStepperProps = {
  productName: string
  quantity: number
  max: number
  onChange: (quantity: number) => void
}

function QuantityStepper({
  productName,
  quantity,
  max,
  onChange,
}: QuantityStepperProps) {
  const buttonClass =
    'text-foreground hover:bg-background-hover disabled:text-foreground-disabled flex size-10 items-center justify-center disabled:hover:bg-transparent'

  return (
    <div className="border-border inline-flex items-center border">
      <button
        type="button"
        aria-label={`Decrease quantity of ${productName}`}
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
        className={buttonClass}
      >
        <Minus size={16} strokeWidth={1.5} />
      </button>
      <span
        aria-live="polite"
        aria-label={`Quantity ${quantity}`}
        className="text-foreground w-8 text-center text-sm"
      >
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Increase quantity of ${productName}`}
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
        className={buttonClass}
      >
        <Plus size={16} strokeWidth={1.5} />
      </button>
    </div>
  )
}

export function CartItemSkeleton() {
  return (
    <li
      className="border-border flex animate-pulse gap-4 border-b py-6 sm:gap-6"
      aria-hidden="true"
    >
      <div className="bg-background-alt border-border aspect-3/4 w-28 shrink-0 border sm:w-36" />
      <div className="flex-1">
        <div className="bg-background-alt h-3 w-1/4" />
        <div className="bg-background-alt mt-2 h-4 w-2/3" />
        <div className="bg-background-alt mt-2 h-3 w-1/5" />
        <div className="bg-background-alt mt-8 h-10 w-28" />
      </div>
    </li>
  )
}
