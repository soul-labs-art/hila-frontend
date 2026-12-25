import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Schemas } from '../../api/client'
import { Feedback, PageHeading, Select, Submit, TextArea } from '../../ui/components'
import { dateTime } from '../../shared/format'
import { usePageTitle } from '../../shared/page-title'
import { Pagination } from '../profile/Profiles'
import { Breadcrumbs, Card, EmptyState } from '../../ui'
import '../needs/needs.css'
import './admin.css'

type Report = Schemas['OpportunityReport']
const numerals = new Intl.NumberFormat('es-CO')
const percent = new Intl.NumberFormat('es-CO', { style: 'percent', maximumFractionDigits: 1 })

function Indicators() {
  const query = useQuery({
    queryKey: ['pilot-metrics'],
    queryFn: () => api<Schemas['PilotMetrics']>('/admin/pilot-metrics'),
    retry: false,
  })
  if (query.isPending) return <p role="status">Consultando los indicadores…</p>
  if (query.error) return <><Feedback error={query.error} /><button className="action" onClick={() => void query.refetch()}>Reintentar indicadores</button></>
  const data = query.data
  return <dl className="pilot-indicators">
    <div><dt>Cobertura de cupos</dt><dd>{data.offeredSlots ? percent.format(data.filledSlots / data.offeredSlots) : 'Sin convocatorias'}</dd><dd>{numerals.format(data.filledSlots)} de {numerals.format(data.offeredSlots)} cupos ocupados</dd></div>
    <div><dt>Tiempo hasta la primera confirmación</dt><dd>{data.meanMinutesToFirstConfirmation === null ? 'Sin confirmaciones' : `${numerals.format(data.meanMinutesToFirstConfirmation / 60)} h`}</dd><dd>Promedio desde la publicación</dd></div>
    <div><dt>Asistencia registrada</dt><dd>{data.attendanceRecords ? percent.format(data.attended / data.attendanceRecords) : 'Sin registros'}</dd><dd>{numerals.format(data.attended)} de {numerals.format(data.attendanceRecords)} registros</dd></div>
  </dl>
}

function ReportCard({ report }: { report: Report }) {
  const client = useQueryClient()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>()
  async function resolve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const resolution = String(new FormData(event.currentTarget).get('resolution') ?? '').trim()
    setBusy(true); setError(undefined)
    try {
      await api(`/admin/opportunity-reports/${report.id}/resolution`, { method: 'PUT', body: { resolution } })
      await client.invalidateQueries({ queryKey: ['pilot-reports'] })
    } catch (failure) { setError(failure) } finally { setBusy(false) }
  }
  return <Card as="article" className="pilot-report">
    <h3><Link to={`/explorar/${report.needId}`}>{report.needTitle}</Link></h3>
    <p><time dateTime={report.createdAt}>{dateTime(report.createdAt)}</time></p>
    <p className="preserve-lines">{report.reason}</p>
    {report.resolvedAt ? <><h4>Resolución</h4><p className="preserve-lines">{report.resolution}</p><time dateTime={report.resolvedAt}>{dateTime(report.resolvedAt)}</time></>
      : <details><summary>Resolver reporte</summary><form onSubmit={event => void resolve(event)}>
        <TextArea label="Resultado de la revisión" name="resolution" required maxLength={1000} rows={3} error={error} />
        <Feedback error={error} /><Submit busy={busy}>Guardar resolución</Submit>
      </form></details>}
  </Card>
}

export function AdminPilot() {
  usePageTitle('Indicadores y reportes')
  const [status, setStatus] = useState('OPEN')
  const [page, setPage] = useState(0)
  const query = useQuery({
    queryKey: ['pilot-reports', status, page],
    queryFn: () => api<Schemas['OpportunityReportPage']>(`/admin/opportunity-reports?status=${status}&page=${page}`),
    retry: false,
  })
  return <div className="work pilot-admin">
    <Breadcrumbs items={[{ label: 'Administración', to: '/admin/organizaciones' }, { label: 'Indicadores y reportes' }]} />
    <PageHeading title="Indicadores y reportes" />
    <section aria-labelledby="pilot-indicators"><h2 id="pilot-indicators">Indicadores</h2><Indicators /></section>
    <section aria-labelledby="pilot-reports">
      <h2 id="pilot-reports">Reportes de convocatorias</h2>
      <Select label="Estado" name="report-status" value={status} onChange={event => { setStatus(event.target.value); setPage(0) }}>
        <option value="OPEN">Pendientes</option><option value="RESOLVED">Resueltos</option>
      </Select>
      {query.isPending ? <p role="status">Consultando reportes…</p>
        : query.error ? <><Feedback error={query.error} /><button className="action" onClick={() => void query.refetch()}>Reintentar reportes</button></>
          : query.data.items.length ? <ul className="pilot-report-list">{query.data.items.map(report => <li key={report.id}><ReportCard report={report} /></li>)}</ul>
            : <EmptyState headingLevel={3} title="No hay reportes en esta vista." />}
      <Pagination page={page} totalPages={query.data?.totalPages ?? 0} setPage={setPage} />
    </section>
  </div>
}
