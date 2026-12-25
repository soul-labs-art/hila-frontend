import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Icon, type IconName } from './icons'

export type PickerOption = { value: string; label: string; icon: IconName }
const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es')

/** Lista desplegable con un icono por opción. El foco permanece en el botón y la opción activa se anuncia. Para opciones sin icono, usar `Select`. */
export function Picker({ label, options, value, onChange }: { label: string; options: PickerOption[]; value: string; onChange: (value: string) => void }) {
  const id = useId(), root = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), list = useRef<HTMLUListElement>(null), typed = useRef({ text: '', at: 0 })
  const selected = Math.max(0, options.findIndex(option => option.value === value))
  const [open, setOpen] = useState(false), [active, setActive] = useState(selected), [place, setPlace] = useState({ up: false, height: 420 })
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  useEffect(() => { if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' }) }, [open, active])

  function show(index = selected) {
    const box = button.current!.getBoundingClientRect()
    // En móvil, la barra inferior cubre parte de la ventana.
    const below = innerHeight - box.bottom - (matchMedia('(max-width: 720px)').matches ? 84 : 16), above = box.top - 16
    const up = below < 240 && above > below
    setPlace({ up, height: Math.max(140, Math.min(420, up ? above : below)) }); setActive(index); setOpen(true)
  }
  function choose(index: number) { setOpen(false); if (options[index].value !== value) onChange(options[index].value) }
  function find(key: string) {
    const now = Date.now(), text = now - typed.current.at > 700 ? plain(key) : typed.current.text + plain(key)
    typed.current = { text, at: now }
    const from = open ? active : selected, start = text.length === 1 ? from + 1 : from
    for (let step = 0; step < options.length; step++) {
      const index = (start + step) % options.length
      if (plain(options[index].label).startsWith(text)) return index
    }
    return from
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
  const current = options[selected]
  return <div className="form-field picker" ref={root}><label id={`${id}-label`} htmlFor={id}>{label}</label>
    <div className="picker-box">
      <button ref={button} id={id} type="button" role="combobox" className="picker-button" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`} aria-labelledby={`${id}-label ${id}-value`}
        aria-activedescendant={open ? `${id}-${active}` : undefined} onClick={() => { if (open) setOpen(false); else show() }} onKeyDown={keys}>
        <Icon name={current.icon} size={20} /><span id={`${id}-value`}>{current.label}</span><Icon name="chevronDown" size={20} /></button>
      <ul ref={list} id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} hidden={!open} className={`picker-list${place.up ? ' is-up' : ''}`} style={{ maxHeight: place.height }}>
        {options.map((option, index) => <li key={option.value} id={`${id}-${index}`} role="option" aria-selected={index === selected} className={index === active ? 'is-active' : undefined}
          onPointerMove={() => setActive(index)} onPointerDown={event => event.preventDefault()} onClick={() => choose(index)}>
          <Icon name={option.icon} size={20} /><span>{option.label}</span>{index === selected && <Icon name="check" size={18} />}</li>)}
      </ul>
    </div></div>
}
