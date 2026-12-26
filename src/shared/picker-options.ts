// Opciones con icono de las listas desplegables: el mismo dato se ve igual en toda la aplicación.
import type { Schemas } from '../api/client'
import type { IconName, PickerOption } from '../ui'
import { proficiencyName, territoryGroups } from './activity/need-format'
import { modalityName } from './labels'
import { socialCauses } from './profile/profile-catalog'

export const anyOption = (label: string): PickerOption => ({ value: '', label, icon: 'grid' })
export const undefinedOption: PickerOption = { value: '', label: 'Por definir', icon: 'more' }

const categoryIcons: Record<string, IconName> = {
  'Tecnología': 'computer', 'Educación y cultura': 'book', 'Idiomas': 'language',
  'Áreas profesionales': 'briefcase', 'Bienestar': 'heart', 'Comunicación': 'camera',
  'Creatividad': 'palette', 'Cuidado animal': 'paw', 'Medio ambiente': 'leaf',
  'Organización': 'people', 'Transporte': 'car', 'Equipo': 'tools',
  'Tecnología y equipo': 'computer', 'Espacios': 'home',
}
export const categoryIcon = (category: string): IconName => categoryIcons[category] ?? 'tag'
/** Habilidades o recursos agrupados por categoría, en orden alfabético. */
export const catalogOptions = (entries: { id: string; name: string; category: string }[]): PickerOption[] => [...entries]
  .sort((a, b) => a.category.localeCompare(b.category, 'es') || a.name.localeCompare(b.name, 'es'))
  .map(entry => ({ value: entry.id, label: entry.name, icon: categoryIcon(entry.category), group: entry.category }))

type Territory = Schemas['Territory']
export const territoryIcons: Record<Territory['type'], IconName> = { VALLEY: 'leaf', MUNICIPALITY: 'pin', COMMUNE: 'people', NEIGHBORHOOD: 'home' }
const territoryOption = (item: Territory, group?: string): PickerOption => ({ value: item.id, label: item.name, icon: territoryIcons[item.type], group })
/** `valley` incluye el valle completo, que las organizaciones pueden elegir como territorio principal. */
export const territoryOptions = (territories: Territory[], { valley = false } = {}): PickerOption[] => [
  ...(valley ? territories.filter(item => item.type === 'VALLEY').map(item => territoryOption(item)) : []),
  ...territoryGroups(territories).flatMap(group => group.items.map(item => territoryOption(item, group.label))),
]

const modalityIcons: Record<string, IconName> = { IN_PERSON: 'pin', REMOTE: 'computer', HYBRID: 'refresh' }
export const modalityOptions: PickerOption[] = Object.entries(modalityIcons).map(([value, icon]) => ({ value, label: modalityName(value), icon }))

const causeIcons: Record<string, IconName> = { EDUCATION: 'book', ENVIRONMENT: 'leaf', ANIMALS: 'paw', CULTURE: 'palette', INCLUSION: 'heart', COMMUNITY: 'people', WELLBEING: 'sprout' }
export const socialCauseOptions: PickerOption[] = socialCauses.map(([value, label]) => ({ value, label, icon: causeIcons[value] ?? 'tag' }))
export const participationOptions: PickerOption[] = [
  { value: 'FIELD', label: 'Apoyo en actividades', icon: 'tools' }, { value: 'TEACHING', label: 'Enseñar y acompañar', icon: 'book' },
  { value: 'PROFESSIONAL', label: 'Aportar conocimientos profesionales', icon: 'briefcase' },
]
export const frequencyOptions: PickerOption[] = [{ value: 'OCCASIONAL', label: 'Ocasional', icon: 'calendar' }, { value: 'RECURRING', label: 'Recurrente', icon: 'refresh' }]
export const professionalOptions: PickerOption[] = [{ value: 'STUDENT', label: 'Estudiante', icon: 'book' }, { value: 'GRADUATE', label: 'Graduado', icon: 'checkCircle' }, { value: 'PRACTICING', label: 'En ejercicio', icon: 'briefcase' }]
/** Escala del Marco Común Europeo de Referencia. */
export const languageLevelOptions: PickerOption[] = [['A1', 'Principiante'], ['A2', 'Básico'], ['B1', 'Intermedio'], ['B2', 'Intermedio alto'], ['C1', 'Avanzado'], ['C2', 'Dominio']].map(([value, hint]) => ({ value, label: value, hint, icon: 'language' }))
export const proficiencyOptions: PickerOption[] = ['BASIC', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'].map(value => ({ value, label: proficiencyName(value), icon: 'sprout' }))
