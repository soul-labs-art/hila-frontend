import { lazy, Suspense, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiFailure, type Schemas } from '../../api/client'
import { features } from '../../shared/feature-flags'
import { formValue, nullableValue } from '../../shared/form-values'
import { modalityName } from '../../shared/labels'
import { usePageTitle } from '../../shared/page-title'
import { ImageEditor, ProfileCard, Publication, ShareProfile, VisibilityBadge, type PendingImages } from '../../shared/profile/ProfileCard'
import { loadVolunteer, profileSteps } from '../../shared/profile/volunteer'
import { safeReturnTo, useSession } from '../../shared/session-context'
import { Avatar, Card, DefinitionList, EmptyState, Feedback, Field, Icon, Notice, PageHeading, RadioCards, RetryMessage, SectionNav, Submit, TextArea, type IconName } from '../../ui'
import { ContributionTree } from '../../shared/activity/ContributionTree'
import './capabilities.css'

/** Límite al escribir. La API admite hasta 1200 para conservar presentaciones anteriores. */
const biographyLimit = 400
const modalityOptions = [{ value: 'IN_PERSON', label: 'Presencial', hint: 'En el lugar de la actividad' }, { value: 'REMOTE', label: 'Remoto', hint: 'Desde donde estés' }, { value: 'HYBRID', label: 'Híbrido', hint: 'Una mezcla de ambas' }, { value: '', label: 'Por definir', hint: 'Lo decides después' }]
const profileIcons: IconName[] = ['person', 'leaf', 'tag', 'folder', 'calendar', 'pin']
// Las secciones del perfil se cargan cuando la persona las abre.
const CapabilityStep = features.capabilities ? lazy(() => import('./Capabilities').then(module => ({ default: module.CapabilityStep }))) : null
/** `next` muestra lo que sigue; pertenece a otra área y lo aporta la aplicación. */
export function Account({ next }: { next?: ReactNode }) {
  usePageTitle('Inicio')
  const { user } = useSession(), hasProfile = !!user?.volunteerProfileExists
  return <section className="account-welcome"><div className="hello"><Avatar name={user?.displayName ?? ''} size="lg" /><PageHeading title={`Qué bueno encontrarte, ${user?.displayName}.`} /></div>
    <section className="account-next" aria-labelledby="next-heading"><h2 id="next-heading">Lo que sigue</h2>
      {hasProfile ? next ?? <Notice>Tu perfil está listo. Pronto podrás ver aquí tus actividades.</Notice>
        : <Card className="start-profile"><h3>Crea tu perfil voluntario</h3><p>Cuenta quién eres, lo que sabes hacer y cómo te gustaría participar. Lo necesitas para postularte.</p><Link className="action primary" to="/mi-perfil">Crear mi perfil<Icon name="arrowRight" size={20} /></Link></Card>}</section>
    <ContributionTree />
    <section aria-labelledby="space-heading"><h2 id="space-heading">Tu espacio</h2><ul className="quick-links">
      {hasProfile && <QuickLink icon="person" to="/mi-perfil" title="Mi perfil">Lo que sabes hacer y cuándo puedes</QuickLink>}
      <QuickLink icon="people" to="/mis-organizaciones" title="Mis organizaciones">Registra o gestiona una organización</QuickLink>
      <QuickLink icon="lock" to="/mi-cuenta/privacidad" title="Privacidad y avisos">Tus datos y los correos que recibes</QuickLink></ul></section></section>
}
function QuickLink({ icon, to, title, children }: { icon: IconName; to: string; title: string; children: ReactNode }) {
  return <li><Link className="quick-link" to={to}><span className="quick-link-icon" aria-hidden="true"><Icon name={icon} size={22} /></span><span className="quick-link-text"><strong>{title}</strong><small>{children}</small></span><Icon name="chevronRight" size={20} /></Link></li>
}
export function VolunteerPage() {
  usePageTitle('Mi perfil')
  const session = useSession(), client = useQueryClient(), [editing, setEditing] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState<unknown>(), [notice, setNotice] = useState('')
  const query = useQuery({ queryKey: ['volunteer'], queryFn: loadVolunteer, retry: false }), [params, setParams] = useSearchParams(), location = useLocation()
  const rawReturn = params.get('returnTo'), returnPath = rawReturn ? safeReturnTo(rawReturn) : null
  const returnLabel = (location.state as { returnLabel?: string } | null)?.returnLabel
  const images = useRef<PendingImages>(null)
  const profile = query.data, wizard = features.capabilities && !!profile, slugs = ['datos', 'causas', 'capacidades', 'recursos', 'disponibilidad', 'preferencias'], step = wizard ? Math.max(0, slugs.indexOf(params.get('paso') ?? '')) : 0
  function go(next: number) { const nextParams: Record<string, string> = {}; if (next) nextParams.paso = slugs[next]; if (rawReturn) nextParams.returnTo = rawReturn; setParams(nextParams); setEditing(false); setError(undefined); setNotice(''); requestAnimationFrame(() => document.getElementById('step-panel')?.focus()) }
  function toggleEditing(value: boolean) { setEditing(value); setError(undefined); requestAnimationFrame(() => document.getElementById('step-panel')?.focus({ preventScroll: true })) }
  const refresh = () => { void client.invalidateQueries({ queryKey: ['volunteer'] }); void session.refresh() }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget); setBusy(true); setError(undefined); setNotice('')
    try {
      if (images.current && !await images.current.save()) return
      if (formValue(data, 'displayName') !== session.user?.displayName) await api('/me', { method: 'PATCH', body: { displayName: formValue(data, 'displayName') } })
      await api('/me/volunteer-profile', { method: 'PUT', body: { biography: nullableValue(data, 'biography'), profession: nullableValue(data, 'profession'), educationLevel: nullableValue(data, 'educationLevel'), preferredModality: nullableValue(data, 'preferredModality') } })
      refresh(); setEditing(false); setNotice('Tu perfil quedó guardado.'); window.scrollTo(0, 0)
    } catch (value) { setError(value) } finally { setBusy(false) }
  }
  if (query.isPending) return <p className="loading-state" role="status">Cargando tu perfil…</p>
  if (query.error) return <RetryMessage error={query.error} onRetry={() => query.refetch()} />
  return <><PageHeading title="Mi perfil voluntario" lead={features.capabilities ? 'Cuéntanos sobre ti para encontrar oportunidades que se ajusten a tus intereses y disponibilidad.' : 'Tu forma de presentarte a la red.'} />{returnPath && <Notice tone={profile ? 'success' : 'info'} icon={profile ? 'checkCircle' : 'arrowLeft'}>{profile ? <>Tu perfil ya está listo. Puedes completar los demás pasos ahora o después. <Link to={returnPath}>Volver a {returnLabel || 'la convocatoria'}</Link></> : <>Completa estos datos básicos para postularte. Al guardar podrás volver a <Link to={returnPath}>{returnLabel || 'la convocatoria'}</Link>.</>}</Notice>}{features.capabilities && <SectionNav label="Secciones de mi perfil" current={step} onSelect={go} items={profileSteps.map((label, index) => ({ label, icon: profileIcons[index], disabled: !profile && index > 0 }))} />}{(!profile || editing || step > 0) && <Feedback error={error} success={notice} />}
    <div id="step-panel" className="step-panel" tabIndex={-1} role="group" aria-label={wizard ? `Paso ${step + 1} de ${profileSteps.length}: ${profileSteps[step]}` : undefined}>
    {CapabilityStep && step > 0 && profile && <Suspense fallback={<p className="loading-state" role="status">Cargando…</p>}><CapabilityStep step={step} profile={profile} onStep={go} onSaved={refresh} /></Suspense>}
    {step === 0 && <>{(!profile || editing) ? <div className="edit-stack">{profile && <><div className="edit-heading"><h2>Personaliza tu perfil</h2><button type="button" className="action" onClick={() => toggleEditing(false)}>Volver al perfil</button></div>
      <Publication base="/me/volunteer-profile" visibility={profile.visibility} link={`/voluntarios/${profile.userId}`} onSaved={refresh}>Se ven tu nombre, presentación, oficio, modalidad e imágenes. Tu correo es privado y tu nivel educativo solo lo ve la coordinación mientras revisa tu postulación.</Publication>
      <ImageEditor ref={images} base="/me/volunteer-profile" name={session.user!.displayName} images={profile} onSaved={refresh} /></>}
      <Card as="section" className="edit-panel">{profile ? <><h2>Tu información</h2><p className="panel-lead">Lo que cuentas de ti y cómo prefieres participar.</p></>
      : <><h2>Cuéntanos sobre ti</h2><p className="panel-lead">Tu perfil empieza privado. Podrás revisar su presentación antes de publicarlo.</p></>}<form onSubmit={event => void save(event)}>
      <div className="form-columns"><Field label="Tu nombre" name="displayName" defaultValue={session.user?.displayName} required maxLength={140} error={error} autoComplete="name" /><Field label="Profesión u oficio (opcional)" name="profession" defaultValue={profile?.profession ?? ''} maxLength={140} error={error} /></div>
      <TextArea label="Presentación" name="biography" defaultValue={profile?.biography ?? ''} maxLength={biographyLimit} counter rows={5} hint="Qué te mueve y qué te gustaría aportar." error={error} />
      <Field label="Nivel educativo (opcional)" name="educationLevel" defaultValue={profile?.educationLevel ?? ''} maxLength={80} hint="No sale en tu perfil público; lo ve la coordinación cuando te postulas." error={error} />
      <RadioCards name="preferredModality" legend="Modalidad preferida" className="modality-cards" defaultValue={profile?.preferredModality ?? ''} options={modalityOptions} />
      <div className="form-actions"><Submit busy={busy} arrow={false}>Guardar perfil</Submit></div>
    </form></Card></div> : <div className="profile-frame"><div className="profile-layout has-edit"><button type="button" className="action profile-edit" onClick={() => toggleEditing(true)}>Editar perfil</button><div className="profile-main"><Feedback error={error} success={notice} /><ProfileCard headingLevel={2} name={session.user!.displayName} description={profile.biography || 'Todavía no has escrito tu presentación.'} subtitle="Persona voluntaria" avatar={profile.avatar} cover={profile.cover}><DefinitionList items={[{ icon: 'tag', term: 'Profesión u oficio', children: profile.profession || 'Por completar' }, { icon: 'pin', term: 'Modalidad', children: modalityName(profile.preferredModality) }]} /></ProfileCard></div>
      <Card as="aside" className="profile-aside" aria-label="Tu árbol y lo que compartes"><ContributionTree compact /><section className="profile-side"><h2>Lo que compartes</h2><div><VisibilityBadge visibility={profile.visibility} /></div>
        {profile.visibility === 'PUBLIC' ? <><p>Tu correo y tu nivel educativo no aparecen en tu perfil público.</p><ShareProfile link={`/voluntarios/${profile.userId}`} name={session.user!.displayName} /><Link to={`/voluntarios/${profile.userId}`}>Ver perfil público</Link></>
          : <p>Nadie puede verlo con un enlace. Puedes publicarlo desde «Editar perfil».</p>}</section></Card></div></div>}
    </>}
    {step === 0 && wizard && !editing && <div className="step-footer"><span /><button type="button" className="action" onClick={() => go(1)}>{profileSteps[1]}<Icon name="arrowRight" size={20} /></button></div>}
    </div>
  </>
}

export function PublicProfile({ organization = false }: { organization?: boolean }) {
  usePageTitle(organization ? 'Perfil de organización' : 'Perfil de voluntario')
  const { id } = useParams()
  const query = useQuery<Schemas['PublicOrganization'] | Schemas['PublicVolunteer']>({ queryKey: ['public-profile', organization, id], queryFn: () => organization
    ? api<Schemas['PublicOrganization']>(`/organizations/${id}/public-profile`)
    : api<Schemas['PublicVolunteer']>(`/volunteers/${id}/public-profile`), retry: false })
  if (query.isPending) return <p role="status">Cargando el perfil…</p>
  if (query.error) return query.error instanceof ApiFailure && query.error.status === 404 ? <EmptyState headingLevel={1} title="Este perfil no está disponible." action={<Link className="action primary" to="/">Volver al inicio</Link>}>Puede ser privado o ya no estar publicado. Sus datos no se muestran.</EmptyState> : <RetryMessage error={query.error} onRetry={() => query.refetch()} />
  const person = !organization ? query.data as Schemas['PublicVolunteer'] : null, org = organization ? query.data as Schemas['PublicOrganization'] : null
  return <div className="public-profile"><ProfileCard name={person?.displayName ?? org!.name} description={person?.biography ?? org?.description} subtitle={person ? 'Persona voluntaria' : 'Organización aprobada en Hila'} avatar={query.data!.avatar} cover={query.data!.cover}>
    {person && <DefinitionList items={[{ icon: 'tag', term: 'Profesión u oficio', children: person.profession || 'Por definir' }, { icon: 'pin', term: 'Modalidad', children: modalityName(person.preferredModality) }]} />}
    {org && <><DefinitionList items={[{ icon: 'pin', term: 'Territorio', children: org.serviceTerritory?.name || 'Territorio por definir' }]} /><div className="actions">{org.publicEmail && <a className="action primary" href={`mailto:${org.publicEmail}`}><Icon name="mail" size={20} />Escribir a la organización</a>}{org.publicWebsite && /^https?:\/\//i.test(org.publicWebsite) && <a className="action" href={org.publicWebsite} target="_blank" rel="noopener noreferrer">Visitar sitio web</a>}</div></>}
  </ProfileCard><p className="public-context">{org ? 'La aprobación habilita la participación en Hila; no constituye una certificación legal.' : 'Cada persona decide qué compartir y cuándo publicar su perfil.'}</p></div>
}
