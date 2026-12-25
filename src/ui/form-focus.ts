import { ApiFailure } from '../api/client'

const FOCUSABLE_FIELD = 'input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled)'

export function errorScrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

export function focusFieldElement(target: HTMLElement | null): boolean {
  if (!target) return false
  const focusable = target.matches(FOCUSABLE_FIELD) ? target : target.querySelector<HTMLElement>(FOCUSABLE_FIELD) ?? target
  const visual = focusable.closest<HTMLElement>('.form-field, fieldset, .check-field') ?? focusable
  visual.scrollIntoView({ behavior: errorScrollBehavior(), block: 'center' })
  focusable.focus({ preventScroll: true })
  return true
}

export function focusFieldByName(anchor: HTMLElement | null, field: string): boolean {
  if (!field) return false
  const scope: ParentNode = anchor?.closest('form') ?? anchor?.parentElement ?? document
  const escaped = CSS.escape(field)
  const match = scope.querySelector<HTMLElement>(`[name="${escaped}"], #${escaped}`) ?? document.getElementById(field)
  return focusFieldElement(match)
}

export function focusFirstErrorField(anchor: HTMLElement | null, error?: unknown): boolean {
  const scope: ParentNode = anchor?.closest('form') ?? anchor?.parentElement ?? document
  if (error instanceof ApiFailure && error.detail.fieldErrors?.length) {
    const names = new Set(error.detail.fieldErrors.map(item => item.field).filter(Boolean))
    for (const element of scope.querySelectorAll<HTMLElement>('[name], [id]')) {
      const key = element.getAttribute('name') || element.id
      if (!key || !names.has(key)) continue
      if (element.matches(FOCUSABLE_FIELD)) return focusFieldElement(element)
      const inside = element.querySelector<HTMLElement>(FOCUSABLE_FIELD)
      if (inside) return focusFieldElement(inside)
      if (element.tabIndex >= 0) return focusFieldElement(element)
    }
    for (const item of error.detail.fieldErrors) {
      if (focusFieldByName(anchor, item.field)) return true
    }
  }
  const invalid = scope.querySelector<HTMLElement>('[aria-invalid="true"]')
  if (invalid) return focusFieldElement(invalid)
  return false
}
