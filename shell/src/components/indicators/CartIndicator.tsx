import { useCartCount } from '../../hooks/useCartCount'
import { subscribeToCartDeltas } from '../../utils/cart'
import CountIndicator from './CountIndicator'

function CartIndicator() {
  return (
    <CountIndicator
      count={useCartCount()}
      subscribeToChanges={subscribeToCartDeltas}
    />
  )
}

export default CartIndicator
