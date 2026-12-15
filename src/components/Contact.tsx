import { useRef, useState, type SubmitEvent } from 'react'
import { EMAIL } from '../config'
import { c } from '../content'

export function Contact() {
  const t = c.contact
  const form = useRef<HTMLFormElement>(null)
  const [role, setRole] = useState(0)
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'fail'>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})

  async function send(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const el = form.current
    if (!el) return
    const data = new FormData(el)
    const next: Record<string, string> = {}
    for (const name of ['message', 'firstName', 'lastName', 'email']) if (!String(data.get(name)).trim()) next[name] = t.required
    if (!next.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get('email')).trim())) next.email = t.badEmail
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) { el.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return }
    setState('sending')
    try {
      const { default: emailjs } = await import('@emailjs/browser')
      const env = import.meta.env
      await emailjs.sendForm(env.VITE_EMAILJS_SERVICE_ID, env.VITE_EMAILJS_CONTACT_TEMPLATE_ID, el, env.VITE_EMAILJS_PUBLIC_KEY)
      setState('ok')
    } catch {
      setState('fail')
    }
  }

  const props = (name: string) => ({
    name,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `c-${name}` : undefined,
    onChange: () => { if (errors[name]) setErrors((all) => ({ ...all, [name]: '' })) },
  })
  const problem = (name: string) => errors[name] && <em id={`c-${name}`}>{errors[name]}</em>
  const field = (name: string, label: string, type: string, auto: string) => (
    <label className="field"><span>{label}</span><input type={type} autoComplete={auto} dir="auto" {...props(name)} />{problem(name)}</label>
  )

  return (
    <section className="contact" id="contact">
      <div className="wrap contact-grid">
        <div className="contact-head">
          <h2>{t.title}</h2>
          <p>{t.body}</p>
          <a className="sweep" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </div>
        <div className="letter">
          {state === 'ok' ? (
            <div className="letter-done" role="status">
              <p>{t.ok}</p>
              <button type="button" className="again" onClick={() => setState('idle')}>{t.another}</button>
            </div>
          ) : (
            <form ref={form} onSubmit={send} noValidate>
              <fieldset className="roles">
                <legend>{t.as}</legend>
                {t.roles.map(({ value, label }, i) => (
                  <label key={value}><input type="radio" name="interest" value={value} checked={i === role} onChange={() => setRole(i)} /><span>{label}</span></label>
                ))}
              </fieldset>
              <label className="field field-wide letter-message">
                <span>{t.message}</span>
                <textarea rows={3} dir="auto" placeholder={t.roles[role].example} {...props('message')} />
                {problem('message')}
              </label>
              {field('firstName', t.first, 'text', 'given-name')}
              {field('lastName', t.last, 'text', 'family-name')}
              {field('email', t.email, 'email', 'email')}
              {field('phone', t.phone, 'tel', 'tel')}
              <div className="letter-end">
                <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>
                <p role="status">{state === 'fail' && <>{t.fail} <a href={`mailto:${EMAIL}`}>{EMAIL}</a></>}</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
