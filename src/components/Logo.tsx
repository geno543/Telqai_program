import { MARK_A, MARK_B, MARK_C } from '../mark'

export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="50 40 1000 1240" aria-hidden="true">
      <path d={MARK_A + MARK_B + MARK_C} fill="var(--mark, #383892)" />
      <g fill="none" stroke="#12b9f4" strokeWidth="25">
        <path d="M125 291V346M253 523V352H307V806M668 399H788" />
        <circle cx="125" cy="385" r="38" />
        <circle cx="305" cy="846" r="38" />
        <circle cx="827" cy="399" r="38" />
      </g>
    </svg>
  )
}

/** The wordmark alone: the T itself is the picture on the first screen, so it is not repeated. */
export function Logo() {
  return (
    <span className="logo" dir="ltr">
      TELQ<i>AI</i>
    </span>
  )
}
