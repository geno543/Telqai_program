import { EMAIL } from '../config'
import { c } from '../content'
import { Logo } from './Logo'
import { Social } from './Social'

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <div><Logo /><p>{c.footer.run}</p></div>
        <div className="footer-end">
          <a className="sweep" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <Social />
        </div>
      </div>
    </footer>
  )
}
