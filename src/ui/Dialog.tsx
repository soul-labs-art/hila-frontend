import { useEffect, useId, useRef, type FormEvent, type ReactNode } from 'react'
import { Feedback } from './Feedback'

/** Diálogo con <dialog> nativo: foco atrapado, Escape y retorno del foco. Los errores de validación quedan dentro, junto a sus campos. */
export function Dialog({ title, confirmLabel, busy, error, wide = false, danger = false, onSubmit, onClose, children }: { title: string; confirmLabel: string; busy: boolean; error?: unknown; wide?: boolean; danger?: boolean; onSubmit: (data: FormData) => void; onClose: () => void; children?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null), id = useId()
  useEffect(() => { const dialog = ref.current; if (dialog && !dialog.open) dialog.showModal() }, [])
  return <dialog ref={ref} className={`dialog${wide ? ' dialog-wide' : ''}`} aria-labelledby={`${id}-title`} onCancel={event => { if (busy) event.preventDefault() }} onClose={onClose} onClick={event => { if (event.target === ref.current && !busy) ref.current?.close() }}>
    <form className="dialog-body" noValidate onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); onSubmit(new FormData(event.currentTarget)) }}>
      <h2 id={`${id}-title`}>{title}</h2><Feedback error={error} />{children}
      <div className="dialog-actions"><button type="button" className="action" disabled={busy} onClick={() => ref.current?.close()}>Mejor no</button><button type="submit" className={`action ${danger ? 'danger solid' : 'primary'}`} disabled={busy}>{busy ? 'Un momento…' : confirmLabel}</button></div>
    </form>
  </dialog>
}
