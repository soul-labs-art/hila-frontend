import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Schemas } from '../../api/client'
import { needPhoto, placeLabel, whenLabel } from './need-format'
import { needLook, type Managed } from './needs-data'
import { photo, photoSrc } from './photos'
import { modalityName } from '../labels'
import { Meta, MetaList, StatusBadge } from '../../ui'

/**
 * Encabezado de las pantallas de gestión que tratan sobre una actividad: foto, estado, título y datos.
 * `children` añade datos propios de la pantalla (usa `Meta`); `compact` deja solo estado, título y nombre.
 */
export function ActivityHeader({ title, need, to, territories, compact = false, children }: { title: string; need: Managed; to: string; territories: Schemas['Territory'][]; compact?: boolean; children?: ReactNode }) {
  const pic = needPhoto(need), look = needLook(need)
  return <div className={`card activity-header${compact ? ' is-compact' : ''}`}>
    {!compact && <span className="activity-header-photo"><img src={photoSrc(pic, 800)} alt="" style={{ objectPosition: photo(pic).focus }} /></span>}
    <div className="activity-header-body">
      <StatusBadge tone={look.tone}>{look.label}</StatusBadge>
      <h1>{title}</h1>
      <p className="activity-header-name"><Link to={to}>{need.title}</Link></p>
      {!compact && <MetaList className="activity-header-meta">
        <Meta icon="calendar">{whenLabel(need)}</Meta>
        <Meta icon="pin">{placeLabel(need, territories)}</Meta>
        {need.modality !== 'REMOTE' && <Meta icon="home">Modalidad: {modalityName(need.modality).toLowerCase()}</Meta>}
        {children}
      </MetaList>}
    </div>
  </div>
}
