import { useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Schemas } from '../../api/client'
import { socialCauses } from '../../shared/profile/profile-catalog'
import { Card, Chip, ChipGroup, Feedback, Field, Select, Submit, RetryMessage } from '../../ui'

type Preferences = Schemas['ProfilePreferences']
export function ProfileExtras({section}: {section: 'causes' | 'commitment' | 'preferences'}) {
  const query = useQuery({queryKey:['profile-preferences'],queryFn:()=>api<Preferences>('/me/profile-preferences'),retry:false})
  if (query.isPending) return <p role="status">Consultando tus preferencias…</p>
  if (query.error) return <RetryMessage error={query.error} onRetry={() => query.refetch()} />
  return <ExtrasForm key={section} section={section} initial={query.data}/>
}
function ExtrasForm({section,initial}:{section:'causes'|'commitment'|'preferences';initial:Preferences}) {
  const client=useQueryClient()
  const [value,setValue]=useState(initial)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState<unknown>()
  const [notice,setNotice]=useState('')
  function change(patch:Partial<Preferences>) {setValue(current=>({...current,...patch}));setNotice('')}
  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setError(undefined)
    try {
      // Merge only this section with the latest saved preferences, preserving edits in other sections.
      const latest=await api<Preferences>('/me/profile-preferences')
      const patch=section==='causes'?{causes:value.causes}:section==='preferences'?{types:value.types}:
        {weeklyHours:value.weeklyHours,frequency:value.frequency,unavailableFrom:value.unavailableFrom,unavailableUntil:value.unavailableUntil}
      const saved=await api<Preferences>('/me/profile-preferences',{method:'PUT',body:{...latest,...patch}})
      client.setQueryData(['profile-preferences'],saved)
      await client.invalidateQueries({queryKey:['recommendations']})
      setNotice('Tus preferencias quedaron guardadas.')
    } catch(failure){setError(failure)} finally{setBusy(false)}
  }
  const title=section==='causes'?'¿Qué causas te mueven?':section==='commitment'?'Tu compromiso de tiempo':'Cómo quieres aportar'
  return <Card as="section"><h2>{title}</h2><form onSubmit={event=>void save(event)}>
    {section==='causes'&&<><ChipGroup legend="Mis causas" hideLegend>
      {socialCauses.map(([id,label])=><Chip key={id} checked={value.causes.includes(id as Preferences['causes'][number])}
        onChange={event=>change({causes:event.target.checked?[...value.causes,id as Preferences['causes'][number]]:value.causes.filter(item=>item!==id)})}>{label}</Chip>)}
    </ChipGroup><p className="causes-hint">Puedes elegir varias y cambiarlas cuando quieras.</p></>}
    {section==='preferences'&&<ChipGroup legend="Tipo de participación">
      {[['FIELD','Apoyo en actividades'],['TEACHING','Enseñar y acompañar'],['PROFESSIONAL','Aportar conocimientos profesionales']].map(([id,label])=>
        <Chip key={id} checked={value.types.includes(id as Preferences['types'][number])} onChange={event=>change({types:event.target.checked?[...value.types,id as Preferences['types'][number]]:value.types.filter(item=>item!==id)})}>{label}</Chip>)}
    </ChipGroup>}
    {section==='commitment'&&<>
      <div className="form-columns"><Field label="Horas semanales que deseas dedicar" name="weeklyHours" type="number" min={1} max={168} value={value.weeklyHours??''} onChange={event=>change({weeklyHours:event.target.value?Number(event.target.value):null})}/>
      <Select label="Frecuencia preferida" name="frequency" value={value.frequency??''} onChange={event=>change({frequency:(event.target.value||null) as Preferences['frequency']})}>
        <option value="">Por definir</option><option value="OCCASIONAL">Ocasional</option><option value="RECURRING">Recurrente</option>
      </Select></div>
      <details><summary>Pausa temporal de disponibilidad</summary><p>Durante estas fechas tus oportunidades aparecerán por confirmar.</p>
        <Field label="Desde" name="unavailableFrom" type="date" value={value.unavailableFrom??''} onChange={event=>change({unavailableFrom:event.target.value||null})}/>
        <Field label="Hasta" name="unavailableUntil" type="date" min={value.unavailableFrom??undefined} value={value.unavailableUntil??''} onChange={event=>change({unavailableUntil:event.target.value||null})}/>
        <button type="button" className="action" onClick={()=>change({unavailableFrom:null,unavailableUntil:null})}>Quitar pausa</button>
      </details>
    </>}
    <Feedback error={error} success={notice}/><div className="form-actions"><Submit busy={busy} arrow={false} secondary={section !== 'causes'}>Guardar preferencias</Submit></div>
  </form></Card>
}
