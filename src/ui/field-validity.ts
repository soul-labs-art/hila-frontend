import { useState, type FormEvent } from 'react'
import { focusFieldElement } from './form-focus'

type Control = HTMLInputElement | HTMLTextAreaElement
const day = (value: string) => value.split('-').reverse().join('/')

/** Lo que falta para que el dato sea válido, dicho por Hila y no por el navegador. */
function explain(control: Control): string {
  const { validity, type } = control, { min = '', max = '', minLength = 0 } = control as HTMLInputElement
  if (validity.valid) return ''
  if (validity.badInput) return type === 'number' ? 'Escribe solo números.' : 'Completa la fecha.'
  if (validity.valueMissing) return type === 'checkbox' ? 'Marca esta casilla para continuar.' : type === 'date' ? 'Elige una fecha.' : 'Completa este campo.'
  if (validity.typeMismatch) return type === 'url' ? 'Escribe la dirección completa, por ejemplo https://ejemplo.org.' : 'Escribe un correo válido, por ejemplo nombre@correo.com.'
  if (validity.tooShort) { const left = minLength - control.value.length; return `${left === 1 ? 'Falta 1 carácter' : `Faltan ${left} caracteres`}. Usa al menos ${minLength}.` }
  if (validity.rangeUnderflow) return type === 'date' ? `Elige una fecha desde el ${day(min)}.` : `El mínimo es ${min}.`
  if (validity.rangeOverflow) return type === 'date' ? `Elige una fecha hasta el ${day(max)}.` : `El máximo es ${max}.`
  return 'Revisa este dato.'
}

/**
 * Sustituye el globo de validación del navegador por un mensaje junto al campo. Aparece al enviar,
 * se actualiza mientras se corrige y lleva el foco al primer campo pendiente del formulario.
 */
export function useFieldValidity(target?: () => HTMLElement | null) {
  const [problem, setProblem] = useState('')
  function onInvalid(event: FormEvent<Control>) {
    const control = event.currentTarget
    event.preventDefault(); setProblem(explain(control))
    if (control.form?.querySelector('input:invalid, textarea:invalid') !== control) return
    const folded = control.closest('details'); if (folded) folded.open = true
    focusFieldElement(target?.() ?? control)
  }
  return { problem, onInvalid, recheck: (control: Control) => { if (problem) setProblem(explain(control)) }, clear: () => setProblem('') }
}
