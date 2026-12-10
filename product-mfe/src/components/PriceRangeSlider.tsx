import { useState, type ChangeEvent } from 'react'
import type { PriceRange } from '../types/catalog'
import { formatPrice } from '../utils/formatPrice'
import { positionInRange } from '../utils/priceRange'

type Thumb = 'min' | 'max'

type PriceRangeSliderProps = {
  bounds: PriceRange
  value: PriceRange
  step?: number
  onChange: (value: PriceRange) => void
  onCommit: () => void
}

const inputClass = [
  'pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent focus-visible:outline-none',
  '[&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full',
  '[&::-moz-range-thumb]:bg-foreground [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0',
  'focus-visible:[&::-webkit-slider-thumb]:ring-focus focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-offset-2',
  'focus-visible:[&::-moz-range-thumb]:ring-focus focus-visible:[&::-moz-range-thumb]:ring-2 focus-visible:[&::-moz-range-thumb]:ring-offset-2',
].join(' ')

export default function PriceRangeSlider({
  bounds,
  value,
  step = 1,
  onChange,
  onCommit,
}: PriceRangeSliderProps) {
  const [activeThumb, setActiveThumb] = useState<Thumb>('max')

  const move = (thumb: Thumb, next: number) => {
    setActiveThumb(thumb)
    onChange(
      thumb === 'min'
        ? { min: Math.min(next, value.max), max: value.max }
        : { min: value.min, max: Math.max(next, value.min) },
    )
  }

  const inputProps = (thumb: Thumb) => ({
    type: 'range',
    min: bounds.min,
    max: bounds.max,
    step,
    value: value[thumb],
    'aria-label': thumb === 'min' ? 'Minimum price' : 'Maximum price',
    'aria-valuetext': formatPrice(value[thumb]),
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      move(thumb, Number(event.target.value)),
    onPointerUp: onCommit,
    onKeyUp: onCommit,
    className: `${inputClass} ${activeThumb === thumb ? 'z-20' : 'z-10'}`,
  })

  return (
    <div className="relative h-6">
      <div className="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2">
        <div className="bg-border absolute inset-0" />
        <div
          className="bg-foreground absolute inset-y-0"
          style={{
            left: `${positionInRange(value.min, bounds)}%`,
            right: `${100 - positionInRange(value.max, bounds)}%`,
          }}
        />
      </div>
      <input {...inputProps('min')} />
      <input {...inputProps('max')} />
    </div>
  )
}
