import type { PriceRange } from '../types/catalog'

const SEPARATOR = '|'

export function parsePriceRange(value: string | null): PriceRange | null {
  const parts = value?.split(SEPARATOR)
  if (parts?.length !== 2 || parts.some((part) => part.trim() === '')) {
    return null
  }
  const [min, max] = parts.map(Number)
  if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || min > max) {
    return null
  }
  return { min, max }
}

export function serializePriceRange({ min, max }: PriceRange): string {
  return `${min}${SEPARATOR}${max}`
}

export function roundPriceRangeOutward({ min, max }: PriceRange): PriceRange {
  return { min: Math.floor(min), max: Math.ceil(max) }
}

export function clampPriceRange(
  range: PriceRange,
  bounds: PriceRange,
): PriceRange {
  const clamp = (value: number) =>
    Math.min(Math.max(value, bounds.min), bounds.max)
  return { min: clamp(range.min), max: clamp(range.max) }
}

export function isSamePriceRange(
  a: PriceRange | null,
  b: PriceRange | null,
): boolean {
  return a?.min === b?.min && a?.max === b?.max
}

export function positionInRange(value: number, bounds: PriceRange): number {
  const span = bounds.max - bounds.min
  return span === 0 ? 0 : ((value - bounds.min) / span) * 100
}
