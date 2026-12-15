import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { applicationsOpen } from '../config'
import { c } from '../content'
import { prefersStill } from '../lib/motion'
import { runLight } from '../light'

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    let gone = false
    let stop: (() => void) | undefined
    // without WebGL the picture underneath stays as it is
    const lost = () => setLive(false)
    el.addEventListener('webglcontextlost', lost)
    runLight(el, prefersStill()).then((end) => {
      if (gone) end()
      else { stop = end; setLive(true) }
    }).catch(lost)
    return () => { gone = true; stop?.(); el.removeEventListener('webglcontextlost', lost) }
  }, [])

  const h = c.hero
  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1>{h.title}</h1>
          <p>{h.body}</p>
          <Link className="btn" to="/join" data-cta>{applicationsOpen() ? c.cta.open : c.cta.closed}</Link>
        </div>
        <div className="stage">
          <div className="stage-art">
            <img src="/mark/base.webp" srcSet="/mark/base-900.webp 900w, /mark/base.webp 1600w" sizes="(max-width: 960px) 118vw, 900px" width="1600" height="1600" alt={h.alt} fetchPriority="high" />
            <canvas ref={canvas} data-live={live} aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  )
}
