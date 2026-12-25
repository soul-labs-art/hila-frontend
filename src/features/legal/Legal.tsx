import { useEffect, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api, type Schemas } from '../../api/client'
import { Feedback, PageHeading } from '../../ui/components'
import { Card, Notice } from '../../ui'
import { usePageTitle } from '../../shared/page-title'
import './legal.css'

const repository = 'https://github.com/soul-labs-art/'
const date = (value: string) => new Date(value).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })

/** Texto plano de la API: «## » abre un subtítulo, «- » un elemento de lista y una línea vacía separa párrafos. */
function PolicyText({ content }: { content: string }) {
  const blocks = content.replace(/\r\n/g, '\n').split(/\n{2,}/).map(block => block.trim()).filter(Boolean)
  return <>{blocks.map((block, index): ReactNode => {
    if (block.startsWith('## ')) return <h3 key={index}>{block.slice(3)}</h3>
    const lines = block.split('\n')
    if (lines.every(line => line.startsWith('- '))) return <ul key={index}>{lines.map((line, item) => <li key={item}>{line.slice(2)}</li>)}</ul>
    return <p key={index}>{block}</p>
  })}</>
}

function PolicySection({ id, policy }: { id: string; policy: Schemas['Policy'] }) {
  return <Card as="section" id={id} className="legal-section" aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`}>{policy.title}</h2>
    <p className="legal-meta">Versión {policy.version}{policy.publishedAt && ` · ${date(policy.publishedAt)}`}</p>
    <PolicyText content={policy.content} />
  </Card>
}

export function Legal() {
  usePageTitle('Legal y documentación')
  const { hash } = useLocation()
  const policies = useQuery({ queryKey: ['policies'], queryFn: () => api<Schemas['Policy'][]>('/policies/current'), retry: false })
  const data = policies.data?.find(item => item.type === 'DATA_PROCESSING'), alerts = policies.data?.find(item => item.type === 'OPPORTUNITY_ALERTS')
  const settled = !policies.isPending
  // Las políticas llegan después de pintar la página, así que el navegador no encuentra el ancla por sí solo.
  useEffect(() => { if (settled && hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [settled, hash])
  return <div className="legal-page">
    <PageHeading title="Legal y documentación" lead="Cómo cuidamos tus datos y cómo está hecha Hila." />
    <Notice icon="sprout">Hila está en fase de pruebas. Si algo no funciona o no queda claro, <Link to="/pqr">cuéntanos</Link>.</Notice>
    <nav aria-label="Contenido de esta página"><ul className="legal-nav">
      {data && <li><Link to="#datos">Tus datos</Link></li>}{alerts && <li><Link to="#avisos">Avisos por correo</Link></li>}<li><Link to="#codigo">Código y documentación</Link></li>
    </ul></nav>
    {policies.isPending ? <p role="status">Cargando las políticas…</p> : policies.error ? <div><Feedback error={policies.error} /><button type="button" className="action" onClick={() => void policies.refetch()}>Volver a intentar</button></div>
      : <>{data && <PolicySection id="datos" policy={data} />}{alerts && <PolicySection id="avisos" policy={alerts} />}</>}
    <Card as="section" id="codigo" className="legal-section" aria-labelledby="codigo-title">
      <h2 id="codigo-title">Código y documentación</h2>
      <p>El código de Hila es público. Puedes leerlo, usarlo y adaptarlo sin fines comerciales.</p>
      <ul>
        <li><a href={`${repository}hila-frontend`}>Código de la página</a></li>
        <li><a href={`${repository}hila-backend`}>Código del servidor</a></li>
        <li><a href={`${repository}hila-backend/tree/main/docs`}>Documentación</a></li>
        <li><a href={`${repository}hila-frontend/blob/main/LICENSE`}>Condiciones de uso del código</a></li>
      </ul>
    </Card>
  </div>
}
