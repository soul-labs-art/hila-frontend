// Acceso a las pantallas de una organización y aviso sobre su aprobación.
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { isMember404 } from '../../api/errors'
import { useSession } from '../session-context'
import { orgQuery, type Org } from '../activity/needs-data'
import { EmptyState, Notice, RetryMessage } from '../../ui'

/** Cuerpo del aviso sobre la aprobación de la organización: quién puede publicar y qué falta. Sin culpar a nadie. */
export function ApprovalNotice({ org, publishing = true }: { org: Org; publishing?: boolean }) {
  const status = org.verificationStatus
  if (status === 'APPROVED') return <Notice tone="success">Tu organización está aprobada para publicar.</Notice>
  const why = status === 'REJECTED' ? 'Hila no aprobó la solicitud por ahora.' : status === 'SUSPENDED' ? 'Hila suspendió la aprobación de la organización.' : 'Hila todavía revisa la solicitud de tu organización.'
  return <Notice tone="warning"><p><strong>Por ahora {publishing ? 'solo puedes guardar borradores' : 'las causas quedan en borrador'}.</strong> {why} {status === 'PENDING' ? 'Cuando la aprueben podrás publicar.' : 'Revisa el motivo y los pasos siguientes en el '}{status !== 'PENDING' && <Link to={`/organizaciones/${org.id}/editar`}>perfil de la organización</Link>}{status !== 'PENDING' && '.'}</p></Notice>
}

export function Unavailable() {
  return <EmptyState headingLevel={1} title="Esta sección no está disponible." action={<Link className="action primary" to="/mis-organizaciones">Ir a mis organizaciones</Link>}>Puede que la organización no exista o que no hagas parte de su equipo.</EmptyState>
}

/** El permiso de lectura administrativa no concede coordinación en esta organización. */
export function OrgGate({ id, children, allowAdminRead = false }: { id: string; children: (org: Org) => ReactNode; allowAdminRead?: boolean }) {
  const { user } = useSession()
  const query = useQuery(orgQuery(id))
  if (query.isPending || (!query.isFetchedAfterMount && query.isFetching)) return <p className="loading-state" role="status">Cargando tu organización…</p>
  if (query.error) return isMember404(query.error) ? <Unavailable /> : <RetryMessage error={query.error} onRetry={() => query.refetch()} />
  if (!(allowAdminRead && user?.roles.includes('ADMIN')) && query.data.myRole !== 'ORG_OWNER' && query.data.myRole !== 'ORG_COORDINATOR') return <Unavailable />
  return <>{children(query.data)}</>
}
