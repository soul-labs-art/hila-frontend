// Lectura y armado de errores con la forma del contrato.
import { ApiFailure } from './client'

export const isMember404 = (error: unknown) => error instanceof ApiFailure && (error.status === 404 || error.status === 403)
/** Mensaje de campo del contrato para controles que no usan Field. */
export const fieldMessage = (error: unknown, name: string) => error instanceof ApiFailure ? error.detail.fieldErrors?.filter(item => item.field === name).map(item => item.message).join(' ') : ''
/** Error de validación armado en el navegador, con la misma forma que el del servidor. */
export const clientFailure = (fieldErrors: { field: string; message: string }[]) => new ApiFailure(422, { code: 'VALIDATION_FAILED', message: 'Revisa los campos indicados.', fieldErrors: fieldErrors.map(item => ({ ...item, code: 'INVALID_FORMAT' })), traceId: '' })
