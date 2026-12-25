import { useEffect, useState, type CSSProperties, type KeyboardEvent } from 'react'

/** Control de la página; las áreas con desplazamiento propio conservan su barra nativa. */
export function PageScrollbar() {
  const [state, setState] = useState({ enabled: false, max: 0, position: 0, thumb: 0 })

  useEffect(() => {
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const contrast = window.matchMedia('(forced-colors: active)')
    const root = document.documentElement
    const update = () => {
      const enabled = pointer.matches && !contrast.matches
      const height = root.clientHeight
      const max = Math.max(0, root.scrollHeight - height)
      const thumb = Math.max(32, Math.round((height - 16) * height / Math.max(height, root.scrollHeight)))
      root.classList.toggle('has-page-scrollbar', enabled)
      setState({ enabled, max, position: Math.min(max, Math.max(0, window.scrollY)), thumb })
    }
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    const content = document.getElementById('root')
    if (content) observer.observe(content)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    pointer.addEventListener('change', update)
    contrast.addEventListener('change', update)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      pointer.removeEventListener('change', update)
      contrast.removeEventListener('change', update)
      root.classList.remove('has-page-scrollbar')
    }
  }, [])

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const step = Math.round(window.innerHeight * 0.9)
    const targets: Record<string, number> = { ArrowUp: state.position - 40, ArrowDown: state.position + 40, PageUp: state.position - step, PageDown: state.position + step, Home: 0, End: state.max }
    if (event.key in targets) {
      event.preventDefault()
      window.scrollTo({ top: targets[event.key], behavior: 'instant' })
    }
  }

  if (!state.enabled || state.max === 0) return null
  return <div className="page-scrollbar" style={{ '--thumb-size': `${state.thumb}px` } as CSSProperties}>
    <input type="range" min={0} max={state.max} value={state.position} aria-label="Desplazamiento de la página" aria-controls="root" aria-valuetext={`${Math.round(state.position / state.max * 100)} %`} onChange={event => window.scrollTo({ top: Number(event.target.value), behavior: 'instant' })} onKeyDown={onKeyDown} />
  </div>
}
