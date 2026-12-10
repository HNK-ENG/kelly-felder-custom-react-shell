import { Route, Routes } from 'react-router'
import RedirectIfLoggedIn from './components/RedirectIfLoggedIn'
import {
  LOGIN_ROUTE,
  REGISTER_ROUTE,
  USER_ROUTE,
  VERIFY_ROUTE,
} from './constants/routes'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import UserPage from './pages/UserPage'
import VerifyLoginPage from './pages/VerifyLoginPage'
import './remote.css'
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
      <Route
        path={LOGIN_ROUTE}
        element={
          <RedirectIfLoggedIn>
            <LoginPage />
          </RedirectIfLoggedIn>
        }
      />
      {/* Not guarded: a new magic link replaces the stored token. */}
      <Route path={VERIFY_ROUTE} element={<VerifyLoginPage />} />
      <Route
        path={REGISTER_ROUTE}
        element={
          <RedirectIfLoggedIn>
            <RegisterPage />
          </RedirectIfLoggedIn>
        }
      />
      <Route path={USER_ROUTE} element={<UserPage />} />
      <Route path="*" element={null} />
    </Routes>
  )
}

export default App
