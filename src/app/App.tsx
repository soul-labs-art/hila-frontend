import { lazy, Suspense } from 'react'
import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { features } from '../shared/feature-flags'
import { usePageTitle } from '../shared/page-title'
import { GuestOnly, Protected } from './session'
import { CheckEmail, ForgotAccess, Login, Register, ResetAccess, VerifyEmail } from '../features/access/Access'
import Landing from '../features/landing/Landing'
import { OrganizationList } from '../features/organizations/OrganizationList'
import { AdminOrganizations, AdminReview, OrganizationDetail, OrganizationForm } from '../features/organizations/Organizations'
import { Privacy } from '../features/privacy/Privacy'
import { Account, PublicProfile, VolunteerPage } from '../features/profile/Profiles'
import { EmptyState } from '../ui'
import Shell from './shell/Shell'
// Va al final: los estilos compartidos ganan a los de las pantallas que se cargan de entrada.
import './styles.css'

const Support = lazy(() => import('../features/support/Support').then(module => ({ default: module.Support })))
const Legal = lazy(() => import('../features/legal/Legal').then(module => ({ default: module.Legal })))
const Tracking = lazy(() => import('../features/support/Support').then(module => ({ default: module.Tracking })))
const SupportInbox = lazy(() => import('../features/support/Support').then(module => ({ default: module.SupportInbox })))
const Gallery = import.meta.env.DEV ? lazy(() => import('./Gallery')) : null
const Explore = features.opportunities ? lazy(() => import('../features/explore/Explore').then(module => ({ default: module.Explore }))) : null
const NeedDetail = features.opportunities ? lazy(() => import('../features/explore/Explore').then(module => ({ default: module.NeedDetail }))) : null
const ActivityList = features.applications ? lazy(() => import('../features/activity/Activity').then(module => ({ default: module.ActivityList }))) : null
const ActivityDetail = features.applications ? lazy(() => import('../features/activity/Activity').then(module => ({ default: module.ActivityDetail }))) : null
const NextActivity = features.applications ? lazy(() => import('../features/activity/NextActivity').then(module => ({ default: module.NextActivity }))) : null
const Causes = features.needs ? lazy(() => import('../features/needs/Causes').then(module => ({ default: module.Causes }))) : null
const OrgSummary = features.needs ? lazy(() => import('../features/needs/Needs').then(module => ({ default: module.OrgSummary }))) : null
const Needs = features.needs ? lazy(() => import('../features/needs/Needs').then(module => ({ default: module.Needs }))) : null
const NeedEditor = features.needs ? lazy(() => import('../features/needs/NeedEditor').then(module => ({ default: module.NeedEditor }))) : null
const ApplicationNeeds = features.applications ? lazy(() => import('../features/applications/Applications').then(module => ({ default: module.ApplicationNeeds }))) : null
const ApplicationBoard = features.applications ? lazy(() => import('../features/applications/Applications').then(module => ({ default: module.ApplicationBoard }))) : null
const ParticipationNeeds = features.participation ? lazy(() => import('../features/closure/Closure').then(module => ({ default: module.ParticipationNeeds }))) : null
const Closure = features.participation ? lazy(() => import('../features/closure/Closure').then(module => ({ default: module.Closure }))) : null
const Team = features.team ? lazy(() => import('../features/team/Team').then(module => ({ default: module.Team }))) : null
const AdminCatalogs = features.adminTools ? lazy(() => import('../features/admin/AdminCatalogs').then(module => ({ default: module.AdminCatalogs }))) : null
const AdminUsers = features.adminTools ? lazy(() => import('../features/admin/AdminUsers').then(module => ({ default: module.AdminUsers }))) : null
const AdminPilot = features.adminTools ? lazy(() => import('../features/admin/AdminPilot').then(module => ({ default: module.AdminPilot }))) : null
const AdminAudit = features.adminTools ? lazy(() => import('../features/admin/AdminAudit').then(module => ({ default: module.AdminAudit }))) : null
const Notices = features.notifications ? lazy(() => import('../features/notices/Notices').then(module => ({ default: module.Notices }))) : null

function NotFound() {
  usePageTitle('Página no encontrada')
  return <EmptyState headingLevel={1} title="No encontramos esta página." action={<Link className="action primary" to="/">Volver al inicio</Link>}>La dirección puede estar mal escrita o la página ya no existe.</EmptyState>
}
export default function App() {
  return <Routes><Route path="/" element={<Landing />} /><Route element={<Shell />}>
    <Route path="legal" element={<Suspense fallback={null}><Legal /></Suspense>} />
    <Route path="pqr" element={<Suspense fallback={null}><Support /></Suspense>} />
    <Route path="pqr/seguimiento" element={<Suspense fallback={null}><Tracking /></Suspense>} />
    <Route path="ingresar" element={<GuestOnly><Login /></GuestOnly>} /><Route path="registro" element={<GuestOnly><Register /></GuestOnly>} />
    <Route path="registro/enviado" element={<CheckEmail />} /><Route path="verificar-correo" element={<VerifyEmail />} />
    <Route path="recuperar-acceso" element={<ForgotAccess />} /><Route path="restablecer-acceso" element={<ResetAccess />} />
    <Route path="mi-cuenta" element={<Protected><Account next={NextActivity && <Suspense fallback={null}><NextActivity /></Suspense>} /></Protected>} /><Route path="mi-cuenta/privacidad" element={<Protected><Privacy /></Protected>} /><Route path="mi-perfil" element={<Protected><VolunteerPage /></Protected>} />
    <Route path="mis-organizaciones" element={<Protected><OrganizationList /></Protected>} /><Route path="organizaciones/nueva" element={<Protected><OrganizationForm /></Protected>} />
    <Route path="organizaciones/:id/editar" element={<Protected><OrganizationDetail summary={OrgSummary ? id => <Suspense fallback={null}><OrgSummary id={id} /></Suspense> : undefined} /></Protected>} />
    <Route path="voluntarios/:id" element={<PublicProfile />} /><Route path="organizaciones/:id" element={<PublicProfile organization />} />
    {Explore && NeedDetail && <><Route path="explorar" element={<Suspense fallback={null}><Explore /></Suspense>} /><Route path="explorar/:needId" element={<Suspense fallback={null}><NeedDetail /></Suspense>} /></>}
    {ActivityList && ActivityDetail && <><Route path="actividad" element={<Protected><Suspense fallback={null}><ActivityList /></Suspense></Protected>} /><Route path="actividad/:applicationId" element={<Protected><Suspense fallback={null}><ActivityDetail /></Suspense></Protected>} /></>}
    {Notices && <Route path="avisos" element={<Protected><Suspense fallback={null}><Notices /></Suspense></Protected>} />}
    {Causes && Needs && NeedEditor && <><Route path="organizaciones/:id/causas" element={<Protected><Suspense fallback={null}><Causes /></Suspense></Protected>} /><Route path="organizaciones/:id/necesidades" element={<Protected><Suspense fallback={null}><Needs /></Suspense></Protected>} /><Route path="organizaciones/:id/necesidades/nueva" element={<Protected><Suspense fallback={null}><NeedEditor /></Suspense></Protected>} /><Route path="organizaciones/:id/necesidades/:needId" element={<Protected><Suspense fallback={null}><NeedEditor /></Suspense></Protected>} /></>}
    {ApplicationNeeds && ApplicationBoard && <><Route path="organizaciones/:id/postulaciones" element={<Protected><Suspense fallback={null}><ApplicationNeeds /></Suspense></Protected>} /><Route path="organizaciones/:id/necesidades/:needId/postulaciones" element={<Protected><Suspense fallback={null}><ApplicationBoard /></Suspense></Protected>} /></>}
    {ParticipationNeeds && Closure && <><Route path="organizaciones/:id/participacion" element={<Protected><Suspense fallback={null}><ParticipationNeeds /></Suspense></Protected>} /><Route path="organizaciones/:id/necesidades/:needId/cierre" element={<Protected><Suspense fallback={null}><Closure /></Suspense></Protected>} /></>}
    {Team && <Route path="organizaciones/:id/equipo" element={<Protected><Suspense fallback={null}><Team /></Suspense></Protected>} />}
    <Route path="admin" element={<Protected admin><Outlet /></Protected>}>
      <Route index element={<Navigate replace to="/admin/organizaciones" />} />
      <Route path="pqr" element={<Suspense fallback={null}><SupportInbox /></Suspense>} />
      <Route path="organizaciones" element={<AdminOrganizations />} /><Route path="organizaciones/:id" element={<AdminReview />} />
      {AdminPilot && <Route path="piloto" element={<Suspense fallback={null}><AdminPilot /></Suspense>} />}
      {AdminCatalogs && AdminUsers && AdminAudit && <><Route path="catalogos" element={<Suspense fallback={null}><AdminCatalogs /></Suspense>} /><Route path="usuarios" element={<Suspense fallback={null}><AdminUsers /></Suspense>} /><Route path="trazabilidad" element={<Suspense fallback={null}><AdminAudit /></Suspense>} /></>}
    </Route>
    {Gallery && <Route path="guia-ui" element={<Suspense fallback={null}><Gallery /></Suspense>} />}
    <Route path="*" element={<NotFound />} />
  </Route></Routes>
}
