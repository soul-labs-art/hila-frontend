import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api, type Schemas } from '../../api/client'
import { useSession } from '../session-context'
import { Card, Feedback, RetryMessage } from '../../ui'
import './contribution-tree.css'

const stages = [
  [0, 'semilla', 'Semilla'], [1, 'brote', 'Primer brote'], [3, 'retono', 'Retoño'],
  [5, 'arbolito', 'Arbolito'], [10, 'bonsai', 'Bonsái'], [20, 'floracion', 'Floración'],
  [50, 'frutos', 'Frutos'], [100, 'comunidad', 'Árbol de la comunidad'],
] as const
const colors = { YELLOW: 'Amarillo', PINK: 'Rosado' } as const
type Color = Schemas['TreeChoice']['color']
type Tree = Schemas['ContributionTree']
const path = '/me/contribution-tree'

function image(stage: number, color: Color | null) {
  const suffix = stages[stage][0] >= 20 && color === 'PINK' ? '-rosado' : ''
  return `/brand/guayacan/${stages[stage][1]}${suffix}.webp`
}

export function ContributionTree({ compact = false }: { compact?: boolean }) {
  const { user } = useSession()
  const client = useQueryClient()
  const queryKey = ['contribution-tree', user?.id]
  const query = useQuery({ queryKey, queryFn: ({ signal }) => api<Tree>(path, { signal }), enabled: !!user, retry: false })
  const save = useMutation({
    mutationFn: (color: Color) => api<Tree>(path, { method: 'PUT', body: { color } }),
    onSuccess: async tree => {
      await client.cancelQueries({ queryKey })
      client.setQueryData(queryKey, tree)
    },
  })
  const { hash } = useLocation()
  const ready = !!query.data
  useEffect(() => {
    if (compact || !ready || hash !== '#arbol') return
    const frame = requestAnimationFrame(() => {
      const tree = document.getElementById('arbol')
      tree?.focus({ preventScroll: true })
      tree?.scrollIntoView({ block: 'center' })
    })
    return () => cancelAnimationFrame(frame)
  }, [compact, ready, hash])
  if (!query.data) return query.error
    ? <RetryMessage error={query.error} onRetry={() => query.refetch()} />
    : <p role="status">Cargando tu árbol…</p>
  const { count, color } = query.data
  const index = stages.filter(([minimum]) => count >= minimum).length - 1
  const [, , title] = stages[index]
  const next = stages[index + 1]
  const remaining = next ? next[0] - count : 0
  const total = count === 1 ? '1 participación verificada' : `${count} participaciones verificadas`
  const tree = <img className="tree-art" data-stage={stages[index][1]} src={image(index, color)} alt="" />
  if (compact) return <Link className="tree-badge" to="/mi-cuenta#arbol">
    {tree}<span><strong>{title}</strong><small>{total}</small>Ver mi árbol</span>
  </Link>
  return <Card as="section" id="arbol" className="my-tree" aria-labelledby="tree-title" tabIndex={-1}>
    {tree}
    <div className="tree-copy">
      <h2 id="tree-title">Mi árbol de aportes</h2>
      <p><strong>{title}</strong> · {total}</p>
      {next ? <>
        <progress value={count} max={next[0]} aria-label={`Progreso hacia ${next[2]}`} />
        <p>{count === 0 ? 'Tu primera participación verificada hará brotar la semilla.' : `${remaining === 1 ? 'Falta 1 participación' : `Faltan ${remaining} participaciones`} para llegar a la etapa «${next[2]}».`}</p>
      </> : <p>Tu árbol ya da cobijo a dos aves. Cada aporte sigue contando.</p>}
    </div>
    <div className="tree-choice">
      <fieldset disabled={save.isPending}>
        <legend>{color ? 'Tu guayacán' : 'Elige tu guayacán'}</legend>
        {(Object.keys(colors) as Color[]).map(key => <button key={key} type="button" aria-pressed={key === color}
          onClick={() => { if (key !== color) save.mutate(key) }}>
          <img src={image(7, key)} alt="" />{colors[key]}
        </button>)}
      </fieldset>
      <small role="status">{save.isPending ? 'Guardando…' : save.isSuccess ? 'Elección guardada.' : index < 5 ? 'Las flores aparecen a las 20 participaciones.' : 'Puedes cambiarlo sin perder tu progreso.'}</small>
      <Feedback error={save.error} />
    </div>
  </Card>
}
