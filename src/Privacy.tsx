import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiFailure, clearCsrf, type Schemas } from './api/client'
import { Feedback, PageHeading, Password, StatusBadge } from './components'
import { BackLink, Card, Notice, Toggle } from './ui'
import { usePageTitle } from './page-title'
import { loadVolunteer } from './volunteer'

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
          <><Feedback error={preview.error} /><button type="button" className="action" onClick={() => void preview.refetch()}>Volver a intentar</button></> :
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

const date = (value: string) => new Date(value).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })

function BiographyPreference() {
  const client = useQueryClient()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>()
  const query = useQuery({
    queryKey: ['biography-affinity'],
    queryFn: () => api<Schemas['BiographyAffinityPreference']>('/me/biography-affinity'),
    retry: false,
  })
  if (query.data && !query.data.available && !query.data.enabled) return null
  async function change(enabled: boolean) {
    setBusy(true); setError(undefined)
    try {
      const preference = await api<Schemas['BiographyAffinityPreference']>('/me/biography-affinity', {
        method: 'PUT', body: { enabled },
      })
      client.setQueryData(['biography-affinity'], preference)
      await client.invalidateQueries({ queryKey: ['recommendations'] })
    } catch (failure) { setError(failure) } finally { setBusy(false) }
  }
  return <Card as="section" className="settings-section" aria-labelledby="biography-affinity-title">
    <h2 id="biography-affinity-title">Tu presentación en las recomendaciones</h2>
    <p>Hila puede comparar lo que escribiste en tu presentación con las convocatorias para ordenar «Para ti». Puedes desactivarlo en cualquier momento.</p>
    {query.isPending ? <p role="status">Consultando tu preferencia…</p> : query.error ? <><Feedback error={query.error} />
      <button className="action" type="button" onClick={() => void query.refetch()}>Reintentar</button></> : <>
      {!query.data.available && <p>Por ahora, las recomendaciones se basan en los demás datos de tu perfil.</p>}
      <Toggle icon="sprout" label="Usar mi presentación" hint="Esta opción no cambia la visibilidad del perfil."
        checked={query.data.enabled} disabled={busy || (!query.data.available && !query.data.enabled)}
        onChange={value => void change(value)} onText="Activada" offText="Desactivada" />
      <Feedback error={error} />
    </>}
  </Card>
}

export function Privacy() {
  usePageTitle('Privacidad y avisos')
  const client = useQueryClient(), [busy, setBusy] = useState(false), [error, setError] = useState<unknown>(), [notice, setNotice] = useState('')
  const consents = useQuery({ queryKey: ['consents'], queryFn: () => api<Schemas['Consent'][]>('/me/consents'), retry: false })
  const policies = useQuery({ queryKey: ['policies'], queryFn: () => api<Schemas['Policy'][]>('/policies/current'), retry: false })
  const volunteer = useQuery({ queryKey: ['volunteer'], queryFn: loadVolunteer, retry: false })
  if (consents.isPending || policies.isPending || volunteer.isPending) return <p role="status">Consultando tu privacidad…</p>
  const failure = consents.error || policies.error || volunteer.error
  if (failure) return <><Feedback error={failure} /><button className="action" onClick={() => { void consents.refetch(); void policies.refetch(); void volunteer.refetch() }}>Volver a intentar</button></>
  const data = consents.data.find(item => item.type === 'DATA_PROCESSING' && !item.revokedAt)
  const dataPolicy = policies.data.find(item => item.type === 'DATA_PROCESSING'), alertPolicy = policies.data.find(item => item.type === 'OPPORTUNITY_ALERTS')
  const enabled = !!volunteer.data?.emailOpportunityAlerts
  async function setAlerts(value: boolean) {
    if (!alertPolicy) return
    setBusy(true); setError(undefined); setNotice('')
    try {
      await api('/me/opportunity-alerts', { method: 'PUT', body: { enabled: value, policyVersion: alertPolicy.version } })
      await Promise.all([client.invalidateQueries({ queryKey: ['volunteer'] }), client.invalidateQueries({ queryKey: ['consents'] })])
      setNotice(value ? 'Activamos los avisos por correo.' : 'Desactivamos los avisos por correo.')
    } catch (value) { setError(value) } finally { setBusy(false) }
  }
  return <>
    <BackLink to="/mi-cuenta">Mi cuenta</BackLink>
    <PageHeading title="Privacidad y avisos" lead="Consulta tus autorizaciones, elige qué avisos recibir y gestiona tu cuenta." />
    <div className="settings-stack"><Card as="section" className="settings-section" aria-labelledby="data-title"><h2 id="data-title">Tratamiento de datos</h2>
      {data ? <><div className="setting-state"><StatusBadge tone="ok">Autorización registrada</StatusBadge><span>{dataPolicy?.publishedAt && data.version === dataPolicy.version ? 'Versión ' + data.version + ' · ' : ''}{date(data.acceptedAt)}</span></div></> : <p>No encontramos una aceptación registrada de la política de datos.</p>}
      {dataPolicy && <details className="policy"><summary>{dataPolicy.title}</summary><div tabIndex={0}>{dataPolicy.content}</div></details>}
    </Card>
    <Card as="section" className="settings-section" aria-labelledby="alerts-title"><h2 id="alerts-title">Avisos de oportunidades por correo</h2>
      <p>Te escribiremos cuando haya oportunidades que encajen con tu perfil. Esto no afecta los correos de tu cuenta, como la verificación o la recuperación de acceso.</p>
      <Feedback error={error} success={notice} />
      {volunteer.data ? <><Toggle icon="mail" label="Recibir avisos por correo" hint="Oportunidades que encajen con tu perfil." checked={enabled} disabled={busy || !alertPolicy} onChange={value => void setAlerts(value)} onText="Avisos activados" offText="Avisos desactivados" />
        {alertPolicy && <details className="policy"><summary>{alertPolicy.title}</summary><div tabIndex={0}>{alertPolicy.content}</div></details>}
        </>
        : <Notice icon="person">Para recibir avisos necesitas tu perfil voluntario, así sabremos qué oportunidades te corresponden. <Link to="/mi-perfil">Crear mi perfil</Link></Notice>}
    </Card>
    {volunteer.data && <BiographyPreference />}
    <Card as="section" className="settings-section">
      <h2>Ayuda y PQR</h2>
      <p>Pide una copia de tus datos, solicita una corrección o cuéntanos qué pasó.</p>
      <Link to="/pqr" className="action">Enviar una solicitud</Link>
    </Card>
    <CloseAccount />
    </div>
  </>
}
