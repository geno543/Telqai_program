import { c } from '../content'

export function Curriculum() {
  return (
    <section className="syllabus" id="curriculum">
      <div className="wrap">
        <div className="head"><h2>{c.syllabus.title}</h2><p>{c.syllabus.body}</p></div>
        <div className="weeks">
          <p className="weeks-key" aria-hidden="true">{c.syllabus.project}</p>
          {[0, 1, 2, 3].map((week) => (
            <div className="week" key={week}>
              <h3>{c.syllabus.week} {week + 1}</h3>
              <div>
                {c.sessions.slice(week * 2, week * 2 + 2).map((s) => (
                  <details key={s.name}>
                    <summary><span>{s.name}</span><small>{s.project}</small></summary>
                    <div className="session">
                      <p>{s.body}</p>
                      <ul>{s.topics.map((x) => <li key={x}>{x}</li>)}</ul>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
