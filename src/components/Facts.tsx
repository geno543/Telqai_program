import { c } from '../content'

export function Numbers() {
  // the parts between asterisks carry the figures
  return (
    <section className="numbers wrap">
      <p>{c.numbers.split('*').map((part, i) => (i % 2 ? <b key={part}>{part}</b> : part))}</p>
    </section>
  )
}

export function Facts() {
  return (
    <section className="facts wrap">
      <h2>{c.facts.title}</h2>
      <dl>{c.facts.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </section>
  )
}

export function Partners() {
  const p = c.partners
  return (
    <section className="partners wrap" id="partners">
      <h2>{p.title}</h2>
      <div className="partner-grid">
        <a href="https://www.make.com" target="_blank" rel="noreferrer"><span className="partner-logo"><img src="/partners/make.svg" alt="Make" width="883" height="182" loading="lazy" /></span><p><b>Make</b><br />{p.make}</p></a>
        <a href="https://www.instagram.com/csc_dev/" target="_blank" rel="noreferrer"><span className="partner-logo"><img src="/partners/csc.webp" alt={p.clubName} width="278" height="320" loading="lazy" /></span><p><b>{p.clubName}</b><br />{p.club}</p></a>
        <div className="sponsor"><h3>{p.sponsorTitle}</h3><p>{p.sponsorBody}</p><a href="#contact">{p.sponsorCta}</a></div>
      </div>
    </section>
  )
}
