import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api, type Schemas } from '../../api/client'
import { Feedback, Select, Submit } from '../../ui/components'
import { Card } from '../../ui'
import { socialCauses } from '../../shared/profile/profile-catalog'
type Preferences = Schemas['OpportunityProfilePreferences']
export function OpportunityPreferences({needId}:{needId:string}) {
 const query=useQuery({queryKey:['opportunity-preferences',needId],queryFn:()=>api<Preferences>(`/needs/${needId}/profile-preferences`),retry:false})
 if(query.isPending)return <p role="status">Consultando preferencias de convocatoria…</p>
 if(query.error)return <><Feedback error={query.error}/><button className="action" onClick={()=>void query.refetch()}>Reintentar</button></>
 return <PreferencesForm needId={needId} initial={query.data}/>
}
function PreferencesForm({needId,initial}:{needId:string;initial:Preferences}) {
 const [value,setValue]=useState(initial),[busy,setBusy]=useState(false),[error,setError]=useState<unknown>(),[notice,setNotice]=useState('')
 async function save(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError(undefined)
  try{await api(`/needs/${needId}/profile-preferences`,{method:'PUT',body:value});setNotice('Las preferencias de la convocatoria quedaron guardadas.')}
  catch(failure){setError(failure)}finally{setBusy(false)}
 }
 return <Card as="section"><h2>A quién le puede interesar</h2><p>Estos datos ayudan a ordenar las oportunidades según las preferencias del perfil.</p>
 <form onSubmit={event=>void save(event)}>
 <Select label="Causa social" name="socialCause" value={value.socialCause??''} onChange={event=>setValue({...value,socialCause:(event.target.value||null) as Preferences['socialCause']})}>
 <option value="">Por definir</option>{socialCauses.map(([id,label])=><option key={id} value={id}>{label}</option>)}</Select>
 <Select label="Tipo de participación" name="participationType" value={value.participationType??''} onChange={event=>setValue({...value,participationType:(event.target.value||null) as Preferences['participationType']})}>
 <option value="">Por definir</option><option value="FIELD">Apoyo en actividades</option><option value="TEACHING">Enseñar y acompañar</option><option value="PROFESSIONAL">Aportar conocimientos profesionales</option></Select>
 <Select label="Frecuencia" name="participationFrequency" value={value.participationFrequency??''} onChange={event=>setValue({...value,participationFrequency:(event.target.value||null) as Preferences['participationFrequency']})}>
 <option value="">Por definir</option><option value="OCCASIONAL">Ocasional</option><option value="RECURRING">Recurrente</option></Select>
 <Feedback error={error} success={notice}/><Submit busy={busy}>Guardar preferencias de convocatoria</Submit></form></Card>
}
