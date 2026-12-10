import type { ComponentType } from 'react'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

export const LOGIN = 'login'
export const REGISTER = 'register'

export type SharedPageName = typeof LOGIN | typeof REGISTER

export type SharedPages = Record<SharedPageName, ComponentType>

export const sharedPages: SharedPages = {
  [LOGIN]: LoginPage,
  [REGISTER]: RegisterPage,
}
