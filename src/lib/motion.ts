import { useEffect, useRef, useState } from 'react'

export const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** True while the element is on screen. */
export function useVisible<T extends HTMLElement>(amount = 0.35) {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: amount })
    io.observe(el)
    return () => io.disconnect()
  }, [amount])
  return [ref, visible] as const
}

/** Counts up while the element is on screen. Stays at 0 for people who prefer less motion. */
export function useBeat<T extends HTMLElement>(every: number) {
  const [ref, visible] = useVisible<T>()
  const [beat, setBeat] = useState(0)
  useEffect(() => {
    if (!visible || prefersStill()) return
    const timer = setInterval(() => setBeat((b) => b + 1), every)
    return () => clearInterval(timer)
  }, [visible, every])
  return [ref, beat] as const
}
