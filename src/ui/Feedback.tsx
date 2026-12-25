import { useEffect, useRef } from 'react'
import { ApiFailure } from '../api/client'
import { errorScrollBehavior, focusFirstErrorField } from './form-focus'
import { Icon } from './icons'

/** Resultado de una acción: error con foco o confirmación. */
export function Feedback({ error, success }: { error?: unknown; success?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!error) return
    if (!focusFirstErrorField(ref.current, error)) {
      ref.current?.scrollIntoView({ behavior: errorScrollBehavior(), block: 'nearest' })
      ref.current?.focus({ preventScroll: true })
    }
  }, [error])
  const invalidCredentials = error instanceof ApiFailure && error.detail.code === 'INVALID_CREDENTIALS'
  return <>{error ? <div ref={ref} tabIndex={-1} className="form-feedback error" role="alert"><Icon name="alert" size={22} /><div><p>{invalidCredentials ? 'El correo o la contraseña no coinciden. Revisa los datos e inténtalo de nuevo.' : error instanceof Error ? error.message : 'No fue posible completar esta acción.'}</p>{error instanceof ApiFailure && error.status >= 500 && error.detail.traceId && <small>Referencia: {error.detail.traceId}</small>}</div></div> : null}{success && <p className="form-feedback success" role="status"><Icon name="checkCircle" size={22} />{success}</p>}</>
}

/** Error de carga con la acción para repetir la consulta. */
export function RetryMessage({ error, onRetry }: { error: unknown; onRetry: () => unknown }) {
  return <><Feedback error={error} /><button type="button" className="action" onClick={() => void onRetry()}>Volver a intentar</button></>
}
