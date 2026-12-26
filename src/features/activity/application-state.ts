// Estado de una postulación visto por la persona voluntaria.
import { api, type Schemas } from '../../api/client'
import type { Tone } from '../../shared/activity/needs-data'
import { isPast } from '../../shared/format'
import type { IconName } from '../../ui'

export type Application = Schemas['Application']
export type Need = Schemas['PublicNeed']

export const needQuery = (id: string) => ({ queryKey: ['need', id], queryFn: () => api<Need>(`/needs/${id}`), retry: false, staleTime: 60_000 })

/** Abiertas: postulada, aceptada por confirmar o confirmada. El resto va al historial. */
export const isOpen = (app: Application) => app.status === 'APPLIED' || (app.status === 'ACCEPTED' && (app.commitmentStatus === 'NOT_CONFIRMED' || app.commitmentStatus === 'CONFIRMED'))
export const needsConfirm = (app: Application) => app.status === 'ACCEPTED' && app.commitmentStatus === 'NOT_CONFIRMED'
export const isConfirmed = (app: Application) => app.status === 'ACCEPTED' && app.commitmentStatus === 'CONFIRMED'

export type View = { label: string; tone: Tone; icon: IconName; lead: string }
/** Estado en lenguaje claro. El texto de la pastilla siempre dice el estado; el color y el icono solo acompañan. */
export function stateOf(app: Application, need?: Need): View {
  const started = !!need && isPast(need.startsAt), ended = !!need && isPast(need.endsAt)
  if (app.commitmentStatus === 'COMPLETED') return { label: 'Participaste', tone: 'ok', icon: 'check', lead: 'Participaste en esta actividad. Gracias por tu tiempo.' }
  if (app.commitmentStatus === 'NO_SHOW') return { label: 'No asististe', tone: 'no', icon: 'alert', lead: 'La organización registró que no asististe a esta actividad.' }
  if (app.commitmentStatus === 'CANCELLED') return { label: 'Compromiso cancelado', tone: 'neutral', icon: 'x', lead: 'El compromiso se canceló y el cupo quedó libre.' }
  if (app.status === 'REJECTED') return { label: 'Postulación no aceptada', tone: 'no', icon: 'x', lead: 'Esta vez la organización no continuó con tu postulación.' }
  if (app.status === 'WITHDRAWN') return { label: 'Postulación retirada', tone: 'neutral', icon: 'x', lead: 'Retiraste tu postulación. Solo se permite una por persona en cada actividad.' }
  if (need && need.status !== 'PUBLISHED' && (app.status === 'APPLIED' || needsConfirm(app))) return { label: 'Sin compromiso', tone: 'neutral', icon: 'clock', lead: 'Esta actividad ya no admite confirmaciones.' }
  if (app.status === 'APPLIED') return { label: 'En revisión', tone: 'wait', icon: 'clock', lead: 'La organización revisa tu postulación. Te avisaremos cuando responda.' }
  if (app.commitmentStatus === 'NOT_CONFIRMED') {
    if (started) return { label: 'Sin confirmar', tone: 'neutral', icon: 'clock', lead: 'La actividad ya empezó y tu compromiso no se confirmó.' }
    if (need && need.slotsAvailable === 0) return { label: 'Cupos completos', tone: 'neutral', icon: 'people', lead: need.slotsRequired === 1 ? 'Ya se ocupó el cupo de esta actividad. Puedes revisar otras oportunidades.' : `Ya se ocuparon los ${need.slotsRequired} cupos de esta actividad. Puedes revisar otras oportunidades.` }
    return { label: 'Pendiente de tu confirmación', tone: 'wait', icon: 'clock', lead: 'Tu postulación fue aceptada. Ahora solo falta que confirmes tu participación.' }
  }
  if (ended) return { label: 'Esperando registro de horas', tone: 'neutral', icon: 'calendar', lead: 'La actividad ya terminó. La organización registrará tus horas.' }
  if (started) return { label: 'En curso', tone: 'ok', icon: 'check', lead: 'La actividad está en curso.' }
  return { label: 'Compromiso confirmado', tone: 'ok', icon: 'checkCircle', lead: 'Confirmaste tu compromiso. Tu cupo está reservado.' }
}
