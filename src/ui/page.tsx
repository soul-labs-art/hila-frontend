import type { ReactNode } from 'react'
import { Icon, type IconName } from './icons'

export function PageHeading({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) { return <div className="page-heading"><div><h1>{title}</h1>{lead && <p>{lead}</p>}</div>{children}</div> }
export function Row({ title, badge, action, icon, leading, children }: { title: ReactNode; badge?: ReactNode; action: ReactNode; icon?: IconName; leading?: ReactNode; children?: ReactNode }) { return <li className="row">{leading ?? <span className="row-icon" aria-hidden="true"><Icon name={icon ?? 'people'} size={26} /></span>}<div className="row-main">{badge}<h2>{title}</h2>{children && <p>{children}</p>}</div><div className="row-side">{action}</div></li> }
/** Estado con texto. Con `icon`, el icono reemplaza al punto de color. */
export function StatusBadge({ tone = 'neutral', icon, children }: { tone?: 'ok' | 'wait' | 'no' | 'neutral'; icon?: IconName; children: ReactNode }) { return <span className={`badge badge-${tone}${icon ? ' has-icon' : ''}`}>{icon && <Icon name={icon} size={16} />}{children}</span> }

/** Lista de datos cortos con icono: fecha, lugar, cupos. */
export function MetaList({ className = '', children }: { className?: string; children: ReactNode }) { return <ul className={`meta-list ${className}`.trim()}>{children}</ul> }
export function Meta({ icon, children }: { icon: IconName; children: ReactNode }) { return <li><Icon name={icon} size={20} /><span>{children}</span></li> }
