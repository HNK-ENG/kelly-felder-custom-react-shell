import type { ComponentType } from 'react'
import RecommendationAtCart from './pages/RecommendationAtCart'

export const RECOMMENDATION = 'recommendation'

export type SharedPageName = typeof RECOMMENDATION

export type SharedPages = Record<SharedPageName, ComponentType>

export const sharedPages: SharedPages = {
  [RECOMMENDATION]: RecommendationAtCart,
}
