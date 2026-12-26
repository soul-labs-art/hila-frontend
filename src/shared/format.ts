// Fechas en hora de Bogotá, cifras y textos cortos.
export const timeZone = 'America/Bogota'
const part = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-CO', { timeZone, ...options }).format(new Date(iso))
const cap = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)
const clean = (value: string) => value.replace(/\./g, '').replace(/\s+/g, ' ').trim()
const dayNumber = (iso: string) => { const [year, month, day] = part(iso, { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/').reverse().map(Number); return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000) }

/** «Sáb. 24 oct.» */
export const shortDay = (iso: string) => `${cap(clean(part(iso, { weekday: 'short' })))}. ${clean(part(iso, { day: 'numeric', month: 'short' })).replace(' de ', ' ')}.`
/** «Sábado 24 de octubre de 2026» */
export const longDay = (iso: string) => cap(part(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
/** «24 de octubre de 2026» */
export const longDate = (iso: string) => part(iso, { day: 'numeric', month: 'long', year: 'numeric' })
export const clock = (iso: string) => part(iso, { hour: 'numeric', minute: '2-digit', hour12: false })
const sameDay = (a: string, b: string) => part(a, { dateStyle: 'short' }) === part(b, { dateStyle: 'short' })
/** «9:00 – 12:00», o con ambos días cuando la actividad cruza la medianoche. */
export const timeRange = (startsAt: string, endsAt: string) => sameDay(startsAt, endsAt) ? `${clock(startsAt)} – ${clock(endsAt)}` : `${clock(startsAt)} – ${shortDay(endsAt)} ${clock(endsAt)}`
export const isPast = (iso: string) => Date.parse(iso) <= Date.now()

/** Fecha de un campo `date` (AAAA-MM-DD) como instante de Bogotá (UTC-5, sin horario de verano). */
export const dayStart = (day: string) => `${day}T00:00:00-05:00`
export const dayEnd = (day: string) => `${day}T23:59:59-05:00`

export const weekdays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
/** «18 oct. 2026» */
export const dayYear = (iso: string) => `${part(iso, { day: 'numeric' })} ${clean(part(iso, { month: 'short' }))}. ${part(iso, { year: 'numeric' })}`
/** «18 oct. 2026 · 9:15» */
export const dateTime = (iso: string) => `${dayYear(iso)} · ${clock(iso)}`
/** «Hoy · 9:15», «Ayer · 9:15», «Hace 3 días» o la fecha completa. */
export function ago(iso: string) {
  const days = dayNumber(new Date().toISOString()) - dayNumber(iso)
  return days === 0 ? `Hoy · ${clock(iso)}` : days === 1 ? `Ayer · ${clock(iso)}` : days > 1 && days < 7 ? `Hace ${days} días` : dayYear(iso)
}
/** «3 h», «2,5 h» */
export const hoursLabel = (hours: number) => `${hours.toLocaleString('es-CO', { maximumFractionDigits: 2 })} h`
export const sizeLabel = (bytes: number) => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toLocaleString('es-CO', { maximumFractionDigits: 1 })} MB`
export const mediaName = { 'image/jpeg': 'Imagen JPEG', 'image/png': 'Imagen PNG', 'application/pdf': 'PDF' } as const
/** «1 persona», «3 personas». */
export const plural = (value: number, one: string, many: string) => `${value} ${value === 1 ? one : many}`
