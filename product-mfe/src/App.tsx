import { Routes, Route } from 'react-router'
import ProductDetail from './pages/ProductDetail'
import './remote.css'
import LandingPage from './pages/LandingPage'
import ProductsPage from './pages/ProductsPage'
import FavoritesPage from './pages/FavoritesPage'
import {
  FAV_PRODUCTS_LISTING_ROUTE,
  PRODUCTS_LISTING_ROUTE,
  productDetailPath,
} from './constants/routes'
import { sharedPages, type SharedPageName } from './manifest'

type AppProps = {
  page?: SharedPageName
}

function App({ page }: AppProps) {
  if (page) {
    const NamedPage = sharedPages[page]
    return NamedPage ? <NamedPage /> : null
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path={PRODUCTS_LISTING_ROUTE} element={<ProductsPage />} />
      <Route path={FAV_PRODUCTS_LISTING_ROUTE} element={<FavoritesPage />} />
      <Route
        path={productDetailPath(':productId')}
        element={<ProductDetail />}
      />
      <Route path="*" element={null} />
    </Routes>
  )
}

export default App
