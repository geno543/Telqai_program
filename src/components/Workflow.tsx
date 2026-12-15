import { useEffect, useState } from 'react'
import { c } from '../content'
import { prefersStill, useVisible } from '../lib/motion'

/** trigger, agent, model, memory, tools, result */
const LAST = 6

export function Workflow() {
  const t = c.tryit
  const [ref, visible] = useVisible<HTMLDivElement>(0.3)
  const [task, setTask] = useState(0)
  const [run, setRun] = useState(0)
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState(false)

  useEffect(() => {
    if (!visible) return
    if (prefersStill()) { setStep(LAST); return }
    setStep(0)
    const timers = Array.from({ length: LAST }, (_, i) => setTimeout(() => setStep(i + 1), 350 + i * 720))
    // until the visitor picks a task, the examples follow one another
    if (!picked) timers.push(setTimeout(() => setTask((i) => (i + 1) % t.tasks.length), 8600))
    return () => timers.forEach(clearTimeout)
  }, [visible, task, run, picked, t.tasks.length])

  const now = t.tasks[task]

  return (
    <section className="work" id="try">
      <div className="wrap">
        <div className="work-head">
          <h2>{t.title}</h2>
          <p>{t.body}</p>
        </div>
        <div className="tasks" role="group" aria-label={t.title}>
          {t.tasks.map((item, i) => (
            <button type="button" key={item.name} aria-pressed={i === task} onClick={() => { setPicked(true); setTask(i); setRun((r) => r + 1) }}>{item.name}</button>
          ))}
        </div>
        <div className="flow" ref={ref}>
          <article className="node" data-on={step >= 1}>
            <h3>{now.trigger[0]}</h3><p>{now.trigger[1]}</p>
          </article>
          <i className="wire" data-on={step >= 2} />
          <div className="agent">
            <article className="node node-agent" data-on={step >= 2}>
              <h3>{t.agent}</h3>
            </article>
            <ul className="ports">
              {t.ports.map((name, i) => (
                <li key={name} data-on={step >= i + 3}><i /><b>{name}</b><span>{now.ports[i]}</span></li>
              ))}
            </ul>
          </div>
          <i className="wire" data-on={step >= LAST} />
          <article className="node node-result" data-on={step >= LAST}>
            <h3>{now.result[0]}</h3><p>{now.result[1]}</p>
          </article>
        </div>
        <button type="button" className="again" onClick={() => { setPicked(true); setRun((r) => r + 1) }}>{t.again}</button>
      </div>
    </section>
  )
}
