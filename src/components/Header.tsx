import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { applicationsOpen } from '../config'
import { c } from '../content'
import { Logo } from './Logo'

export function Header() {
  const { pathname } = useLocation()
  const menu = useRef<HTMLDialogElement>(null)
  const [pastHero, setPastHero] = useState(false)
  const [moved, setMoved] = useState(false)
  const joining = pathname.endsWith('/join')

  useEffect(() => {
    const read = () => {
      setMoved(scrollY > 8)
      const cta = document.querySelector('.hero [data-cta]')
      setPastHero(!cta || cta.getBoundingClientRect().bottom < 70)
    }
    read()
    addEventListener('scroll', read, { passive: true })
    return () => removeEventListener('scroll', read)
  }, [pathname])

  const links = [
    ['#try', c.nav.try], ['#curriculum', c.nav.sessions], ['#partners', c.nav.partners], ['#contact', c.nav.contact],
  ]
  const home = joining ? '/' : ''
  const close = () => menu.current?.close()

  return (
    <header className="header" data-moved={moved}>
      <a className="skip" href="#content">{c.nav.skip}</a>
      <div className="wrap header-row">
        <Link to="/" aria-label={c.nav.home} className="logo-link"><Logo /></Link>
        <nav aria-label={c.nav.main} className="header-nav">
          {links.map(([href, label]) => <a key={href} href={home + href}>{label}</a>)}
        </nav>
        <div className="header-end">
          {!joining && (
            <Link className="btn btn-small header-cta" to="/join" data-cta={pastHero || undefined} data-show={pastHero} tabIndex={pastHero ? 0 : -1} aria-hidden={!pastHero}>
              {applicationsOpen() ? c.cta.open : c.cta.closed}
            </Link>
          )}
          <button type="button" className="menu-btn" onClick={() => menu.current?.showModal()}>{c.nav.menu}</button>
        </div>
      </div>
      <dialog ref={menu} className="menu" aria-label={c.nav.menu}>
        <div className="menu-top"><Logo /><button type="button" className="menu-btn" onClick={close}>{c.nav.close}</button></div>
        <nav aria-label={c.nav.menu}>
          {links.map(([href, label]) => <a key={href} href={home + href} onClick={close}>{label}</a>)}
          <Link to="/join" onClick={close}>{applicationsOpen() ? c.cta.open : c.cta.closed}</Link>
        </nav>
      </dialog>
    </header>
  )
}
