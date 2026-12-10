import { useEffect, useEffectEvent, useRef, useState } from 'react'
import CountBadge from './CountBadge'
import FloatingDelta from './FloatingDelta'

type Float = { id: number; delta: number }

type CountIndicatorProps = {
  count: number
  subscribeToChanges: (onChange: (delta: number) => void) => () => void
}

function CountIndicator({ count, subscribeToChanges }: CountIndicatorProps) {
  const [floats, setFloats] = useState<Float[]>([])
  const [popKey, setPopKey] = useState(0)
  const nextFloatId = useRef(0)

  const handleChange = useEffectEvent((delta: number) => {
    const float: Float = { id: nextFloatId.current++, delta }
    setFloats((current) => [...current, float])
    setPopKey((key) => key + 1)
  })

  useEffect(() => subscribeToChanges(handleChange), [subscribeToChanges])

  const removeFloat = (id: number) =>
    setFloats((current) => current.filter((float) => float.id !== id))

  return (
    <>
      <CountBadge count={count} popKey={popKey} />
      {floats.map(({ id, delta }) => (
        <FloatingDelta key={id} delta={delta} onDone={() => removeFloat(id)} />
      ))}
    </>
  )
}

export default CountIndicator
