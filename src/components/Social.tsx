import type { ReactNode } from 'react'
import { SOCIAL } from '../config'
import { c } from '../content'

const ICONS: Record<string, ReactNode> = {
  LinkedIn: <path d="M2 9h4v12H2zM4 6.1A2.1 2.1 0 1 0 4 1.9a2.1 2.1 0 0 0 0 4.2zM9 9h3.8v1.7c.6-1 1.9-2 3.9-2 3.9 0 5.3 2.3 5.3 5.9V21h-4v-5.9c0-1.7-.5-2.9-2.2-2.9-1.9 0-2.8 1.3-2.8 3.2V21H9z" />,
  Instagram: <path fillRule="evenodd" d="M7.2 2h9.6A5.2 5.2 0 0 1 22 7.200v9.600A5.2 5.2 0 0 1 16.8 22H7.200A5.2 5.2 0 0 1 2 16.800V7.200A5.2 5.2 0 0 1 7.2 2zm0 2A3.2 3.2 0 0 0 4 7.200v9.600A3.2 3.2 0 0 0 7.2 20h9.600a3.2 3.2 0 0 0 3.2-3.200V7.200A3.2 3.2 0 0 0 16.8 4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.2-3.500a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.600z" />,
  Facebook: <path d="M18 1.500h-3.200C11.4 1.5 9.3 3.7 9.3 7.200v2.700H6v4.100h3.300v8.500h4.200V14h3.500l.7-4.100h-4.200V7.600c0-1.2.6-2 2-2H18z" />,
}

export function Social() {
  return (
    <ul className="social" aria-label={c.footer.follow}>
      {SOCIAL.map((s) => (
        <li key={s.name}>
          <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.name} title={s.name}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[s.name]}</svg>
          </a>
        </li>
      ))}
    </ul>
  )
}
