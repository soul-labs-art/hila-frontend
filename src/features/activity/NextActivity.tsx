// Lo que sigue para la persona voluntaria: una confirmación pendiente, su próxima actividad o una postulación en revisión.
import { useQueries, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { myApplications } from '../../shared/activity/my-applications'
import { placeLabel, needPhoto, whenLabel } from '../../shared/activity/need-format'
import { territoriesQuery } from '../../shared/activity/needs-data'
import { photo, photoSrc } from '../../shared/activity/photos'
import { isPast, plural } from '../../shared/format'
import { Card, Icon, Meta, MetaList, RetryMessage, SkeletonLine, StatusBadge } from '../../ui'
import { isConfirmed, isOpen, needQuery, needsConfirm, stateOf, type Application, type Need } from './application-state'
import './next-activity.css'

/** Orden de atención; `null` si ya no hay nada que hacer ni esperar antes de la actividad. */
function priority(app: Application, need: Need) {
  if (isConfirmed(app)) return isPast(need.endsAt) ? null : 1
  if (need.status !== 'PUBLISHED' || isPast(need.startsAt)) return null
  if (needsConfirm(app)) return need.slotsAvailable > 0 ? 0 : null
  return 2
}

export function NextActivity() {
  const query = useQuery(myApplications), territories = useQuery(territoriesQuery), open = (query.data ?? []).filter(isOpen)
  const needs = useQueries({ queries: open.map(app => needQuery(app.needId)) })
  if (query.error) return <RetryMessage error={query.error} onRetry={() => query.refetch()} />
  if (query.isPending || needs.some(item => item.isPending)) return <><p className="sr-only" role="status">Buscando lo que sigue…</p><div className="card activity-header skeleton" aria-hidden="true"><span className="activity-header-photo" /><div className="activity-header-body next-skeleton"><SkeletonLine width={40} /><SkeletonLine width={70} /><SkeletonLine width={60} /></div></div></>
  const items = open.flatMap((app, index) => { const need = needs[index].data, rank = need ? priority(app, need) : null; return need && rank !== null ? [{ app, need, rank }] : [] })
    .sort((a, b) => a.rank - b.rank || a.need.startsAt.localeCompare(b.need.startsAt))
  const next = items[0], others = items.length - 1
  const failed = needs.find(item => item.error)
  if (!next && failed) return <RetryMessage error={failed.error} onRetry={() => needs.forEach(item => { if (item.error) void item.refetch() })} />
  if (!next) return <Card className="next-empty"><h3>Encuentra tu próxima actividad</h3><p>Revisa las oportunidades de tu territorio y postúlate a la que vaya contigo.</p><Link className="action primary" to="/explorar">Explorar oportunidades<Icon name="arrowRight" size={20} /></Link></Card>
  const { app, need, rank } = next, view = stateOf(app, need), pic = needPhoto(need)
  return <><article className="card activity-header" aria-labelledby="next-title">
    <span className="activity-header-photo"><img src={photoSrc(pic, 800)} alt="" style={{ objectPosition: photo(pic).focus }} /></span>
    <div className="activity-header-body"><StatusBadge tone={view.tone} icon={view.icon}>{view.label}</StatusBadge>
      <h3 className="activity-header-name" id="next-title">{need.title}</h3><p className="next-lead">{view.lead}</p>
      <MetaList className="activity-header-meta"><Meta icon="calendar">{whenLabel(need)}</Meta><Meta icon="pin">{placeLabel(need, territories.data?.items ?? [])}</Meta><Meta icon="people">{need.organization.name}</Meta></MetaList>
      <Link className={`action next-action${rank === 0 ? ' primary' : ''}`} to={`/actividad/${app.id}`}>{rank === 0 ? 'Confirmar mi participación' : 'Ver actividad'}<Icon name="arrowRight" size={20} /></Link></div>
  </article>{others > 0 && <p className="next-more"><Link to="/actividad">Ver {plural(others, 'actividad más', 'actividades más')} en curso</Link></p>}</>
}
