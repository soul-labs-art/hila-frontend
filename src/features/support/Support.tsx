import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api, ApiFailure, type Schemas } from '../../api/client'
import { PolicyLink } from '../../shared/PolicyLink'
import { formValue, nullableValue } from '../../shared/form-values'
import { dateTime, dayYear } from '../../shared/format'
import { usePageTitle } from '../../shared/page-title'
import { useSession } from '../../shared/session-context'
import { Card, Feedback, Field, PageHeading, Picker, StatusBadge, Submit, TextArea, type IconName } from '../../ui'
import './support.css'

type Ticket = Schemas['SupportDetail']
const kinds = {
  PETITION: 'Petición', COMPLAINT: 'Queja', CLAIM: 'Reclamo',
  DATA_QUERY: 'Consulta sobre mis datos', DATA_CLAIM: 'Reclamo sobre mis datos',
}
const kindIcons: Record<string, IconName> = { PETITION: 'mail', COMPLAINT: 'info', CLAIM: 'alert', DATA_QUERY: 'search', DATA_CLAIM: 'lock' }
const states = { OPEN: 'Recibida', IN_PROGRESS: 'En atención', CLOSED: 'Respondida' }
const contact = <a href="mailto:soporte-hila@soul-labs.art">soporte-hila@soul-labs.art</a>

export function Support() {
  usePageTitle('Ayuda y PQR')
  const { user, loading } = useSession()
  const [key] = useState(() => crypto.randomUUID())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>()
  const [receipt, setReceipt] = useState<Schemas['SupportReceipt']>()
  const [copied, setCopied] = useState(false)
  const done = useRef<HTMLDivElement>(null)
  useEffect(() => { if (receipt) done.current?.focus() }, [receipt])
  const policies = useQuery({ queryKey: ['policies'], queryFn: () => api<Schemas['Policy'][]>('/policies/current') })
  const policy = policies.data?.find(p => p.type === 'DATA_PROCESSING')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (busy || !policy || !data.has('consent')) return
    setBusy(true)
    setError(undefined)
    try {
      const body: Schemas['SupportSubmission'] = {
        requestKey: key, kind: formValue(data, 'kind') as Ticket['kind'], email: formValue(data, 'email'),
        description: formValue(data, 'description'), consent: true, policyVersion: policy.version,
      }
      if (!body.description) throw new Error('Cuéntanos qué necesitas antes de enviar la solicitud.')
      setReceipt(await api<Schemas['SupportReceipt']>('/support/requests', { method: 'POST', body }))
    } catch (failure) {
      setError(failure)
      if (failure instanceof ApiFailure && failure.detail.code === 'POLICY_VERSION_OUTDATED') void policies.refetch()
    } finally { setBusy(false) }
  }

  if (receipt) return <div className="support-result" tabIndex={-1} ref={done}>
    <PageHeading title="Recibimos tu solicitud" lead="Guarda el número de radicado para identificarla cuando nos escribas." />
    <Card><h2>Radicado</h2><strong>{receipt.id}</strong><p>{dateTime(receipt.createdAt)}</p>
      <p>Te enviaremos un enlace privado al correo que indicaste. Usa el enlace del mensaje más reciente para consultar el estado y la respuesta.</p>
      <div className="form-actions">
        <button type="button" className="action primary" onClick={() => { void navigator.clipboard?.writeText(receipt.id); setCopied(true) }}>{copied ? 'Radicado copiado' : 'Copiar radicado'}</button>
        <Link className="action" to={user ? '/mi-cuenta' : '/'}>Volver al inicio</Link>
      </div></Card>
  </div>
  return <div className="support-page">
    <div className="support-intro">
      <PageHeading title="¿Cómo podemos ayudarte?" lead="Envía una petición, queja o reclamo al equipo de Hila." />
      <p>Recibirás un radicado y un enlace privado por correo para consultar la respuesta.</p>
      <p>También puedes escribir a {contact}.</p>
    </div>
    <Card>
      {loading ? <p role="status">Cargando…</p> : <form onSubmit={event => void submit(event)}>
        <Feedback error={error || policies.error} />
        <Picker name="kind" label="Tipo de solicitud" required error={error} icon="document" placeholder="Elige una opción" options={Object.entries(kinds).map(([value, label]) => ({ value, label, icon: kindIcons[value] }))} />
        <Field name="email" label="Correo de respuesta" type="email" autoComplete="email" defaultValue={user?.email} maxLength={320} required error={error} />
        <TextArea name="description" label="¿Qué necesitas?" error={error} required maxLength={4000} rows={5}
          hint="Evita incluir contraseñas, documentos de identidad o datos de otras personas." />
        {policy ? <div className="consent-fields" key={policy.version}>
          <label className="check-field"><input type="checkbox" name="consent" required /> <span>Autorizo el uso de mi correo y mi mensaje para atender esta solicitud, según la <PolicyLink>política de tratamiento de datos</PolicyLink>.</span></label>
        </div> : policies.isPending ? <p role="status">Cargando la política…</p> :
          <button className="action" type="button" onClick={() => void policies.refetch()}>Volver a cargar la política</button>}
        <Submit busy={busy} disabled={!policy} busyLabel="Enviando…">Enviar solicitud</Submit>
      </form>}
    </Card>
  </div>
}

function Status({ item }: { item: Schemas['SupportStatus'] }) {
  const [copied, setCopied] = useState(false)
  return <>
    <StatusBadge tone={item.status === 'CLOSED' ? 'ok' : 'wait'}>{states[item.status]}</StatusBadge>
    <h2>{kinds[item.kind]}</h2>
    <p>Radicado {item.id}<br />Recibida el {dateTime(item.createdAt)}</p>
    <p><button type="button" className="text-button" onClick={() => { void navigator.clipboard?.writeText(item.id); setCopied(true) }}>{copied ? 'Radicado copiado' : 'Copiar radicado'}</button></p>
    {item.dueOn && item.status !== 'CLOSED' && <p>Fecha prevista de respuesta · {dayYear(item.dueOn + 'T12:00:00Z')}</p>}
    {item.extensionReason && <p>Motivo de la ampliación del plazo · {item.extensionReason}</p>}
    {item.answer && <><h3>Respuesta del {dateTime(item.updatedAt)}</h3><p className="support-text">{item.answer}</p></>}
  </>
}

const TRACKING_KEY = 'hila:pqr-tracking-token'

export function Tracking() {
  usePageTitle('Seguimiento de tu solicitud')
  const { hash } = useLocation()
  const fromHash = new URLSearchParams(hash.slice(1)).get('token')
  const token = fromHash || (() => { try { return sessionStorage.getItem(TRACKING_KEY) } catch { return null } })()
  return <TrackingResult key={token} token={token} fromHash={!!fromHash} />
}

function TrackingResult({ token, fromHash }: { token: string | null; fromHash: boolean }) {
  const [result, setResult] = useState<Schemas['SupportStatus']>()
  const [error, setError] = useState<unknown>()
  useEffect(() => {
    if (fromHash && token) { try { sessionStorage.setItem(TRACKING_KEY, token) } catch { /* ignore */ } }
    history.replaceState(history.state, '', window.location.pathname)
    if (!token) return
    const controller = new AbortController()
    api<Schemas['SupportStatus']>('/support/tracking', { method: 'POST', body: { token }, signal: controller.signal })
      .then(setResult).catch(failure => {
        if (controller.signal.aborted) return
        if (failure instanceof ApiFailure && failure.status === 404) { try { sessionStorage.removeItem(TRACKING_KEY) } catch { /* ignore */ } }
        setError(failure)
      })
    return () => controller.abort()
  }, [token, fromHash])
  return <div className="support-result">
    <PageHeading title="Seguimiento de tu solicitud" />
    {!token || (error instanceof ApiFailure && error.status === 404) ?
      <Card><p role="alert">Por privacidad, el enlace de seguimiento no se guarda en la dirección del navegador. Abre de nuevo el enlace privado desde tu correo más reciente; si ya venció, escribe a {contact} con tu número de radicado para pedir otro.</p></Card> :
      error ? <Feedback error={error} /> : result ? <Card><Status item={result} /></Card> :
        <p role="status">Consultando tu solicitud…</p>}
    <Link to="/pqr">Ir a Ayuda y PQR</Link>
  </div>
}

function Reply({ item, onSaved }: { item: Ticket; onSaved: (message: string) => void }) {
  const [closing, setClosing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>()
  const [date, setDate] = useState(item.dueOn ?? '')
  const extending = item.dueOn && date > item.dueOn
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError(undefined)
    try {
      const body: Schemas['SupportUpdate'] = {
        status: closing ? 'CLOSED' : 'IN_PROGRESS', revision: item.revision, dueOn: date || null,
        extensionReason: nullableValue(data, 'extensionReason'), answer: nullableValue(data, 'answer'),
      }
      await api('/admin/support/requests/' + item.id, { method: 'PATCH', body })
      onSaved(closing ? 'Guardamos la respuesta y cerramos la solicitud.' : 'Actualizamos la fecha de respuesta.')
    } catch (failure) { setError(failure) } finally { setBusy(false) }
  }
  return <details className="support-review">
    <summary>Ver solicitud{item.status !== 'CLOSED' && ' y gestionar'}</summary>
    <p>{item.contactEmail}</p><p className="support-text">{item.description}</p>
    {item.status !== 'CLOSED' && <form onSubmit={event => void save(event)}>
      <Feedback error={error} />
      <Picker id={'action-' + item.id} name="action" label="Acción" value={closing ? 'close' : 'plan'} onChange={next => setClosing(next === 'close')}
        options={[{ value: 'plan', label: 'Definir fecha de respuesta', icon: 'calendar' }, { value: 'close', label: 'Responder y cerrar', icon: 'mail' }]} />
      {closing ? <TextArea id={'answer-' + item.id} name="answer" label="Respuesta" maxLength={4000} required
        hint="La verá quien tenga el enlace privado. Verifica la identidad antes de entregar datos personales." /> :
        <><Field id={'date-' + item.id} name="dueOn" label="Fecha prevista de respuesta" type="date" required value={date} onChange={event => setDate(event.target.value)} />
        {extending && <TextArea id={'reason-' + item.id} name="extensionReason" label="Motivo de la prórroga" maxLength={500} required />}</>}
      <Submit busy={busy} arrow={false}>{closing ? 'Enviar respuesta y cerrar' : 'Guardar fecha y avisar'}</Submit>
    </form>}
  </details>
}

export function SupportInbox() {
  usePageTitle('Bandeja de PQR')
  const [status, setStatus] = useState('OPEN')
  const [page, setPage] = useState(0)
  const [notice, setNotice] = useState('')
  const query = useQuery({ queryKey: ['support', status, page], gcTime: 0,
    queryFn: ({ signal }) => api<Schemas['SupportPage']>('/admin/support/requests?status=' + status + '&page=' + page + '&size=10', { signal }) })
  const items = query.data?.items ?? []
  function saved(message: string) {
    setNotice(message)
    if (items.length === 1 && page > 0) setPage(0)
    else void query.refetch()
  }
  return <div className="support-result support-inbox">
    <PageHeading title="Bandeja de PQR" lead="Peticiones, quejas, reclamos y solicitudes de privacidad." />
    <div className="support-filter">
      <Picker name="status" label="Estado" value={status} onChange={next => { setStatus(next); setPage(0); setNotice('') }}
        options={[{ value: 'OPEN', label: 'Recibidas', icon: 'mail' }, { value: 'IN_PROGRESS', label: 'En atención', icon: 'clock' }, { value: 'CLOSED', label: 'Respondidas', icon: 'checkCircle' }]} />
      <button type="button" className="action" onClick={() => void query.refetch()}>Actualizar</button>
    </div>
    <Feedback error={query.error} success={notice} />
    {query.isPending ? <p role="status">Consultando solicitudes…</p> : query.data && !items.length && <p>No hay solicitudes en este estado.</p>}
    {items.map(item => <Card key={item.id}><Status item={item} /><Reply key={item.revision} item={item} onSaved={saved} /></Card>)}
    {query.data && query.data.totalPages > 1 && <div className="form-actions">
      <button className="action" disabled={!page} onClick={() => setPage(page - 1)}>Anterior</button>
      <span>{page + 1} de {query.data.totalPages}</span>
      <button className="action" disabled={page + 1 >= query.data.totalPages} onClick={() => setPage(page + 1)}>Siguiente</button>
    </div>}
  </div>
}
