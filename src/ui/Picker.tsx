import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { fieldMessage } from '../api/errors'
import { useFieldValidity } from './field-validity'
import { FieldNote } from './fields'
import { Icon, type IconName } from './icons'

export type PickerOption = { value: string; label: string; icon?: IconName; hint?: string; group?: string }
type PickerProps = {
  label: string; options: PickerOption[]
  /** Con `value` lo controla quien lo usa; con `defaultValue` guarda su propia elección. */
  value?: string; defaultValue?: string; onChange?: (value: string) => void
  /** Nombre del dato en el formulario y en los errores del servidor. */
  name?: string; id?: string; error?: unknown; hint?: string; required?: boolean; disabled?: boolean
  /** Icono del botón cuando la opción elegida no trae uno propio. */
  icon?: IconName
  /** Texto cuando todavía no hay una opción elegida. Sin él se muestra la primera. */
  placeholder?: string
}
const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es')
const edge = 12

/** Lista desplegable de Hila. Admite iconos, ayudas y grupos. El foco permanece en el botón y la opción activa se anuncia. */
export function Picker({ label, options, value: given, defaultValue = '', onChange, name, id: ownId, error, hint, required, disabled, icon, placeholder }: PickerProps) {
  const auto = useId(), id = ownId ?? name ?? auto, root = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), list = useRef<HTMLDivElement>(null), typed = useRef({ text: '', at: 0 })
  const [inner, setInner] = useState(defaultValue), value = given ?? inner
  const found = options.findIndex(option => option.value === value), selected = found < 0 && !placeholder ? 0 : found
  const [open, setOpen] = useState(false), [active, setActive] = useState(0), [place, setPlace] = useState<CSSProperties>({})
  const validity = useFieldValidity(() => button.current), message = fieldMessage(error, name ?? '') || (validity.problem ? 'Elige una opción.' : ''), help = message || hint

  /** La lista va en la capa superior del navegador, así ningún panel ni ventana la recorta. */
  const locate = useCallback(() => {
    const box = button.current?.getBoundingClientRect()
    if (!box) return
    if (box.bottom < 0 || box.top > innerHeight) { setOpen(false); return }
    // En móvil, la barra inferior cubre parte de la ventana.
    const below = innerHeight - box.bottom - (matchMedia('(max-width: 720px)').matches ? 84 : 16), above = box.top - 16
    const up = below < 240 && above > below, width = Math.min(Math.max(box.width, 220), innerWidth - edge * 2)
    setPlace({ left: Math.max(edge, Math.min(box.left, innerWidth - width - edge)), width, maxHeight: Math.max(140, Math.min(420, up ? above : below)),
      ...(up ? { top: 'auto', bottom: innerHeight - box.top + 6 } : { top: box.bottom + 6, bottom: 'auto' }) })
  }, [])
  useLayoutEffect(() => {
    if (!open) return
    const panel = list.current
    panel?.showPopover?.()
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false) }
    const moved = (event: Event) => { if (event.target !== panel) locate() }
    document.addEventListener('pointerdown', outside); addEventListener('scroll', moved, true); addEventListener('resize', moved)
    return () => { panel?.hidePopover?.(); document.removeEventListener('pointerdown', outside); removeEventListener('scroll', moved, true); removeEventListener('resize', moved) }
  }, [open, locate])
  useEffect(() => { if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: 'nearest' }) }, [open, active, id])

  function show(index = Math.max(0, selected)) { locate(); setActive(index); setOpen(true) }
  function choose(index: number) {
    const option = options[index]
    setOpen(false); validity.clear()
    if (!option || option.value === value) return
    setInner(option.value); onChange?.(option.value)
  }
  function find(key: string) {
    const now = Date.now(), text = now - typed.current.at > 700 ? plain(key) : typed.current.text + plain(key)
    typed.current = { text, at: now }
    const from = Math.max(0, open ? active : selected), start = text.length === 1 ? from + 1 : from
    const search = (matches: (name: string) => boolean) => {
      for (let step = 0; step < options.length; step++) { const index = (start + step) % options.length; if (matches(plain(options[index].label))) return index }
      return -1
    }
    const first = search(item => item.startsWith(text)), any = first < 0 ? search(item => item.includes(` ${text}`)) : first
    return any < 0 ? from : any
  }
  function keys(event: KeyboardEvent) {
    const { key } = event, last = options.length - 1
    if (key === 'Tab') { setOpen(false); return }
    if (event.ctrlKey || event.metaKey) return
    const typing = key.length === 1 && (key !== ' ' || (typed.current.text !== '' && Date.now() - typed.current.at < 700))
    if (typing) { event.preventDefault(); const index = find(key); if (open) setActive(index); else show(index); return }
    if (!open) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) { event.preventDefault(); show() } return }
    if (key === 'Escape') { event.preventDefault(); event.stopPropagation(); setOpen(false) }
    else if (key === 'Enter' || key === ' ') { event.preventDefault(); choose(active) }
    else if (key === 'ArrowDown') { event.preventDefault(); setActive(Math.min(last, active + 1)) }
    else if (key === 'ArrowUp') { event.preventDefault(); setActive(Math.max(0, active - 1)) }
    else if (key === 'Home') { event.preventDefault(); setActive(0) }
    else if (key === 'End') { event.preventDefault(); setActive(last) }
  }
  const current: PickerOption | undefined = options[selected], lead = current?.icon ?? icon
  const row = (option: PickerOption, index: number) => <div key={option.value} id={`${id}-${index}`} role="option" aria-selected={index === selected} className={`picker-option${index === active ? ' is-active' : ''}`}
    onPointerMove={() => setActive(index)} onPointerDown={event => event.preventDefault()} onClick={() => choose(index)}>
    {option.icon && <Icon name={option.icon} size={20} />}<span>{option.label}{option.hint && <small>{option.hint}</small>}</span>{index === selected && <Icon name="check" size={18} />}</div>
  // Las opciones seguidas del mismo grupo comparten encabezado.
  const groups: { name?: string; from: number; items: PickerOption[] }[] = []
  options.forEach((option, index) => { const last = groups.at(-1); if (last && last.name === option.group) last.items.push(option); else groups.push({ name: option.group, from: index, items: [option] }) })
  return <div className="form-field picker" ref={root}><label id={`${id}-label`} htmlFor={id}>{label}</label>
    <div className="picker-box">
      <button ref={button} id={id} name={name} type="button" role="combobox" className={`picker-button${current ? '' : ' is-empty'}`} disabled={disabled} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`} aria-labelledby={`${id}-label ${id}-value`}
        aria-required={required || undefined} aria-invalid={!!message} aria-describedby={help ? `${id}-help` : undefined} aria-activedescendant={open ? `${id}-${active}` : undefined} onClick={() => { if (open) setOpen(false); else show() }} onKeyDown={keys}>
        {lead && <Icon name={lead} size={20} />}<span id={`${id}-value`}>{current?.label ?? placeholder}</span><Icon name="chevronDown" size={20} /></button>
      {name && (required
        ? <input className="picker-value" name={name} value={value} required disabled={disabled} tabIndex={-1} aria-hidden="true" autoComplete="off" onChange={() => {}} onInvalid={validity.onInvalid} />
        : <input type="hidden" name={name} value={value} disabled={disabled} />)}
      <div ref={list} id={`${id}-list`} role="listbox" popover="manual" aria-labelledby={`${id}-label`} className="picker-list" style={place} hidden={!open}>
        {open && groups.map(group => group.name ? <div key={group.from} role="group" aria-labelledby={`${id}-group-${group.from}`}><div id={`${id}-group-${group.from}`} className="picker-group">{group.name}</div>{group.items.map((option, step) => row(option, group.from + step))}</div>
          : group.items.map((option, step) => row(option, group.from + step)))}
      </div>
    </div><FieldNote id={`${id}-help`} message={message} hint={hint} /></div>
}
