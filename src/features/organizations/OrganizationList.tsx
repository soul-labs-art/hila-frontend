import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import { reviewName, reviewTone } from '../../shared/labels'
import { usePageTitle } from '../../shared/page-title'
import type { Organization } from '../../shared/profile/ProfileCard'
import { Avatar, EmptyState, Feedback, Icon, PageHeading, Pagination, Row, StatusBadge } from '../../ui'

export type OrganizationPage = { items: Organization[]; page: number; size: number; totalElements: number; totalPages: number }
type OrganizationInvitation = { id: string; organizationId: string; organizationName: string; invitedByName: string; role: 'ORG_OWNER' | 'ORG_COORDINATOR' }
export function OrganizationList() {
  usePageTitle('Mis organizaciones')
  const removed = useLocation().state?.organizationDeleted === true
  const client = useQueryClient(), [page, setPage] = useState(0), [busy, setBusy] = useState(''), [error, setError] = useState<unknown>(), [notice, setNotice] = useState('')
  const query = useQuery({ queryKey: ['organizations', page], queryFn: () => api<OrganizationPage>(`/me/organizations?page=${page}`), retry: false })
  const invitations = useQuery({ queryKey: ['my-invitations'], queryFn: () => api<{ items: OrganizationInvitation[] }>('/me/invitations'), retry: false })
  async function respond(invitation: OrganizationInvitation, action: 'accept' | 'decline') {
    setBusy(invitation.id); setError(undefined); setNotice('')
    try {
      await api(`/me/invitations/${invitation.id}/${action}`, { method: 'POST' })
      await Promise.all([client.invalidateQueries({ queryKey: ['my-invitations'] }), client.invalidateQueries({ queryKey: ['organizations'] }), client.invalidateQueries({ queryKey: ['team', invitation.organizationId] })])
      setNotice(action === 'accept' ? `Ahora formas parte de ${invitation.organizationName}.` : `Rechazaste la invitación de ${invitation.organizationName}.`)
    } catch (value) { setError(value) } finally { setBusy('') }
  }
  return <><PageHeading title="Mis organizaciones" lead="Fundaciones y colectivos que acompañas."><Link className="action primary" to="/organizaciones/nueva"><Icon name="plus" size={20} />Registrar organización</Link></PageHeading>{removed && <Feedback success="Eliminamos la organización. Tu cuenta sigue activa." />}<Feedback error={error} success={notice} />{invitations.isPending ? <p role="status">Buscando invitaciones…</p> : invitations.error ? <Feedback error={invitations.error} /> : !!invitations.data?.items.length && <section className="card"><h2>Invitaciones al equipo</h2><ul className="row-list">{invitations.data.items.map(invitation => <li key={invitation.id} className="list-row"><div className="row-copy"><h3>{invitation.organizationName}</h3><p>{invitation.invitedByName} te invitó como {invitation.role === 'ORG_OWNER' ? 'responsable' : 'coordinación'}.</p></div><div className="actions"><button className="action primary" type="button" disabled={!!busy} onClick={() => void respond(invitation, 'accept')}>{busy === invitation.id ? 'Procesando…' : 'Aceptar invitación'}</button><button className="action" type="button" disabled={!!busy} onClick={() => void respond(invitation, 'decline')}>Rechazar invitación</button></div></li>)}</ul></section>}{query.isPending ? <p role="status">Cargando organizaciones…</p> : query.error ? <Feedback error={query.error} /> : query.data?.items.length ? <><ul className="row-list">{query.data.items.map(org => <Row key={org.id} leading={<Avatar name={org.name} size="lg" />} badge={<StatusBadge tone={reviewTone(org.verificationStatus)}>{reviewName(org.verificationStatus)}</StatusBadge>} title={org.name} action={<Link className="action" to={`/organizaciones/${org.id}/editar`} aria-label={`Abrir organización ${org.name}`}>Abrir organización<Icon name="arrowRight" size={20} /></Link>}>{org.description}</Row>)}</ul><Pagination page={page} totalPages={query.data.totalPages} setPage={setPage} /></> : <EmptyState title="Aquí comienza tu organización.">Puedes registrar una fundación formal o un colectivo sin NIT. Hila revisará su información antes de habilitar su perfil público.</EmptyState>}</>
}
