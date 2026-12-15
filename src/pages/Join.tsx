import { useEffect, useRef, useState, type SubmitEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { APPLY_DEADLINE, EMAIL, NEXT_COHORT, SOCIAL, applicationsOpen } from '../config'
import { COUNTRIES } from '../lib/countries'
import { c } from '../content'
import { submitRegistration, type Registration } from '../lib/register'

const STORAGE = 'talaqai-registration-form'
const TEMP_MAIL = ['10minutemail.com', 'tempmail.org', 'guerrillamail.com', 'mailinator.com', 'temp-mail.org', 'throwaway.email', 'getairmail.com', 'fakemailgenerator.com']
const EMPTY: Registration = {
  fullName: '', dateOfBirth: '', email: '', city: '', country: '', phone: '', grade: '', currentSchool: '',
  usedAITools: '', aiExperience: '', motivation: '', problemSolving: '', reliableInternet: '', programCommitment: '',
  additionalInformation: '', acceptProgramEmails: false, subscribeNewsletter: false,
}
type Key = keyof Registration
const PARTS: Key[][] = [
  ['fullName', 'dateOfBirth', 'email', 'country', 'city', 'phone', 'currentSchool', 'grade'],
  ['motivation', 'problemSolving'],
  ['usedAITools', 'aiExperience'],
  ['reliableInternet', 'programCommitment', 'additionalInformation', 'acceptProgramEmails', 'subscribeNewsletter'],
]

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

/** A local number becomes international using the chosen country: 010… in Egypt is +2010… */
function fullPhone(phone: string, country: string) {
  const digits = phone.replace(/[^\d+]/g, '')
  if (digits.startsWith('+')) return digits
  if (digits.startsWith('00')) return `+${digits.slice(2)}`
  const code = COUNTRIES.find(([name]) => name === country)?.[1] ?? '+'
  return code + digits.replace(/^0/, '')
}

function age(date: string) {
  const born = new Date(date)
  const now = new Date()
  const before = now.getMonth() < born.getMonth() || (now.getMonth() === born.getMonth() && now.getDate() < born.getDate())
  return now.getFullYear() - born.getFullYear() - (before ? 1 : 0)
}

function load(): Registration {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) ?? '{}')
    const out: Record<string, unknown> = { ...EMPTY }
    for (const key of Object.keys(EMPTY)) if (typeof saved[key] === typeof out[key]) out[key] = saved[key]
    return out as unknown as Registration
  } catch {
    return EMPTY
  }
}

export default function Join() {
  return applicationsOpen() ? <Form /> : <Closed />
}

function Closed() {
  const j = c.join
  return (
    <section className="join wrap closed">
      <h1>{j.closedTitle}</h1>
      <p>{j.closedBody}</p>
      <a className="btn" data-cta href={`mailto:${EMAIL}?subject=${encodeURIComponent(j.closedSubject)}`}>{j.closedCta}</a>
      <ul className="closed-links">
        <li><a href={`mailto:${EMAIL}`} dir="ltr">{EMAIL}</a></li>
        {SOCIAL.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noreferrer">{s.name}</a></li>)}
        <li><Link to="/">{j.back}</Link></li>
      </ul>
    </section>
  )
}

function Form() {
  const j = c.join
  const [values, setValues] = useState<Registration>(load)
  const [part, setPart] = useState(0)
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'failed' | 'duplicate'>('idle')
  const form = useRef<HTMLFormElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (state === 'done') return
    try { localStorage.setItem(STORAGE, JSON.stringify(values)) } catch { /* private mode: the form still works */ }
  }, [values, state])

  const set = (key: Key, value: string | boolean) => {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function check(key: Key): string | undefined {
    const v = values[key]
    if (key === 'acceptProgramEmails') return v ? undefined : j.errors.accept
    if (key === 'subscribeNewsletter' || key === 'additionalInformation') return undefined
    const s = String(v).trim()
    if (key === 'aiExperience') {
      if (values.usedAITools !== 'yes') return undefined
      return !s ? j.errors.required : words(s) > 1000 ? j.errors.max : undefined
    }
    if (!s) return j.errors.required
    switch (key) {
      case 'fullName':
        return words(s) >= 2 && /^[\p{L}\p{M}\s'-]+$/u.test(s) ? undefined : j.errors.name
      case 'dateOfBirth': {
        const a = age(s)
        return Number.isNaN(a) ? j.errors.required : a < 12 ? j.errors.young : a > 25 ? j.errors.old : undefined
      }
      case 'email':
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return j.errors.email
        return TEMP_MAIL.includes(s.split('@')[1].toLowerCase()) ? j.errors.temp : undefined
      case 'phone':
        return /^\+?[1-9]\d{7,14}$/.test(fullPhone(s, values.country)) ? undefined : j.errors.phone
      case 'motivation':
      case 'problemSolving':
        return words(s) < 150 ? j.errors.few : words(s) > 250 ? j.errors.many : undefined
    }
  }

  function go(to: number) {
    setPart(to)
    setState('idle')
    requestAnimationFrame(() => { scrollTo(0, 0); heading.current?.focus({ preventScroll: true }) })
  }

  async function next(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const found: Partial<Record<Key, string>> = {}
    for (const key of PARTS[part]) {
      const problem = check(key)
      if (problem) found[key] = problem
    }
    setErrors(found)
    const first = PARTS[part].find((key) => found[key])
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    if (part < PARTS.length - 1) { go(part + 1); return }
    setState('sending')
    const result = await submitRegistration({ ...values, phone: fullPhone(values.phone, values.country) })
    if (result === 'ok') {
      localStorage.removeItem(STORAGE)
      setState('done')
      scrollTo(0, 0)
    } else setState(result)
  }

  if (state === 'done') {
    return (
      <section className="join wrap closed" role="status">
        <h1>{j.doneTitle}</h1>
        <p>{j.doneBody}</p>
        <Link className="btn" data-cta to="/">{j.back}</Link>
      </section>
    )
  }

  const field = (key: Key, control: ReactNode, wide = false, note?: string) => (
    <label className={wide ? 'field field-wide' : 'field'} key={key}>
      <span>{j.fields[key]}</span>
      {control}
      {note && <small>{note}</small>}
      {errors[key] && <em id={`j-${key}`}>{errors[key]}</em>}
    </label>
  )
  const props = (key: Key) => ({
    name: key,
    value: String(values[key]),
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `j-${key}` : undefined,
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
  })
  const text = (key: Key, type = 'text', auto?: string) =>
    field(key, <input type={type} autoComplete={auto} dir={type === 'text' ? 'auto' : 'ltr'} {...props(key)} />)
  const area = (key: Key, note?: string) =>
    field(key, <textarea rows={key === 'additionalInformation' ? 4 : 9} dir="auto" {...props(key)} />, true, note)
  const select = (key: Key, options: [string, string][]) =>
    field(key, (
      <select {...props(key)}>
        <option value="">{j.choose}</option>
        {options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
      </select>
    ))
  const radio = (key: Key, options: [string, string][]) => (
    <fieldset className="field field-wide" key={key}>
      <legend>{j.fields[key]}</legend>
      <div className="choices">
        {options.map(([v, label]) => (
          <label key={v}><input type="radio" name={key} value={v} checked={values[key] === v} onChange={() => set(key, v)} />{label}</label>
        ))}
      </div>
      {errors[key] && <em>{errors[key]}</em>}
    </fieldset>
  )
  const tick = (key: 'acceptProgramEmails' | 'subscribeNewsletter') => (
    <div className="field field-wide" key={key}>
      <label className="tick"><input type="checkbox" name={key} checked={values[key]} onChange={(e) => set(key, e.target.checked)} />{j.fields[key]}</label>
      {errors[key] && <em>{errors[key]}</em>}
    </div>
  )
  const dial = COUNTRIES.find(([name]) => name === values.country)?.[1] ?? '+'
  const until = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'Etc/GMT-2' }).format(new Date(APPLY_DEADLINE))
  const lastPart = part === PARTS.length - 1

  return (
    <section className="join wrap">
      <div className="join-head">
        <h1>{j.title} {NEXT_COHORT}</h1>
        <p>{j.intro}</p>
        <p>{j.until} {until}</p>
      </div>
      <form ref={form} onSubmit={next} noValidate>
        <div className="progress" aria-hidden="true">{PARTS.map((keys, i) => <i key={keys[0]} data-on={i <= part} />)}</div>
        <h2 ref={heading} tabIndex={-1}>{j.parts[part]} <small>{j.part} {part + 1} {j.of} {PARTS.length}</small></h2>
        <div className="fields">
          {part === 0 && (
            <>
              {text('fullName', 'text', 'name')}
              {text('dateOfBirth', 'date', 'bday')}
              {text('email', 'email', 'email')}
              {select('country', COUNTRIES.map(([name]) => [name, name]))}
              {text('city', 'text', 'address-level2')}
              {field('phone', <div className="phone" dir="ltr"><b>{dial}</b><input type="tel" autoComplete="tel-national" {...props('phone')} /></div>)}
              {text('currentSchool', 'text', 'organization')}
              {select('grade', Object.entries(j.grades))}
            </>
          )}
          {part === 1 && (
            <>
              {area('motivation', `${words(values.motivation)} ${j.words}`)}
              {area('problemSolving', `${words(values.problemSolving)} ${j.words}`)}
            </>
          )}
          {part === 2 && (
            <>
              {radio('usedAITools', [['yes', j.yes], ['no', j.no]])}
              {values.usedAITools === 'yes' && area('aiExperience', `${words(values.aiExperience)} ${j.wordsMax}`)}
            </>
          )}
          {lastPart && (
            <>
              {radio('reliableInternet', [['yes', j.net[0]], ['no', j.net[1]]])}
              {radio('programCommitment', [['yes', j.commit[0]], ['mostly', j.commit[1]], ['unsure', j.commit[2]]])}
              {area('additionalInformation')}
              {tick('acceptProgramEmails')}
              {tick('subscribeNewsletter')}
              <p className="field-wide">{j.privacy}</p>
            </>
          )}
        </div>
        {(state === 'failed' || state === 'duplicate') && (
          <p className="problem" role="alert">{state === 'failed' ? j.failed : j.duplicate} <a href={`mailto:${EMAIL}`} dir="ltr">{EMAIL}</a></p>
        )}
        <div className="join-nav">
          <button className="btn" data-cta disabled={state === 'sending'}>{!lastPart ? j.next : state === 'sending' ? j.sending : j.send}</button>
          {part > 0 && <button type="button" className="again" onClick={() => go(part - 1)}>{j.prev}</button>}
        </div>
      </form>
    </section>
  )
}
