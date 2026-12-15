import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router-dom'
import { EMAIL, NEXT_COHORT } from '../config'
import { c } from '../content'

/** The apply page between cohorts: the email we will send, with an empty "To" line for the visitor to fill. */
export function Waiting() {
  const t = c.waiting
  const [email, setEmail] = useState('')
  const [bad, setBad] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'fail'>('idle')
  const address = email.trim()
  const sent = state === 'ok'

  async function send(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setBad(true)
      e.currentTarget.querySelector('input')?.focus()
      return
    }
    setState('sending')
    try {
      const { default: emailjs } = await import('@emailjs/browser')
      const env = import.meta.env
      // the contact form's template, so it lands in the same inbox
      await emailjs.send(env.VITE_EMAILJS_SERVICE_ID, env.VITE_EMAILJS_CONTACT_TEMPLATE_ID, {
        interest: 'Student', firstName: `Cohort ${NEXT_COHORT}`, lastName: 'waiting list', email: address, phone: '', message: `Tell me when cohort ${NEXT_COHORT} opens.`,
      }, env.VITE_EMAILJS_PUBLIC_KEY)
      setState('ok')
    } catch {
      setState('fail')
    }
  }

  return (
    <section className="waiting">
      <div className="wrap waiting-grid">
        <div className="waiting-head">
          <h1>{t.title}</h1>
          <p>{t.body}</p>
          <Link className="sweep" to="/#curriculum">{t.more}</Link>
        </div>
        <form className="draft" data-sent={sent} onSubmit={send} noValidate>
          <div className="draft-line draft-to" data-bad={bad}>
            <label htmlFor="to">{t.to}</label>
            <input id="to" type="email" autoComplete="email" placeholder={t.placeholder} value={email} readOnly={sent} aria-invalid={bad} aria-describedby="to-note" onChange={(e) => { setEmail(e.target.value); setBad(false) }} />
          </div>
          <div className="draft-line"><span>{t.subjectLabel}</span><b>{t.subject}</b></div>
          <div className="draft-body">{t.lines.map((line) => <p key={line}>{line}</p>)}</div>
          <div className="draft-end">
            {!sent && <button className="btn" data-cta disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>}
            <p id="to-note" role="status">{bad && t.bad}{sent && t.ok}{state === 'fail' && <>{t.fail} <a href={`mailto:${EMAIL}`}>{EMAIL}</a></>}</p>
          </div>
        </form>
      </div>
    </section>
  )
}
