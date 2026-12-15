import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { applicationsOpen } from '../config'
import { c } from '../content'
import { prefersStill } from '../lib/motion'
import type { World } from '../world/world'
import { Mark } from './Logo'

export function Hero() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tags = useRef<(HTMLDivElement | null)[]>([])
  const [phase, setPhase] = useState(0)
  const [state, setState] = useState<'loading' | 'live' | 'flat'>('loading')

  useEffect(() => {
    let world: World | undefined
    let gone = false
    const still = prefersStill()
    const onMove = (e: PointerEvent) => world?.setPointer((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    const onScroll = () => world?.setScroll(scrollY / innerHeight)
    const ro = new ResizeObserver(() => world?.resize())

    import('../world/world').then(({ createWorld }) => {
      if (gone || !canvas.current || !stage.current) return
      world = createWorld(canvas.current, {
        still,
        onPhase: setPhase,
        onAnchors(points) {
          const box = stage.current
          if (!box) return
          points.forEach((p, i) => {
            const tag = tags.current[i]
            if (!tag) return
            const w = tag.offsetWidth
            const h = tag.offsetHeight
            let x = p.x - w / 2
            let y = p.y
            if (i === 0) y = p.y - h - 14
            else if (i === 4) y = p.y + 14
            else {
              const r = box.clientWidth * 0.045
              if (i === 1) { x = p.x + r; y = p.y - h / 2 }
              else if (i === 2) { x = p.x - r - w; y = p.y - h / 2 }
              else { x = p.x + r * 0.7 - w; y = p.y + r }
            }
            x = Math.min(box.clientWidth - w - 4, Math.max(4, x))
            y = Math.min(box.clientHeight - h - 8, Math.max(8, y))
            tag.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
          })
        },
      })
      setState('live')
      ro.observe(stage.current)
      if (!still) {
        addEventListener('pointermove', onMove, { passive: true })
        addEventListener('scroll', onScroll, { passive: true })
      }
    }).catch(() => { if (!gone) { setState('flat'); setPhase(5) } })

    return () => {
      gone = true
      ro.disconnect()
      removeEventListener('pointermove', onMove)
      removeEventListener('scroll', onScroll)
      world?.dispose()
    }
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
        <div className="stage" ref={stage} data-state={state} role="img" aria-label={h.alt}>
          <canvas ref={canvas} />
          {state === 'flat' && <Mark className="stage-flat" />}
          <div className="tags" aria-hidden="true">
            <div className="tag bubble" ref={(el) => { tags.current[0] = el }} data-on={phase >= 1}><b>{h.message}</b><span>{h.messageFrom}</span></div>
            {h.ports.map(([name, what], i) => (
              <div key={name} className="tag port" ref={(el) => { tags.current[i + 1] = el }} data-on={phase >= i + 2}><b>{name}</b><span>{what}</span></div>
            ))}
            <div className="tag bubble bubble-out" ref={(el) => { tags.current[4] = el }} data-on={phase >= 5}><b>{h.reply}</b><span>{h.replyFrom}</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}
