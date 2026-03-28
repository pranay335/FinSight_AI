import { useEffect, useState } from 'react'

export function useCountUp({ end, duration, start = 0 }) {
  const [value, setValue] = useState(start)

  useEffect(() => {
    let frameId = 0
    let startTs = 0
    const delta = end - start

    const tick = (ts) => {
      if (!startTs) startTs = ts
      const progress = Math.min((ts - startTs) / duration, 1)
      setValue(start + delta * progress)
      if (progress < 1) frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [end, duration, start])

  return value
}
