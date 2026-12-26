import { useEffect, useRef } from 'react'
import { ApiFailure } from '../api/client'
import { Feedback } from './Feedback'
import { focusFieldByName, focusFirstErrorField } from './form-focus'
import { Icon } from './icons'

/** Resumen de errores de validación con enlaces a cada campo; mueve el foco al primer campo pendiente. Otros errores van al aviso común. */
export function ErrorSummary({ error, labels }: { error?: unknown; labels: Record<string, string> }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!error) return
    if (!focusFirstErrorField(ref.current, error)) ref.current?.focus()
  }, [error])
  const items = error instanceof ApiFailure && error.detail.code === 'VALIDATION_FAILED' ? error.detail.fieldErrors ?? [] : []
  if (!error) return null
  if (!items.length) return <Feedback error={error} />
  return <div ref={ref} tabIndex={-1} className="form-feedback error" role="alert"><Icon name="alert" size={22} /><div><p><strong>Revisa estos campos para continuar.</strong></p>
    <ul className="error-list">{items.map((item, index) => <li key={index}><a href={`#${item.field}`} onClick={event => { event.preventDefault(); focusFieldByName(ref.current, item.field) }}>{labels[item.field] ? `${labels[item.field]}: ` : ''}{item.message}</a></li>)}</ul></div></div>
}
