import type { ReactNode } from 'react'

/** Lista de carga. Cada pantalla dibuja la forma de su tarjeta; el anuncio para lectores de pantalla va aparte con role="status". */
export function SkeletonList({ className, count = 3, itemClassName, children }: { className: string; count?: number; itemClassName?: string; children: ReactNode }) {
  return <ul className={className} aria-hidden="true">{Array.from({ length: count }, (_, item) => <li key={item} className={itemClassName}>{children}</li>)}</ul>
}
/** Renglón de carga; `width` es el porcentaje del ancho disponible. */
export function SkeletonLine({ width }: { width: 40 | 50 | 60 | 70 }) { return <span className={`sk-line w${width}`} /> }
