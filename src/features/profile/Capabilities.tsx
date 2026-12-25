// Secciones independientes del perfil voluntario.
// Cada sección carga sus valores del servidor y se guarda por separado.
import { useState, type FormEvent, type ReactNode } from 'react'
import { useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query'
import { api, ApiFailure, type Schemas } from '../../api/client'
import { Feedback, Field, Select, Submit } from '../../ui/components'
import { proficiencyName, territoryGroups, weekdays } from '../../shared/activity/need-format'
import type { Volunteer } from '../../shared/profile/ProfileCard'
import { Card, Chip, ChipGroup, Icon, Notice, RadioCards } from '../../ui'
import type { IconName } from '../../ui/icons'
import { profileSteps } from '../../shared/profile/volunteer'
import './capabilities.css'
import { ProfileExtras } from './ProfileExtras'

type Save = { busy: boolean; error?: unknown; notice: string }
function useSave() {
  const [state, setState] = useState<Save>({ busy: false, notice: '' })
  const reset = () => setState(current => current.error || current.notice ? { busy: false, notice: '' } : current)
  async function run(task: () => Promise<void>, notice: string) {
    setState({ busy: true, notice: '' })
    try { await task(); setState({ busy: false, notice }) } catch (error) { setState({ busy: false, error, notice: '' }) }
  }
  return [state, run, reset] as const
}
const fieldMessage = (error: unknown, field: string) => error instanceof ApiFailure ? (error.detail.fieldErrors ?? []).filter(item => item.field === field).map(item => item.message).join(' ') : ''

/** Espera a que las consultas terminen; si una falla, muestra el error con reintento. */
function Gate({ queries, label, children }: { queries: UseQueryResult<unknown>[]; label: string; children: () => ReactNode }) {
  const failed = queries.find(query => query.error)
  if (failed) return <Card as="section" className="capacity-card"><Feedback error={failed.error} /><button type="button" className="action" onClick={() => queries.forEach(query => void query.refetch())}>Volver a intentar</button></Card>
  if (queries.some(query => query.isPending)) return <Card as="section" className="capacity-card"><p className="loading-state" role="status">{label}</p></Card>
  return <>{children()}</>
}
function Section({ id, title, lead, save, onSubmit, label, children, help }: { id: string; title: string; lead: string; save: Save; onSubmit: () => void; label: string; children: ReactNode; help?: ReactNode }) {
  return <Card as="section" className="capacity-card" aria-labelledby={id}>{help}<h2 id={id}>{title}</h2><p className="panel-lead">{lead}</p>
    <form onSubmit={(event: FormEvent) => { event.preventDefault(); onSubmit() }} noValidate><div className="capacity-body">{children}</div><Feedback error={save.error} success={save.notice} /><div className="form-actions"><Submit busy={save.busy}>{label}</Submit></div></form></Card>
}
const skillLevels = [
  {value:'BASIC',label:'Básico',hint:'Puedo ayudar con acompañamiento.'},
  {value:'INTERMEDIATE',label:'Autónomo',hint:'Puedo realizar tareas por mi cuenta.'},
  {value:'ADVANCED',label:'Avanzado',hint:'Puedo asumir tareas complejas.'},
  {value:'EXPERT',label:'Experto',hint:'Tengo un dominio especializado.'},
]
function LevelHelp() {
  const [open,setOpen] = useState(false)
  const [dismissed,setDismissed] = useState(false)
  return <div className={`level-help${open ? ' is-open' : ''}${dismissed ? ' is-dismissed' : ''}`}
    onMouseEnter={()=>setDismissed(false)} onMouseLeave={()=>{setOpen(false);setDismissed(false)}}
    onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget)) {setOpen(false);setDismissed(false)}}}
    onKeyDown={event=>{if(event.key==='Escape'){setOpen(false);setDismissed(true)}}}>
    <button type="button" className="level-help-button" aria-label="Información sobre los niveles"
      aria-describedby="skill-level-help" onFocus={()=>setDismissed(false)} onClick={()=>{setDismissed(open);setOpen(value=>!value)}}>
      <Icon name="info" size={24}/>
    </button>
    <div id="skill-level-help" role="tooltip" className="level-help-content">
      <strong>Qué significa cada nivel</strong>
      {skillLevels.map(level=><p key={level.value}><strong>{level.label}</strong><br/>{level.hint}</p>)}
    </div>
  </div>
}
const byCategory = <T extends { category: string; name: string }>(entries: T[]) => [...entries.reduce((map, entry) => map.set(entry.category, [...(map.get(entry.category) ?? []), entry]), new Map<string, T[]>())].map(([category, items]) => ({ category, items: items.sort((a, b) => a.name.localeCompare(b.name, 'es')) })).sort((a, b) => a.category.localeCompare(b.category, 'es'))
const categoryIcons: Record<string, IconName> = {
  'Tecnología': 'computer', 'Educación y cultura': 'book', 'Idiomas': 'language',
  'Áreas profesionales': 'briefcase', 'Bienestar': 'heart', 'Comunicación': 'camera',
  'Creatividad': 'palette', 'Cuidado animal': 'paw', 'Medio ambiente': 'leaf',
  'Organización': 'people', 'Transporte': 'car', 'Equipo': 'tools',
  'Tecnología y equipo': 'computer', 'Espacios': 'home',
}
function CategoryChips({ entries, selected, onToggle, hideSelection = false }: { entries: Schemas['Skill'][]; selected: (id: string) => boolean; onToggle: (id: string, on: boolean) => void; hideSelection?: boolean }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const groups = byCategory(entries)
  const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es')
  const visible = entries.filter(entry => (!category || entry.category === category) && normalize(entry.name).includes(normalize(search)))
  const chosen = entries.filter(entry => selected(entry.id))
  return <div className={`capacity-picker${chosen.length && !hideSelection ? ' has-selection' : ''}`}>
    <div className="capacity-browser">
    <Field label="Buscar en el catálogo" name="capacity-search" type="search" value={search}
      onChange={event => setSearch(event.target.value)} placeholder="Escribe una habilidad o recurso…" autoComplete="off" />
    <div className="capacity-category-grid" role="group" aria-label="Categorías">
      <button type="button" className="category-tile" aria-pressed={!category} onClick={() => setCategory('')}>
        <Icon name="grid" size={28} /><span>Todas</span>
      </button>
      {groups.map(group => <button key={group.category} type="button" className="category-tile"
        aria-pressed={category === group.category} onClick={() => setCategory(category === group.category ? '' : group.category)}>
        <Icon name={categoryIcons[group.category] ?? 'tag'} size={28} /><span>{group.category}</span>
      </button>)}
    </div>
    <p className="capacity-note" role="status">{visible.length} opciones disponibles</p>
    <ChipGroup legend={search ? 'Sugerencias del catálogo' : category || 'Opciones del catálogo'}>
      {visible.map(entry => <Chip key={entry.id} name={entry.slug} checked={selected(entry.id)}
        onChange={event => onToggle(entry.id, event.target.checked)}>{entry.name}</Chip>)}
    </ChipGroup>
    {visible.length === 0 && <p>Prueba otra palabra o categoría.</p>}
    </div>
    {chosen.length > 0 && !hideSelection && <aside className="capacity-selection" aria-labelledby="capacity-selection-title">
      <div className="selection-heading"><h3 id="capacity-selection-title">Mi selección</h3><span className="selection-count">{chosen.length}</span></div>
      <ul className="selection-list">{chosen.map(entry => <li key={entry.id}>
        <Icon name={categoryIcons[entry.category] ?? 'tag'} size={20} />
        <span>{entry.name}<small>{entry.category}</small></span>
        <button type="button" className="selection-remove" aria-label={`Quitar ${entry.name}`}
          onClick={() => onToggle(entry.id, false)}><Icon name="x" size={18} /></button>
      </li>)}</ul>
    </aside>}
  </div>
}

const catalog = (kind: 'skills' | 'resources') => ({ queryKey: ['catalog', kind], queryFn: () => api<Schemas['SkillPage']>(`/catalogs/${kind}?size=100`), staleTime: 300_000, retry: false })
const hint = (count: number, one: string, many: string) => <p className="capacity-count" aria-live="polite">{count ? `${count} ${count === 1 ? one : many}` : 'Aún no has elegido ninguna.'}</p>

export function SkillsSection() {
  const skills = useQuery(catalog('skills')), mine = useQuery({ queryKey: ['me', 'skills'], queryFn: () => api<Schemas['VolunteerSkill'][]>('/me/skills'), retry: false })
  return <Gate queries={[skills, mine]} label="Cargando tus habilidades…">{() => <SkillsForm options={skills.data!.items} current={mine.data!} />}</Gate>
}
function SkillsForm({ options, current }: { options: Schemas['Skill'][]; current: Schemas['VolunteerSkill'][] }) {
  const client = useQueryClient(), [save, run, reset] = useSave()
  const [items, setItems] = useState<Schemas['VolunteerSkillInput'][]>(() => current.map(({skill, ...item}) => ({...item, skillId:skill.id})))
  const entries = [...options, ...current.map(item => item.skill).filter(skill => !options.some(option => option.id === skill.id))], nameOf = (id: string) => entries.find(entry => entry.id === id)?.name ?? 'Habilidad'
  const toggle = (id: string, on: boolean) => { reset(); setItems(list => on ? [...list, { skillId: id, proficiency: null, yearsExperience: null, willingToUse:true, willingToTeach:false, wantsToLearn:false }] : list.filter(item => item.skillId !== id)) }
  const edit = (index: number, patch: Partial<Schemas['VolunteerSkillInput']>) => { reset(); setItems(list => list.map((item, at) => at === index ? { ...item, ...patch } : item)) }
  const levels = items.length ? <div className="level-list">{items.map((item, index) => <div key={item.skillId} className="selected-skill-item"><details className="selected-skill">
      <summary><Icon name={categoryIcons[entries.find(entry=>entry.id===item.skillId)?.category??'']??'tag'} size={20}/>
        <span>{nameOf(item.skillId)}<small>{item.languageLevel ?? (item.professionalStatus ? ({STUDENT:'Estudiante',GRADUATE:'Graduado',PRACTICING:'En ejercicio'}[item.professionalStatus]) : item.proficiency ? proficiencyName(item.proficiency) : 'Elegir nivel')}</small></span>
        <Icon name="chevronDown" size={18}/>
      </summary>
      <div className="selected-skill-body">
      {!['Idiomas','Áreas profesionales'].includes(entries.find(entry=>entry.id===item.skillId)?.category??'') && <RadioCards className="skill-level-choices" hideLegend name={`items[${index}].proficiency`} legend={`Nivel de ${nameOf(item.skillId)}`}
        value={item.proficiency??''} onChange={value=>edit(index,{proficiency:value as Schemas['VolunteerSkillInput']['proficiency']})}
        options={skillLevels}/>}
      {entries.find(entry => entry.id === item.skillId)?.category === 'Idiomas' && <Select label="Nivel de idioma" name={`language-${index}`} value={item.languageLevel ?? ''} onChange={event => edit(index, {languageLevel:(event.target.value||null) as Schemas['VolunteerSkillInput']['languageLevel']})}><option value="">Por definir</option>{['A1','A2','B1','B2','C1','C2'].map(level=><option key={level}>{level}</option>)}</Select>}
      {entries.find(entry => entry.id === item.skillId)?.category === 'Áreas profesionales' && <Select label="Situación profesional" name={`profession-${index}`} value={item.professionalStatus ?? ''} onChange={event=>edit(index,{professionalStatus:(event.target.value||null) as Schemas['VolunteerSkillInput']['professionalStatus']})}><option value="">Por definir</option><option value="STUDENT">Estudiante</option><option value="GRADUATE">Graduado</option><option value="PRACTICING">En ejercicio</option></Select>}
      <div className="skill-sharing">
        <ChipGroup legend="Quiero" className="skill-sharing-choices">
          <Chip checked={item.willingToUse ?? true} onChange={event=>edit(index,{willingToUse:event.target.checked})}>Usar</Chip>
          <Chip checked={item.willingToTeach ?? false} onChange={event=>edit(index,{willingToTeach:event.target.checked})}>Enseñar</Chip>
          <Chip checked={item.wantsToLearn ?? false} onChange={event=>edit(index,{wantsToLearn:event.target.checked})}>Aprender</Chip>
        </ChipGroup>
      </div></div></details><button type="button" className="skill-remove" aria-label={`Quitar ${nameOf(item.skillId)}`} title={`Quitar ${nameOf(item.skillId)}`} onClick={()=>toggle(item.skillId,false)}><Icon name="trash" size={18}/></button></div>)}</div> : <p className="capacity-note">Selecciona una habilidad para indicar cómo puedes aportar.</p>
  return <form className="skills-layout" onSubmit={event=>{
    event.preventDefault()
    void run(async()=>{
      client.setQueryData(['me','skills'],await api<Schemas['VolunteerSkill'][]>('/me/skills',{method:'PUT',body:{items}}))
    },'Tus habilidades quedaron guardadas.')
  }}>
    <Card as="section" className="capacity-card skills-catalog" aria-labelledby="skills-title">
      <LevelHelp/>
      <h2 id="skills-title">¿En qué te gustaría apoyar?</h2>
      <p className="panel-lead">Elige lo que sabes hacer. Las organizaciones lo usan para ver si encajas; tú decides a qué te postulas.</p>
      <CategoryChips entries={entries} selected={id=>items.some(item=>item.skillId===id)} onToggle={toggle} hideSelection/>
      {hint(items.length,'habilidad elegida.','habilidades elegidas.')}
    </Card>
    <aside className="capacity-selection skill-selection" aria-labelledby="skill-selection-title">
      <div className="selection-heading"><h3 id="skill-selection-title">Mi selección</h3><span className="selection-count">{items.length}</span></div>
      {levels}
      <Feedback error={save.error} success={save.notice}/>
      <div className="form-actions"><Submit busy={save.busy}>Guardar habilidades</Submit></div>
    </aside>
  </form>
}

export function ResourcesSection() {
  const resources = useQuery(catalog('resources')), mine = useQuery({ queryKey: ['me', 'resources'], queryFn: () => api<Schemas['VolunteerResource'][]>('/me/resources'), retry: false })
  return <Gate queries={[resources, mine]} label="Cargando tus recursos…">{() => <ResourcesForm options={resources.data!.items} current={mine.data!} />}</Gate>
}
function ResourcesForm({ options, current }: { options: Schemas['Resource'][]; current: Schemas['VolunteerResource'][] }) {
  const client = useQueryClient(), [save, run, reset] = useSave()
  const [items, setItems] = useState<Schemas['VolunteerResourceInput'][]>(() => current.map(({resource,...item}) => ({...item, resourceId:resource.id})))
  const entries = [...options, ...current.map(item => item.resource).filter(resource => !options.some(option => option.id === resource.id))], nameOf = (id: string) => entries.find(entry => entry.id === id)?.name ?? 'Recurso'
  const toggle = (id: string, on: boolean) => { reset(); setItems(list => on ? [...list, { resourceId: id, details: null }] : list.filter(item => item.resourceId !== id)) }
  return <Section id="resources-title" title="Recursos que puedes aportar" lead="Opcional. Si tienes equipo, herramientas o un espacio que prestarías, cuéntalo. Nadie te lo exige para postularte." save={save} label="Guardar recursos" onSubmit={() => void run(async () => { client.setQueryData(['me', 'resources'], await api<Schemas['VolunteerResource'][]>('/me/resources', { method: 'PUT', body: { items } })) }, 'Tus recursos quedaron guardados.')}>
    <CategoryChips entries={entries} selected={id => items.some(item => item.resourceId === id)} onToggle={toggle} />
    {hint(items.length, 'recurso elegido.', 'recursos elegidos.')}
    {items.length > 0 && <div className="level-list"><h3>Detalles</h3><p className="capacity-note">Opcional. Por ejemplo, la marca, la cantidad o cuándo lo puedes llevar.</p>{items.map((item, index) => <fieldset key={item.resourceId} className="level-row is-single"><legend>{nameOf(item.resourceId)}</legend>
      {entries.find(entry=>entry.id===item.resourceId)?.category==='Transporte' && <ChipGroup legend="¿Qué estarías dispuesto a transportar?">
        {[['PEOPLE','Personas'],['FOOD','Alimentos'],['DONATIONS','Donaciones'],['ANIMALS','Animales']].map(([value,label])=><Chip key={value} checked={(item.transportUses??[]).includes(value as NonNullable<Schemas['VolunteerResourceInput']['transportUses']>[number])} onChange={event=>{
          reset();setItems(list=>list.map((entry,at)=>at===index?{...entry,transportUses:event.target.checked?[...(entry.transportUses??[]),value as NonNullable<Schemas['VolunteerResourceInput']['transportUses']>[number]]:(entry.transportUses??[]).filter(use=>use!==value)}:entry))
        }}>{label}</Chip>)}
      </ChipGroup>}
      <Field label="Detalle" name={`items[${index}].details`} maxLength={280} value={item.details ?? ''} error={save.error} onChange={event => { reset(); setItems(list => list.map((entry, at) => at === index ? { ...entry, details: event.target.value || null } : entry)) }} /></fieldset>)}</div>}
  </Section>
}

const toMinutes = (value: string) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5))
const toClock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
export function AvailabilitySection() {
  const mine = useQuery({ queryKey: ['me', 'availability'], queryFn: () => api<Schemas['Availability']>('/me/availability'), retry: false })
  return <Gate queries={[mine]} label="Cargando tu disponibilidad…">{() => <AvailabilityForm current={mine.data!} />}</Gate>
}
function AvailabilityForm({ current }: { current: Schemas['Availability'] }) {
  const client = useQueryClient(), [save, run, reset] = useSave(), [items, setItems] = useState(current.items)
  const add = (weekday: number) => { reset(); setItems(list => { const last = list.filter(item => item.weekday === weekday).map(item => toMinutes(item.endsAt)).sort((a, b) => a - b).pop(), start = last === undefined ? 9 * 60 : Math.min(last, 23 * 60); return [...list, { weekday, startsAt: toClock(start), endsAt: toClock(last === undefined ? 12 * 60 : Math.min(start + 120, 23 * 60 + 59)) }] }) }
  const edit = (index: number, patch: Partial<Schemas['AvailabilitySlot']>) => { reset(); setItems(list => list.map((item, at) => at === index ? { ...item, ...patch } : item)) }
  const remove = (index: number) => { reset(); setItems(list => list.filter((_, at) => at !== index)) }
  return <Section id="availability-title" title="Tu disponibilidad" lead="Cuándo puedes participar, en hora de Colombia. Cada franja va de una hora a otra el mismo día; si cruza la medianoche, divídela entre dos días." save={save} label="Guardar disponibilidad" onSubmit={() => void run(async () => { client.setQueryData(['me', 'availability'], await api<Schemas['Availability']>('/me/availability', { method: 'PUT', body: { timezone: 'America/Bogota', items } })) }, 'Tu disponibilidad quedó guardada.')}>
    <div className="availability-presets">
      <table className="availability-matrix"><caption>Mi disponibilidad semanal</caption>
        <thead><tr><th scope="col">Franja</th>{weekdays.map((day, index) => <th scope="col" key={day}><abbr title={day}>{['L', 'M', 'X', 'J', 'V', 'S', 'D'][index]}</abbr></th>)}</tr></thead>
        <tbody>{[['Mañana', '08:00', '12:00'], ['Tarde', '14:00', '18:00'], ['Noche', '18:00', '22:00']].map(([label, start, end]) =>
          <tr key={label}><th scope="row">{label}</th>{weekdays.map((day, index) => {
            const weekday = index + 1
            const covered = items.some(slot => slot.weekday === weekday && slot.startsAt <= start && slot.endsAt >= end)
            function toggle() {
              reset()
              setItems(list => {
                const rest = list.filter(slot => slot.weekday !== weekday || slot.endsAt <= start || slot.startsAt >= end)
                const intersecting = list.filter(slot => slot.weekday === weekday && slot.endsAt > start && slot.startsAt < end)
                if (covered) {
                  return [...rest, ...intersecting.flatMap(slot => [
                    ...(slot.startsAt < start ? [{...slot, endsAt: start}] : []),
                    ...(slot.endsAt > end ? [{...slot, startsAt: end}] : []),
                  ])]
                }
                return [...rest, {weekday, startsAt: intersecting.reduce((value, slot) => slot.startsAt < value ? slot.startsAt : value, start),
                  endsAt: intersecting.reduce((value, slot) => slot.endsAt > value ? slot.endsAt : value, end)}]
              })
            }
            return <td key={day}><button type="button" aria-label={`${day}, ${label.toLowerCase()} de ${start} a ${end}`}
              aria-pressed={covered} onClick={toggle}>{covered ? <Icon name="check" size={18} /> : <span aria-hidden="true">+</span>}</button></td>
          })}</tr>)}</tbody>
      </table>
      <div className="capacity-categories"><button type="button" className="action" onClick={() => { reset(); setItems(list => [...list.filter(slot => slot.weekday < 6), ...[6,7].flatMap(weekday => [{weekday,startsAt:'08:00',endsAt:'12:00'},{weekday,startsAt:'14:00',endsAt:'18:00'}])]) }}>Fines de semana</button>
        <button type="button" className="action" onClick={() => { reset(); setItems([]) }}>Limpiar</button></div>
      <p role="status">{items.length} franjas disponibles</p>
    </div>
    <details><summary>Ajustar horas exactas por día</summary>
    <div className="week">{weekdays.map((day, offset) => { const weekday = offset + 1, slots = items.map((item, index) => ({ item, index })).filter(entry => entry.item.weekday === weekday)
      return <fieldset key={day} className="day-row"><legend>{day}</legend>
        {slots.length === 0 && <p className="day-empty">Sin franjas</p>}
        {slots.map(({ item, index }, order) => { const extra = fieldMessage(save.error, `items[${index}]`)
          return <div key={index} className="slot"><div className="slot-fields"><Field label="Desde" name={`items[${index}].startsAt`} type="time" value={item.startsAt} error={save.error} onChange={event => edit(index, { startsAt: event.target.value })} /><Field label="Hasta" name={`items[${index}].endsAt`} type="time" value={item.endsAt} error={save.error} onChange={event => edit(index, { endsAt: event.target.value })} />
            <button type="button" className="icon-button" aria-label={`Quitar franja ${order + 1} del ${day.toLowerCase()}`} onClick={() => remove(index)}><Icon name="x" size={20} /></button></div>{extra && <small className="field-error">{extra}</small>}</div> })}
        <button type="button" className="text-button add-slot" aria-label={`Agregar franja el ${day.toLowerCase()}`} onClick={() => add(weekday)}><Icon name="plus" size={18} />Agregar franja</button></fieldset> })}</div>
    </details>
    {items.length === 0 && <Notice icon="calendar">Sin franjas, las organizaciones verán que no indicaste cuándo puedes. Puedes guardarlo así y completarlo después.</Notice>}
  </Section>
}

export function AreasSection() {
  const territories = useQuery({ queryKey: ['catalog', 'territories'], queryFn: () => api<Schemas['TerritoryPage']>('/catalogs/territories?size=100'), staleTime: 300_000, retry: false }), mine = useQuery({ queryKey: ['me', 'service-areas'], queryFn: () => api<Schemas['Territory'][]>('/me/service-areas'), retry: false })
  return <Gate queries={[territories, mine]} label="Cargando territorios…">{() => <AreasForm options={territories.data!.items} current={mine.data!} />}</Gate>
}
function AreasForm({ options, current }: { options: Schemas['Territory'][]; current: Schemas['Territory'][] }) {
  const client = useQueryClient(), [save, run, reset] = useSave(), [ids, setIds] = useState(() => current.map(item => item.id))
  const all = [...options, ...current.filter(item => !options.some(option => option.id === item.id))]
  return <Section id="areas-title" title="Tu territorio" lead="Dónde te gustaría participar. Puedes elegir varios." save={save} label="Guardar territorio" onSubmit={() => void run(async () => { client.setQueryData(['me', 'service-areas'], await api<Schemas['Territory'][]>('/me/service-areas', { method: 'PUT', body: { territoryIds: ids } })) }, 'Tu territorio quedó guardado.')}>
    <div className="chip-sections">{territoryGroups(all).map(group => <ChipGroup key={group.label} legend={group.label} className="chip-section">{group.items.map(item => <Chip key={item.id} name={`territory-${item.slug}`} checked={ids.includes(item.id)} onChange={event => { reset(); setIds(list => event.target.checked ? [...list, item.id] : list.filter(id => id !== item.id)) }}>{item.name}</Chip>)}</ChipGroup>)}</div>
    {hint(ids.length, 'territorio elegido.', 'territorios elegidos.')}
  </Section>
}

export function ModalitySection({ profile, onSaved }: { profile: Volunteer; onSaved: () => void }) {
  const [save, run, reset] = useSave(), [value, setValue] = useState(profile.preferredModality ?? '')
  return <Section id="modality-title" title="Modalidad preferida" lead="Cómo te resulta más cómodo participar." save={save} label="Guardar modalidad" onSubmit={() => void run(async () => {
    await api('/me/volunteer-profile', { method: 'PUT', body: { biography: profile.biography, profession: profile.profession, educationLevel: profile.educationLevel, preferredModality: value || null } }); onSaved()
  }, 'Tu modalidad quedó guardada.')}>
    <RadioCards name="preferredModality" legend="Modalidad" hideLegend value={value} onChange={next => { reset(); setValue(next) }} options={[{ value: 'IN_PERSON', label: 'Presencial', hint: 'En el lugar de la actividad' }, { value: 'REMOTE', label: 'Remoto', hint: 'Desde donde estés' }, { value: 'HYBRID', label: 'Híbrido', hint: 'Un poco de cada una' }, { value: '', label: 'Por definir', hint: 'Lo decido con cada actividad' }]} />
  </Section>
}

/** Botones para avanzar y volver entre pasos. */
export function StepFooter({ step, onStep }: { step: number; onStep: (step: number) => void }) {
  return <div className="step-footer">{step > 0 ? <button type="button" className="action" onClick={() => onStep(step - 1)}><Icon name="arrowLeft" size={20} />{profileSteps[step - 1]}</button> : <span />}{step < profileSteps.length - 1 && <button type="button" className="action" onClick={() => onStep(step + 1)}>{profileSteps[step + 1]}<Icon name="arrowRight" size={20} /></button>}</div>
}

/** Secciones independientes y navegación opcional entre ellas. */
export function CapabilityStep({ step, profile, onStep, onSaved }: { step: number; profile: Volunteer; onStep: (step: number) => void; onSaved: () => void }) {
  return <div className="capacity-stack">
    {step === 1 && <ProfileExtras section="causes" />}
    {step === 2 && <SkillsSection />}
    {step === 3 && <ResourcesSection />}
    {step === 4 && <><AvailabilitySection /><ProfileExtras section="commitment" /></>}
    {step === 5 && <><AreasSection /><ModalitySection profile={profile} onSaved={onSaved} /><ProfileExtras section="preferences" /></>}
    <StepFooter step={step} onStep={onStep} />
    {step === 5 && <a className="action primary" href="/explorar?vista=para-ti">Descubre tus oportunidades</a>}
  </div>
}
