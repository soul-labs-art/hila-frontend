import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api, type Schemas } from '../../api/client'
import { frequencyOptions, participationOptions, socialCauseOptions, undefinedOption } from '../../shared/picker-options'
import { Card, Feedback, Picker, Submit } from '../../ui'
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
 <Picker label="Causa social" name="socialCause" value={value.socialCause??''} options={[undefinedOption,...socialCauseOptions]} onChange={next=>setValue({...value,socialCause:(next||null) as Preferences['socialCause']})}/>
 <Picker label="Tipo de participación" name="participationType" value={value.participationType??''} options={[undefinedOption,...participationOptions]} onChange={next=>setValue({...value,participationType:(next||null) as Preferences['participationType']})}/>
 <Picker label="Frecuencia" name="participationFrequency" value={value.participationFrequency??''} options={[undefinedOption,...frequencyOptions]} onChange={next=>setValue({...value,participationFrequency:(next||null) as Preferences['participationFrequency']})}/>
 <Feedback error={error} success={notice}/><Submit busy={busy}>Guardar preferencias de convocatoria</Submit></form></Card>
}
