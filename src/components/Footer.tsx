import { EMAIL, SOCIAL } from '../config'
import { c } from '../content'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <div><Logo /><p>{c.footer.run}</p></div>
        <ul aria-label={c.footer.follow}>
          <li><a href={`mailto:${EMAIL}`} dir="ltr">{EMAIL}</a></li>
          {SOCIAL.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noreferrer">{s.name}</a></li>)}
        </ul>
      </div>
    </footer>
  )
}
