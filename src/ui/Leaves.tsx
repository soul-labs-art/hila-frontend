import './leaves.css'

type Plant = 'barrio' | 'salvia' | 'jardin' | 'hojas-calidas' | 'hojas-ciruela'

export function Leaves({ variant, className = '' }: { variant: Plant; className?: string }) {
  return <img className={`leaves leaves-${variant} ${className}`.trim()} src={`/brand/hila-${variant}.webp`} alt="" aria-hidden="true" draggable={false} loading="lazy" />
}

export function Sprout() {
  return <img className="sprout" src="/brand/hila-brote-sol.webp" width="320" height="166" alt="" aria-hidden="true" />
}
