import { Route, Routes } from 'react-router'
import {
  CART_ROUTE,
  CHECKOUT_LOGIN_ROUTE,
  CHECKOUT_REGISTER_ROUTE,
  CHECKOUT_SUCCESS_ROUTE,
} from './constants/routes'
import CartPage from './pages/CartPage'
import CheckoutLoginPage from './pages/CheckoutLoginPage'
import CheckoutSuccessPage from './pages/CheckoutSuccessPage'
import './remote.css'

function App() {
  return (
    <Routes>
      <Route path={CART_ROUTE} element={<CartPage />} />
      <Route path={CHECKOUT_LOGIN_ROUTE} element={<CheckoutLoginPage />} />
      <Route path={CHECKOUT_REGISTER_ROUTE} element={<CheckoutLoginPage />} />
      <Route path={CHECKOUT_SUCCESS_ROUTE} element={<CheckoutSuccessPage />} />
      <Route path="*" element={null} />
    </Routes>
  )
}

export default App
