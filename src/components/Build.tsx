import type { ReactNode } from 'react'
import { c } from '../content'
import { useBeat } from '../lib/motion'

interface SceneProps { title: string; body: string; look: string; children: (beat: number) => ReactNode; every: number }

/** A project from the course, running. The beat moves on while the scene is on screen. */
function Scene({ title, body, look, every, children }: SceneProps) {
  const [ref, beat] = useBeat<HTMLDivElement>(every)
  return (
    <article className={`scene scene-${look}`}>
      <div className="scene-stage" ref={ref} aria-hidden="true">{children(beat)}</div>
      <h3>{title}</h3>
      <p>{body}</p>
    </article>
  )
}

/** The last `count` items up to the beat, newest first, so a list can keep receiving rows. */
function latest<T>(items: T[], beat: number, count: number) {
  const from = beat + items.length
  return Array.from({ length: count }, (_, i) => ({ id: from - i, item: items[(from - i) % items.length] }))
}

function Orders({ beat }: { beat: number }) {
  const { orders, columns } = c.demo
  const order = orders[beat % orders.length]
  return (
    <>
      <div className="mail" key={beat}><b>{order.name}</b><span>{order.text}</span></div>
      <div className="sheet">
        <div className="row row-head">{columns.map((x) => <span key={x}>{x}</span>)}</div>
        <div className="rows">
          {latest(orders, beat, 5).map(({ id, item }) => (
            <div className="row" key={id}><span>{item.name.split(' ')[0]}</span><span>{item.item}</span><span>{item.city}</span></div>
          ))}
        </div>
      </div>
    </>
  )
}

function Reviews({ beat }: { beat: number }) {
  return (
    <ul className="reviews">
      {latest(c.demo.reviews, beat, 5).map(({ id, item: [text, mood] }) => (
        <li key={id}><span>{text}</span><b data-mood={mood}>{mood}</b></li>
      ))}
    </ul>
  )
}

function Pdf({ beat }: { beat: number }) {
  const { lines, questions, file, page } = c.demo.pdf
  const now = questions[beat % questions.length]
  return (
    <div className="pdf">
      <div className="paper">
        <b>{file}</b>
        <p>{lines.map((line, i) => <mark key={line} data-hit={i === now.line}>{line} </mark>)}</p>
      </div>
      <div className="qa" key={beat}>
        <p className="ask">{now.ask}</p>
        <p className="answer">{now.answer}<small>{page}</small></p>
      </div>
    </div>
  )
}

const BARS = [10, 22, 34, 18, 46, 60, 38, 24, 52, 66, 40, 20, 14, 36, 58, 44, 26, 48, 62, 30, 18, 40, 54, 28, 12, 32, 50, 22, 38, 16, 26, 10]

function Voice({ beat }: { beat: number }) {
  const now = c.demo.calls[beat % c.demo.calls.length]
  return (
    <div className="voice" key={beat}>
      <div className="bars">{BARS.map((h, i) => <i key={i} style={{ height: h, animationDelay: `${i * 70}ms` }} />)}</div>
      <p className="heard">{now.heard.split(' ').map((word, i) => <span key={i} style={{ animationDelay: `${0.35 + i * 0.24}s` }}>{word} </span>)}</p>
      <p className="answer">{now.reply}</p>
    </div>
  )
}

export function Build() {
  const [orders, reviews, pdf, voice] = c.build.projects
  return (
    <section className="build wrap" id="build">
      <div className="head"><h2>{c.build.title}</h2><p>{c.build.body}</p></div>
      <div className="scenes">
        <Scene {...orders} look="orders" every={3600}>{(beat) => <Orders beat={beat} />}</Scene>
        <Scene {...reviews} look="reviews" every={2600}>{(beat) => <Reviews beat={beat} />}</Scene>
        <Scene {...pdf} look="pdf" every={4600}>{(beat) => <Pdf beat={beat} />}</Scene>
        <Scene {...voice} look="voice" every={6400}>{(beat) => <Voice beat={beat} />}</Scene>
      </div>
    </section>
  )
}
