import { useState, type ChangeEvent, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { fieldMessage } from '../api/errors'
import { Icon } from './icons'

type FieldProps = { label: string; name: string; error?: unknown; hint?: string }
export function Field({ label, error, hint, adornment, footer, ...props }: FieldProps & { adornment?: ReactNode; footer?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const message = fieldMessage(error, props.name)
  const id = props.id ?? props.name
  const input = <input {...props} id={id} aria-invalid={!!message} aria-describedby={message || hint ? `${id}-help` : undefined} />
  return <div className="form-field"><label htmlFor={id}>{label}</label>{adornment ? <div className="input-wrap">{input}{adornment}</div> : input}{(message || hint) && <small id={`${id}-help`} className={message ? 'field-error' : ''}>{message || hint}</small>}{footer && <div className="field-footer">{footer}</div>}</div>
}
/** Con `counter` muestra los caracteres usados sobre `maxLength`. Un texto anterior más largo se conserva hasta que se edite. */
export function TextArea({ label, error, hint, counter, onInput, ...props }: FieldProps & { counter?: boolean } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const [length, setLength] = useState(String(props.value ?? props.defaultValue ?? '').length)
  const message = fieldMessage(error, props.name), id = props.id ?? props.name
  return <div className="form-field"><label htmlFor={id}>{label}</label><textarea {...props} onInput={event => { setLength(event.currentTarget.value.length); onInput?.(event) }} id={id} aria-invalid={!!message} aria-describedby={message || hint ? `${id}-help` : undefined} />{(message || hint || counter) && <div className="field-notes">{(message || hint) && <small id={`${id}-help`} className={message ? 'field-error' : ''}>{message || hint}</small>}{counter && <small className={`field-counter${length > (props.maxLength ?? Infinity) ? ' field-error' : ''}`}>{length} de {props.maxLength}</small>}</div>}</div>
}
export function Select({ label, error, children, ...props }: FieldProps & SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }) {
  const message = fieldMessage(error, props.name), id = props.id ?? props.name
  return <div className="form-field"><label htmlFor={id}>{label}</label><select {...props} id={id} aria-invalid={!!message} aria-describedby={message ? `${id}-help` : undefined}>{children}</select>{message && <small className="field-error" id={`${id}-help`}>{message}</small>}</div>
}
export function Password({ label = 'Contraseña', toggleName = 'contraseña', footer, ...props }: FieldProps & { toggleName?: string; footer?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false)
  const action = visible ? 'Ocultar' : 'Mostrar'
  return <Field {...props} label={label} type={visible ? 'text' : 'password'} footer={footer} adornment={<button type="button" className="field-toggle" aria-label={`${action} ${toggleName}`} onClick={() => setVisible(!visible)}><Icon name={visible ? 'eyeOff' : 'eye'} size={22} /></button>} />
}
export function Submit({ busy, busyLabel = 'Guardando…', disabled = false, arrow = true, secondary = false, children }: { busy: boolean; busyLabel?: string; disabled?: boolean; arrow?: boolean; secondary?: boolean; children: ReactNode }) { return <button className={secondary ? 'action' : 'action primary'} disabled={busy || disabled} type="submit">{busy ? busyLabel : <>{children}{arrow && <Icon name="arrowRight" size={20} />}</>}</button> }
export function FilePicker({ id, label, file, disabled, accept, hideName, onChange }: { hideName?: boolean; id: string; label: string; file?: File; disabled?: boolean; accept: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <div className="file-picker"><input id={id} className="file-input" type="file" accept={accept} disabled={disabled} aria-describedby={`${id}-name`} onChange={onChange} /><label className="action" htmlFor={id}><Icon name="clip" size={20} />{label}</label><span id={`${id}-name`} className={hideName ? 'sr-only' : 'file-name'}>{file ? file.name : 'Ningún archivo elegido'}</span></div>
}
