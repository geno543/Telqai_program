import { useRef, useState, type SubmitEvent } from 'react'
import { EMAIL } from '../config'
import { c } from '../content'

export function Contact() {
  const t = c.contact
  const form = useRef<HTMLFormElement>(null)
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'fail'>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})

  async function send(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const el = form.current
    if (!el) return
    const data = new FormData(el)
    const next: Record<string, string> = {}
    for (const name of ['firstName', 'lastName', 'email', 'message']) if (!String(data.get(name)).trim()) next[name] = t.required
    if (!next.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get('email')).trim())) next.email = t.badEmail
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) { el.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return }
    setState('sending')
    try {
      const { default: emailjs } = await import('@emailjs/browser')
      const env = import.meta.env
      await emailjs.sendForm(env.VITE_EMAILJS_SERVICE_ID, env.VITE_EMAILJS_CONTACT_TEMPLATE_ID, el, env.VITE_EMAILJS_PUBLIC_KEY)
      el.reset()
      setState('ok')
    } catch {
      setState('fail')
    }
  }

  const field = (name: string, label: string, type = 'text', auto?: string) => (
    <label className="field"><span>{label}</span>
      <input name={name} type={type} autoComplete={auto} dir={type === 'text' ? 'auto' : 'ltr'} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `c-${name}` : undefined} />
      {errors[name] && <em id={`c-${name}`}>{errors[name]}</em>}
    </label>
  )

  return (
    <section className="contact" id="contact">
      <div className="wrap contact-grid">
        <div><h2>{t.title}</h2><p>{t.body}</p><a className="mail-link" href={`mailto:${EMAIL}`} dir="ltr">{EMAIL}</a></div>
        <form ref={form} onSubmit={send} noValidate>
          <label className="field field-wide"><span>{t.as}</span>
            <select name="interest">{t.roles.map((role) => <option key={role}>{role}</option>)}</select>
          </label>
          {field('firstName', t.first, 'text', 'given-name')}
          {field('lastName', t.last, 'text', 'family-name')}
          {field('email', t.email, 'email', 'email')}
          {field('phone', t.phone, 'tel', 'tel')}
          <label className="field field-wide"><span>{t.message}</span>
            <textarea name="message" rows={5} dir="auto" aria-invalid={Boolean(errors.message)} />
            {errors.message && <em>{errors.message}</em>}
          </label>
          <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>
          <p className="status" role="status">{state === 'ok' && t.ok}{state === 'fail' && <>{t.fail} <a href={`mailto:${EMAIL}`} dir="ltr">{EMAIL}</a></>}</p>
        </form>
      </div>
    </section>
  )
}
