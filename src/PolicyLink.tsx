import type { ReactNode } from 'react'

/** Abre la sección legal en otra pestaña para no perder lo escrito en el formulario. */
export function PolicyLink({ section = 'datos', children }: { section?: 'datos' | 'avisos'; children: ReactNode }) {
  return <a className="policy-link" href={`/legal#${section}`} target="_blank" rel="noopener">{children}<span className="sr-only"> (se abre en otra pestaña)</span></a>
}
