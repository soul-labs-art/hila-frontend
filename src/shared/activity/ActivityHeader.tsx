import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Schemas } from '../../api/client'
import { StatusBadge } from '../../ui/components'
import { modalityName } from '../labels'
import { needPhoto, placeLabel, whenLabel } from './need-format'
import { needLook, type Managed } from './needs-data'
import { photo, photoSrc } from './photos'
import { Icon, type IconName } from '../../ui'
import '../../features/explore/explore.css'
import './activity-header.css'

export function HeaderMeta({ icon, children }: { icon: IconName; children: ReactNode }) { return <li><Icon name={icon} size={20} /><span>{children}</span></li> }

/**
 * Encabezado de las pantallas de gestión que tratan sobre una actividad: foto, estado, título y datos.
 * `children` añade datos propios de la pantalla (usa `HeaderMeta`); `compact` deja solo estado, título y nombre.
 */
export function ActivityHeader({ title, need, to, territories, compact = false, children }: { title: string; need: Managed; to: string; territories: Schemas['Territory'][]; compact?: boolean; children?: ReactNode }) {
  const pic = needPhoto(need), look = needLook(need)
  return <div className={`card activity-header${compact ? ' is-compact' : ''}`}>
    {!compact && <span className="activity-header-photo"><img src={photoSrc(pic, 800)} alt="" style={{ objectPosition: photo(pic).focus }} /></span>}
    <div className="activity-header-body">
      <StatusBadge tone={look.tone}>{look.label}</StatusBadge>
      <h1>{title}</h1>
      <p className="activity-header-name"><Link to={to}>{need.title}</Link></p>
      {!compact && <ul className="need-meta activity-header-meta">
        <HeaderMeta icon="calendar">{whenLabel(need)}</HeaderMeta>
        <HeaderMeta icon="pin">{placeLabel(need, territories)}</HeaderMeta>
        {need.modality !== 'REMOTE' && <HeaderMeta icon="home">Modalidad: {modalityName(need.modality).toLowerCase()}</HeaderMeta>}
        {children}
      </ul>}
    </div>
  </div>
}
