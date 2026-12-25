import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Schemas } from '../../api/client'
import { CloseAccount } from '../../shared/CloseAccount'
import { PolicyLink } from '../../shared/PolicyLink'
import { longDate } from '../../shared/format'
import { usePageTitle } from '../../shared/page-title'
import { loadVolunteer } from '../../shared/profile/volunteer'
import { BackLink, Card, Feedback, Notice, PageHeading, RetryMessage, StatusBadge, Toggle } from '../../ui'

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
  if (failure) return <RetryMessage error={failure} onRetry={() => { void consents.refetch(); void policies.refetch(); void volunteer.refetch() }} />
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
      {data ? <><div className="setting-state"><StatusBadge tone="ok">Autorización registrada</StatusBadge><span>{dataPolicy?.publishedAt && data.version === dataPolicy.version ? 'Versión ' + data.version + ' · ' : ''}{longDate(data.acceptedAt)}</span></div></> : <p>No encontramos una aceptación registrada de la política de datos.</p>}
      <PolicyLink>Leer la política de tratamiento de datos</PolicyLink>
    </Card>
    <Card as="section" className="settings-section" aria-labelledby="alerts-title"><h2 id="alerts-title">Avisos de oportunidades por correo</h2>
      <p>Te escribiremos cuando haya oportunidades que encajen con tu perfil. Esto no afecta los correos de tu cuenta, como la verificación o la recuperación de acceso.</p>
      <Feedback error={error} success={notice} />
      {volunteer.data ? <><Toggle icon="mail" label="Recibir avisos por correo" hint="Oportunidades que encajen con tu perfil." checked={enabled} disabled={busy || !alertPolicy} onChange={value => void setAlerts(value)} onText="Avisos activados" offText="Avisos desactivados" />
        <PolicyLink section="avisos">Cómo usamos tus datos para estos avisos</PolicyLink>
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
