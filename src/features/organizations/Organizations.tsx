import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Schemas } from '../../api/client'
import { CloseAccount } from '../../shared/CloseAccount'
import { formValue, nullableValue } from '../../shared/form-values'
import { reviewName, reviewTone } from '../../shared/labels'
import { OrgGate } from '../../shared/organization/OrgGate'
import { usePageTitle } from '../../shared/page-title'
import { ImageEditor, ProfileCard, Publication, ShareProfile, VisibilityBadge, type Organization, type PendingImages } from '../../shared/profile/ProfileCard'
import type { OrganizationPage } from './OrganizationList'
import { territoryOptions, undefinedOption } from '../../shared/picker-options'
import { Avatar, Breadcrumbs, Card, Chip, ChipGroup, DefinitionList, EmptyState, Feedback, Field, Icon, Notice, PageHeading, Pagination, Picker, RadioCards, Row, StatusBadge, Submit, TextArea, Timeline, type IconName, type TimelineItem } from '../../ui'

type Page<T> = { items: T[]; totalPages: number }
async function allTerritories() {
  const items: Schemas['Territory'][] = []
  for (let page = 0; ; page++) { const data = await api<Page<Schemas['Territory']>>(`/catalogs/territories?size=100&page=${page}`); items.push(...data.items); if (page + 1 >= data.totalPages) return items }
}
const useTerritories = () => useQuery({ queryKey: ['territories'], queryFn: allTerritories, retry: false })
const decisionStyle: Record<string, { tone: TimelineItem['tone']; icon: IconName }> = { SUBMITTED: { tone: 'plum', icon: 'document' }, MORE_INFO: { tone: 'wait', icon: 'info' }, APPROVED: { tone: 'ok', icon: 'checkCircle' }, REJECTED: { tone: 'no', icon: 'alert' }, SUSPENDED: { tone: 'no', icon: 'lock' } }
function historyItems(items: Schemas['OrganizationVerification'][], moreInfo: string, time: (value: string) => string, collapse = false): TimelineItem[] {
  return items.map(item => ({ id: item.id, title: item.decision === 'SUBMITTED' ? 'Solicitud enviada' : item.decision === 'MORE_INFO' ? moreInfo : reviewName(item.decision), meta: <time dateTime={item.decidedAt}>{time(item.decidedAt)}</time>, ...(collapse && item.decision === 'SUBMITTED' ? { details: item.reason ? { label: 'Ver lo que se envió', text: item.reason } : undefined } : { text: item.reason || undefined }), ...(decisionStyle[item.decision] ?? { tone: 'neutral', icon: 'document' }) }))
}

/** Límite al escribir. La API admite hasta 2000 para conservar presentaciones anteriores. */
const descriptionLimit = 600
export function OrganizationForm({ organization, beforeSave, onSaved }: { organization?: Organization; beforeSave?: () => Promise<boolean>; onSaved?: () => void }) {
  usePageTitle(organization ? 'Editar organización' : 'Registrar organización')
  const [type, setType] = useState(organization?.organizationType ?? 'FORMAL'), [busy, setBusy] = useState(false), [error, setError] = useState<unknown>()
  const territories = useTerritories()
  const navigate = useNavigate(), client = useQueryClient()
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget); setBusy(true); setError(undefined)
    try {
      if (beforeSave && !await beforeSave()) return
      const body: Schemas['OrganizationWrite'] = { name: formValue(data, 'name'), organizationType: type,
        legalIdentifier: nullableValue(data, 'legalIdentifier'), description: formValue(data, 'description'), verificationContext: nullableValue(data, 'verificationContext'),
        publicEmail: nullableValue(data, 'publicEmail'), publicWebsite: nullableValue(data, 'publicWebsite'), serviceTerritoryId: nullableValue(data, 'serviceTerritoryId') }
      const result = await api<Organization>(organization ? `/organizations/${organization.id}` : '/organizations', { method: organization ? 'PUT' : 'POST', body })
      await client.invalidateQueries({ queryKey: ['organizations'] }); await client.invalidateQueries({ queryKey: ['organization', result.id] }); onSaved?.(); navigate(`/organizaciones/${result.id}/editar`)
    } catch (value) { setError(value) } finally { setBusy(false) }
  }
  return <section className={organization ? undefined : 'org-form'}>{!organization && <PageHeading title="Tu organización tiene un lugar en Hila." lead="Registra una fundación o colectivo. Su perfil comienza privado y pasará por una revisión antes de poder publicarse." />}<Feedback error={error || territories.error} /><Card>{organization && <><h2>Información de la organización</h2><p className="panel-lead">Lo que hacen, dónde están y cómo contactarlos.</p></>}<form onSubmit={event => void save(event)}>
    <RadioCards name="organizationType" legend="Tipo de organización" value={type} onChange={value => setType(value as 'FORMAL' | 'COLLECTIVE')} disabled={organization?.verificationStatus === 'APPROVED'} options={[{ value: 'FORMAL', label: 'Organización formal', hint: 'Fundación o entidad con NIT' }, { value: 'COLLECTIVE', label: 'Colectivo comunitario', hint: 'Grupo sin NIT' }]} />
    <Field label="Nombre de la organización" name="name" required maxLength={180} defaultValue={organization?.name} error={error} />
    {type === 'FORMAL' && <Field label="NIT o identificador legal" name="legalIdentifier" required maxLength={40} readOnly={organization?.verificationStatus === 'APPROVED'} defaultValue={organization?.legalIdentifier ?? ''} error={error} hint="Esta información se utiliza para la revisión y no se publica." />}
    <TextArea label="Presentación de la organización" name="description" required maxLength={descriptionLimit} counter rows={5} hint="Qué hacen, con quiénes y dónde." defaultValue={organization?.description ?? ''} error={error} />
    <TextArea label={type === 'COLLECTIVE' ? 'Trayectoria y referencias del colectivo' : 'Contexto para la revisión (opcional)'} name="verificationContext" required={type === 'COLLECTIVE'} maxLength={2000} rows={4} defaultValue={organization?.verificationContext ?? ''} hint="Describe sus actividades y trayectoria. Solo el equipo y quienes revisan la solicitud tendrán acceso." error={error} />
    {!organization && type === 'COLLECTIVE' && <Notice>Un colectivo puede solicitar revisión sin NIT.</Notice>}
    <Picker label="Territorio principal" name="serviceTerritoryId" defaultValue={organization?.serviceTerritoryId ?? ''} error={error} options={[undefinedOption, ...territoryOptions(territories.data ?? [], { valley: true })]} />
    <div className="form-columns"><Field label="Correo público (opcional)" name="publicEmail" type="email" maxLength={320} defaultValue={organization?.publicEmail ?? ''} error={error} /><Field label="Sitio web público (opcional)" name="publicWebsite" type="url" maxLength={500} placeholder="https://" defaultValue={organization?.publicWebsite ?? ''} error={error} /></div>
    <Notice icon="eye">El correo y sitio web anteriores se mostrarán si publicas el perfil. No utilices información que deba permanecer privada.</Notice>
    <div className="form-actions"><Submit busy={busy} arrow={!organization}>{organization ? 'Guardar cambios' : 'Registrar y solicitar revisión'}</Submit></div>
  </form></Card></section>
}
/** `summary` añade el resumen de actividad, que pertenece a otra área y lo aporta la aplicación. */
export function OrganizationDetail({ summary }: { summary?: (id: string) => ReactNode }) {
  usePageTitle('Mi organización')
  const { id = '' } = useParams()
  return <OrgGate id={id}>{org => <OrganizationWorkspace key={org.id} org={org} summary={summary?.(org.id)} />}</OrgGate>
}
function OrganizationWorkspace({ org, summary }: { org: Organization; summary?: ReactNode }) {
  const { id } = org, owner = org.myRole === 'ORG_OWNER'
  const [editing, setEditing] = useState(false), images = useRef<PendingImages>(null)
  const members = useQuery({ queryKey: ['memberships', id], queryFn: () => api<Page<Schemas['Membership']>>(`/organizations/${id}/memberships?size=100`), enabled: owner, retry: false })
  const territories = useTerritories()
  const [error, setError] = useState<unknown>(), [busy, setBusy] = useState(false), [notice, setNotice] = useState('')
  const history = useQuery({ queryKey: ['organization-history', id], queryFn: () => api<Page<Schemas['OrganizationVerification']>>(`/organizations/${id}/verifications?size=100`), retry: false })
  const client = useQueryClient(), refresh = () => { void client.invalidateQueries({ queryKey: ['organization', id] }); void client.invalidateQueries({ queryKey: ['organization-history', id] }) }
  const territory = territories.data?.find(item => item.id === org.serviceTerritoryId)?.name
  const breadcrumbs = <div className="page-top"><Breadcrumbs items={[{ label: 'Mis organizaciones', to: '/mis-organizaciones' }, { label: org.name }]} /></div>
  function toggleEditing(value: boolean) { setEditing(value); setError(undefined); setNotice(''); window.scrollTo(0, 0) }
  if (editing && owner) return <>{breadcrumbs}<PageHeading title="Personaliza la organización" lead="Cuida la información que presenta a tu organización."><button type="button" className="action" onClick={() => toggleEditing(false)}>Volver al perfil</button></PageHeading>
    <div className="edit-stack"><Publication base={`/organizations/${id}`} visibility={org.visibility} disabled={org.verificationStatus !== 'APPROVED'} link={`/organizaciones/${id}`} onSaved={refresh}>Se ven el nombre, la presentación, el territorio, el correo y el sitio web públicos, y las imágenes. El identificador legal y las referencias de la revisión no se publican. La aprobación no constituye una certificación legal.</Publication>
      <ImageEditor ref={images} base={`/organizations/${id}`} name={org.name} images={org} avatarName="el logotipo" onSaved={refresh} />
      <OrganizationForm organization={org} beforeSave={async () => await images.current?.save() ?? true} onSaved={() => { toggleEditing(false); setNotice('La información quedó guardada.') }} /></div></>
  const approved = org.verificationStatus === 'APPROVED', isPublic = org.visibility === 'PUBLIC'
  const canResubmit = owner && (org.verificationStatus === 'REJECTED' || (org.verificationStatus === 'PENDING' && history.data?.items[0]?.decision === 'MORE_INFO'))
  async function resubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget); setBusy(true); setError(undefined); setNotice('')
    try { await api(`/organizations/${id}/verification-requests`, { method: 'POST', body: { context: formValue(data, 'context') } }); refresh(); setNotice('Enviamos la información para una nueva revisión.') } catch (value) { setError(value) } finally { setBusy(false) }
  }
  return <>{breadcrumbs}<Feedback error={members.error} />
    {summary}
    <div className="profile-frame"><div className="profile-layout has-edit">
      {owner && <button type="button" className="action profile-edit" onClick={() => toggleEditing(true)}>Editar organización</button>}
      <div className="profile-main"><Feedback success={notice} /><ProfileCard name={org.name} subtitle={org.organizationType === 'FORMAL' ? 'Organización formal' : 'Colectivo comunitario'} description={org.description} avatar={org.avatar} cover={org.cover}><DefinitionList items={[{ icon: 'pin', term: 'Territorio', children: territory ?? 'Por definir' }, ...(org.publicEmail ? [{ icon: 'mail' as const, term: 'Correo público', children: org.publicEmail }] : []), ...(org.publicWebsite ? [{ icon: 'eye' as const, term: 'Sitio web', children: org.publicWebsite }] : [])]} /></ProfileCard></div>
      <Card as="aside" className="profile-aside" aria-label="Revisión y lo que comparte la organización">
        <section className="profile-side"><h2>Revisión en Hila</h2>{history.data?.items[0]?.decision !== org.verificationStatus && <div><StatusBadge tone={reviewTone(org.verificationStatus)}>{reviewName(org.verificationStatus)}</StatusBadge></div>}
          <Feedback error={history.error} />{history.isPending ? <p role="status">Consultando el historial…</p> : <Timeline label="Historial de revisión" items={historyItems(history.data?.items ?? [], 'Hace falta información', value => new Date(value).toLocaleDateString('es-CO'), true)} />}</section>
        <section className="profile-side"><h2>Lo que comparten</h2><div><VisibilityBadge visibility={org.visibility} /></div>
          {isPublic ? <><p>Los datos de la revisión no aparecen en el perfil público.</p><ShareProfile link={`/organizaciones/${id}`} name={org.name} /><Link to={`/organizaciones/${id}`}>Ver perfil público</Link></>
            : <p>Nadie puede verlo con un enlace. {!approved ? 'Se puede publicar cuando Hila apruebe la organización.' : owner ? 'Puedes publicarlo desde «Editar organización».' : 'La persona responsable de la organización puede publicarlo.'}</p>}</section>
      </Card></div></div>
    {canResubmit && <Card as="section" className="section-card history-card"><h2>Completa la solicitud</h2><Feedback error={error} /><form onSubmit={event => void resubmit(event)}><TextArea label="Información adicional para la revisión" name="context" required rows={4} maxLength={2000} error={error} /><div className="form-actions"><Submit busy={busy}>Reenviar a revisión</Submit></div></form></Card>}
    {owner && members.data?.items.filter(m => m.status === 'ACTIVE').length === 1 &&
      <CloseAccount organization={{ id: org.id, name: org.name }} />}
  </>
}

const statuses = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED']
export function AdminOrganizations() {
  usePageTitle('Revisión de organizaciones')
  const [status, setStatus] = useState('PENDING'), [page, setPage] = useState(0)
  const query = useQuery({ queryKey: ['admin-organizations', status, page], queryFn: () => api<OrganizationPage>(`/admin/organizations?status=${status}&page=${page}`), retry: false })
  return <><PageHeading title="Revisión de organizaciones" lead="Revisa las solicitudes de las organizaciones que quieren participar en Hila." /><div className="status-filter"><ChipGroup legend="Estado">{statuses.map(value => <Chip key={value} type="radio" name="status" value={value} checked={status === value} onChange={() => { setStatus(value); setPage(0) }}>{reviewName(value)}</Chip>)}</ChipGroup></div>{query.isPending ? <p role="status">Consultando solicitudes…</p> : query.error ? <Feedback error={query.error} /> : query.data?.items.length ? <><ul className="row-list">{query.data.items.map(org => <Row key={org.id} leading={<Avatar name={org.name} size="lg" />} badge={<StatusBadge tone={reviewTone(org.verificationStatus)}>{reviewName(org.verificationStatus)}</StatusBadge>} title={org.name} action={<Link className="action" to={`/admin/organizaciones/${org.id}`} aria-label={`Revisar solicitud de ${org.name}`}>Revisar solicitud<Icon name="arrowRight" size={20} /></Link>}>{org.description}</Row>)}</ul><Pagination page={page} totalPages={query.data.totalPages} setPage={setPage} /></> : <EmptyState title="No hay organizaciones en este estado.">Cuando lleguen nuevas solicitudes las verás aquí.</EmptyState>}</>
}
export function AdminReview() {
  usePageTitle('Revisión de organización')
  const { id } = useParams(), client = useQueryClient(), [busy, setBusy] = useState(false), [error, setError] = useState<unknown>(), [notice, setNotice] = useState('')
  const query = useQuery({ queryKey: ['organization', id], queryFn: () => api<Organization>(`/organizations/${id}`), retry: false })
  const history = useQuery({ queryKey: ['organization-history', id], queryFn: () => api<Page<Schemas['OrganizationVerification']>>(`/organizations/${id}/verifications?size=100`), retry: false })
  const territories = useTerritories()
  if (query.isPending) return <p role="status">Cargando la solicitud…</p>
  if (query.error) return <Feedback error={query.error} />
  const org = query.data!, decisions = org.verificationStatus === 'PENDING' ? ['APPROVED', 'MORE_INFO', 'REJECTED'] : org.verificationStatus === 'APPROVED' ? ['SUSPENDED'] : org.verificationStatus === 'SUSPENDED' ? ['APPROVED'] : []
  const labels: Record<string, string> = { MORE_INFO: 'Pedir información', APPROVED: org.verificationStatus === 'SUSPENDED' ? 'Rehabilitar' : 'Aprobar', REJECTED: 'Rechazar', SUSPENDED: 'Suspender' }
  const territory = territories.data?.find(item => item.id === org.serviceTerritoryId)?.name
  async function decide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget, decision = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value'), data = new FormData(form)
    if (!decision) return
    setBusy(true); setError(undefined); setNotice('')
    try { await api(`/admin/organizations/${id}/reviews`, { method: 'POST', body: { decision, reason: formValue(data, 'reason') } }); form.reset(); await client.invalidateQueries({ queryKey: ['organization', id] }); await client.invalidateQueries({ queryKey: ['organization-history', id] }); await client.invalidateQueries({ queryKey: ['admin-organizations'] }); setNotice('La decisión quedó registrada.') } catch (value) { setError(value) } finally { setBusy(false) }
  }
  return <section className="review-layout"><Breadcrumbs items={[{ label: 'Organizaciones', to: '/admin/organizaciones' }, { label: 'Revisar organización' }]} /><PageHeading title="Revisar organización" />
    <Card className={org.cover ? "review-head" : "review-head review-head-text"}>{org.cover && <div className="review-photo"><img src={org.cover.url} alt="Portada de la organización" /></div>}<div><h2>{org.name}</h2><StatusBadge tone={reviewTone(org.verificationStatus)}>{reviewName(org.verificationStatus)}</StatusBadge><p className="preserve-lines">{org.description}</p>
      <DefinitionList items={[{ icon: 'people', term: 'Tipo de organización', children: org.organizationType === 'FORMAL' ? 'Organización formal' : 'Colectivo comunitario' }, { icon: 'pin', term: 'Territorio', children: territory ?? 'Por definir' }, { icon: 'document', term: 'Identificador legal', children: org.legalIdentifier || 'No aplica' }, { icon: 'book', term: 'Contexto para revisión', children: <span className="preserve-lines">{org.verificationContext || 'No se adjuntó contexto adicional.'}</span> }]} /></div></Card>
    <Feedback error={error || history.error} success={notice} />
    {decisions.length > 0 && <form className="card decision-panel" onSubmit={event => void decide(event)}><h2>Decisión</h2><TextArea label="Motivo de la decisión" name="reason" rows={5} required maxLength={1000} placeholder="Escribe el motivo de la decisión…" error={error} /><div className="decision-buttons">{decisions.map((value, index) => <button key={value} type="submit" name="decision" value={value} disabled={busy} className={value === 'APPROVED' ? 'action primary' : decisions.length > 1 && index > 0 && value !== 'MORE_INFO' ? 'action tertiary' : 'action'}>{labels[value]}</button>)}</div><Notice>Solo las organizaciones aprobadas pueden publicar.</Notice></form>}
    <Card as="section" className="history-card"><h2>Decisiones anteriores</h2>{history.data?.items.length ? <Timeline label="Decisiones anteriores" items={historyItems(history.data.items, 'Información solicitada', value => new Date(value).toLocaleString('es-CO'))} /> : <p>Todavía no hay decisiones registradas.</p>}</Card>
  </section>
}
