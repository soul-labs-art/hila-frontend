import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiFailure, clearCsrf, type Schemas } from '../api/client'
import { Card, Feedback, Password, RetryMessage } from '../ui'

/** Cierre de la cuenta o, con `organization`, de una organización. */
export function CloseAccount({ organization }: { organization?: Schemas['ClosureOrganization'] }) {
  const client = useQueryClient()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>()
  const code = error instanceof ApiFailure ? error.detail.code : undefined

  const preview = useQuery({
    queryKey: ['closure-preview'], queryFn: () => api<Schemas['ClosureOrganization'][]>('/me/account-deletion'),
    enabled: open && !organization, gcTime: 0,
  })
  const solo = preview.data ?? []
  const title = organization ? 'Eliminar organización' : 'Eliminar mi cuenta'

  async function close(data: FormData) {
    if (busy || !data.has('confirm') || (!organization && (!preview.data || (solo.length > 0 && !data.has('confirmOrgs'))))) return
    setBusy(true)
    setError(undefined)
    try {
      const password = String(data.get('password'))
      if (organization) {
        await api('/organizations/' + organization.id + '/deletion', { method: 'POST',
          body: { password, confirm: true } satisfies Schemas['OrganizationDeletion'] })
        client.removeQueries({ queryKey: ['organization', organization.id] })
        await client.invalidateQueries({ queryKey: ['organizations'] })
        navigate('/mis-organizaciones', { replace: true, state: { organizationDeleted: true } })
        return
      }
      await api('/me/account-deletion', { method: 'POST', body: {
        password, confirm: true, organizationIds: solo.map(org => org.id),
      } satisfies Schemas['AccountDeletion'] })
      clearCsrf()
      try { sessionStorage.setItem('hila:account-deleted', '1') } catch { /* Almacenamiento restringido. */ }
      window.location.replace('/ingresar')
    } catch (failure) {
      if (failure instanceof ApiFailure && failure.detail.code === 'ORGANIZATIONS_CHANGED') void preview.refetch()
      setError(failure)
      setBusy(false)
    }
  }

  return <Card as="section" className="settings-section account-closure" aria-labelledby="close-title">
    <h2 id="close-title">{organization ? 'Cierre de la organización' : 'Cierre de cuenta'}</h2>
    {organization ? <p>Se eliminará el perfil de {organization.name} y se cancelarán sus convocatorias abiertas. Tu cuenta personal seguirá activa.</p> :
      <p>Al eliminar tu cuenta, cerraremos tus sesiones, borraremos tu perfil y retiraremos tus postulaciones sin confirmar.</p>}
    {!open ? <button type="button" className="action close-start" onClick={() => setOpen(true)}>{title}</button> :
      <form onSubmit={event => { event.preventDefault(); void close(new FormData(event.currentTarget)) }}>
        {organization ? <p>Se conservará el historial de participación. Si hay compromisos confirmados, resuélvelos antes de continuar.</p> : <>
        <p>Las horas y la asistencia quedarán a nombre de «Cuenta eliminada». Se conservan registros de seguridad, autorizaciones, evidencias de actividad y solicitudes de soporte. Puedes <Link to="/pqr">pedir su revisión</Link>.</p>
        {preview.isPending ? <p role="status">Comprobando tus organizaciones…</p> : preview.error ?
          <RetryMessage error={preview.error} onRetry={() => preview.refetch()} /> :
          solo.length > 0 && <div key={solo.map(item => item.id).join(',')}>
            <p>{solo.length === 1 ? 'Eres la única persona de esta organización. Al eliminar tu cuenta se cerrará su perfil y se cancelarán sus convocatorias abiertas.' : 'Solo tú integras estas organizaciones. Al eliminar tu cuenta se cerrarán sus perfiles y se cancelarán sus convocatorias abiertas.'}</p>
            <ul>{solo.map(item => <li key={item.id}>{item.name}</li>)}</ul>
            <label className="check-field"><input required type="checkbox" name="confirmOrgs" /> {solo.length === 1 ? 'También quiero eliminar esta organización.' : 'También quiero eliminar estas organizaciones.'}</label>
          </div>}
        </>}
        <Feedback error={error} />
        {(code === 'LAST_OWNER_REQUIRED' || code === 'ORG_COMMITMENTS') && <Link to="/mis-organizaciones">Gestionar mis organizaciones</Link>}
        {code === 'ACTIVE_COMMITMENT' && <Link to="/actividad">Revisar mis compromisos</Link>}
        <Password name="password" label="Contraseña actual" autoComplete="current-password" required maxLength={128} />
        <label className="check-field"><input required type="checkbox" name="confirm" /> Entiendo que esta acción es irreversible.</label>
        <div className="form-actions">
          <button className="action" type="button" disabled={busy} onClick={() => { setOpen(false); setError(undefined) }}>Cancelar</button>
          <button className="action close-confirm" type="submit" disabled={busy || (!organization && (!preview.data || preview.isFetching))}>{busy ? 'Eliminando…' : 'Eliminar definitivamente'}</button>
        </div>
      </form>}
  </Card>
}
