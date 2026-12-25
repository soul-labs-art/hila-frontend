import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon, type IconName } from './icons'

/** Indicador de pasos. `current` es el índice (desde 0) del paso activo. Con `onStep` cada paso es un botón para ir directo a él. */
export function Stepper({ steps, current, label = 'Progreso del perfil', onStep }: { steps: string[]; current: number; label?: string; onStep?: (index: number) => void }) {
  return <nav className="stepper" aria-label={label}><ol>{steps.map((step, index) => { const body = <><span className="step-dot" aria-hidden="true">{index < current ? <Icon name="check" size={14} /> : index + 1}</span><span>{step}{index < current && <span className="sr-only"> (completado)</span>}</span></>
    return <li key={step} className={index < current ? 'done' : index === current ? 'current' : ''}>{onStep ? <button type="button" className="step-button" aria-current={index === current ? 'step' : undefined} onClick={() => onStep(index)}>{body}</button> : <span className="step-body" aria-current={index === current ? 'step' : undefined}>{body}</span>}</li> })}</ol></nav>
}

/** Desplaza la fila para que el elemento quede centrado, si la fila no cabe. */
function centerInRow(item?: HTMLElement | null) {
  const row = item?.parentElement
  if (item && row && row.scrollWidth > row.clientWidth) row.scrollLeft = item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2
}

export type TabItem = { id: string; label: string; panel: ReactNode; badge?: ReactNode }
/** Pestañas WAI-ARIA: flechas, Inicio y Fin mueven y activan. Soporta uso controlado (value/onChange). */
export function Tabs({ tabs, label, defaultId, value, onChange }: { tabs: TabItem[]; label: string; defaultId?: string; value?: string; onChange?: (id: string) => void }) {
  const [inner, setInner] = useState(defaultId ?? tabs[0]?.id), active = value ?? inner, refs = useRef<Record<string, HTMLButtonElement | null>>({})
  // En móvil las pestañas se desplazan de lado: la activa siempre queda a la vista.
  useEffect(() => centerInRow(refs.current[active ?? '']), [active])
  const select = (id: string) => { setInner(id); onChange?.(id); refs.current[id]?.focus() }
  function keys(event: KeyboardEvent, index: number) {
    const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1
    if (next >= 0) { event.preventDefault(); select(tabs[next].id) }
  }
  return <div className="tabs"><div role="tablist" aria-label={label}>{tabs.map((tab, index) => <button key={tab.id} ref={node => { refs.current[tab.id] = node }} role="tab" type="button" id={`tab-${tab.id}`} aria-selected={active === tab.id} aria-controls={`panel-${tab.id}`} tabIndex={active === tab.id ? 0 : -1} onClick={() => select(tab.id)} onKeyDown={event => keys(event, index)}>{tab.label}{tab.badge}</button>)}</div>{tabs.map(tab => <div key={tab.id} role="tabpanel" id={`panel-${tab.id}`} aria-labelledby={`tab-${tab.id}`} hidden={active !== tab.id} tabIndex={0}>{active === tab.id && tab.panel}</div>)}</div>
}

/** Secciones de una misma página, con el aspecto de las pestañas. En móvil se desliza de lado. */
export function SectionNav({ label, items, current, onSelect }: { label: string; items: { label: string; icon: IconName; disabled?: boolean }[]; current: number; onSelect: (index: number) => void }) {
  const row = useRef<HTMLElement>(null)
  useEffect(() => centerInRow(row.current?.children[current] as HTMLElement | undefined), [current])
  return <nav ref={row} className="section-nav" aria-label={label}>{items.map((item, index) => <button key={item.label} type="button" aria-current={index === current ? 'step' : undefined} disabled={item.disabled} onClick={() => onSelect(index)}><Icon name={item.icon} size={20} />{item.label}</button>)}</nav>
}

export type Crumb = { label: string; to?: string }
/** Ruta de la página. En móvil se reduce a una flecha para volver a la sección anterior. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return <nav className="breadcrumbs" aria-label="Migas de pan"><ol>{items.map((item, index) => <li key={item.label}>{item.to && index < items.length - 1 ? <Link to={item.to} title={item.label}><Icon name="arrowLeft" size={18} /><span className="crumb-text">{item.label}</span></Link> : <span className="crumb-text" title={item.label} aria-current={index === items.length - 1 ? 'page' : undefined}>{item.label}</span>}{index < items.length - 1 && <span aria-hidden="true" className="crumb-sep"><Icon name="chevronRight" size={14} /></span>}</li>)}</ol></nav>
}
/** Enlace «← Volver a…». */
export function BackLink({ to, children }: { to: string; children: ReactNode }) { return <Link className="back-link" to={to}><Icon name="arrowLeft" size={18} />{children}</Link> }
