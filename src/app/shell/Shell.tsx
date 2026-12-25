import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/client'
import { features } from '../../shared/feature-flags'
import { useSession } from '../../shared/session-context'
import { Menu } from './Menu'
import { areaOf, isActive, orgIdOf, sideNav, tabBar, topNav, type NavItem } from './nav'
import { Avatar, Feedback, Icon, Leaves } from '../../ui'
import './shell.css'

type OrgSummary = { id: string; name: string }

function Brand({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  return <Link className={`brand ${className}`.trim()} to="/" aria-label="Hila, portada"><img src={dark ? '/brand/hila-wordmark-lino.png' : '/brand/hila-wordmark-delgado.png'} alt="" /></Link>
}
function Item({ item, pathname, icon = true, className = '' }: { item: NavItem; pathname: string; icon?: boolean; className?: string }) {
  return <Link to={item.to} className={className} aria-current={isActive(item, pathname) ? 'page' : undefined}>{icon && <Icon name={item.icon} size={22} />}<span>{item.label}</span></Link>
}

export default function Shell() {
  const session = useSession(), navigate = useNavigate(), location = useLocation(), { pathname } = location, user = session.user
  const [error, setError] = useState<unknown>(), [busy, setBusy] = useState(false), [drawerAt, setDrawerAt] = useState<string | null>(null), burger = useRef<HTMLButtonElement>(null)
  const area = user ? areaOf(pathname, user.roles.includes('ADMIN')) : 'plain', orgId = orgIdOf(pathname)
  useEffect(() => { window.scrollTo(0, 0); document.getElementById('workspace-content')?.focus({ preventScroll: true }) }, [pathname])
  const drawer = drawerAt === pathname, setDrawer = (open: boolean) => setDrawerAt(open ? pathname : null)
  useEffect(() => {
    if (!drawer) return
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { setDrawerAt(null); burger.current?.focus() } }
    document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key)
  }, [drawer])
  const orgs = useQuery({ queryKey: ['organizations', 'menu'], queryFn: () => api<{ items: OrgSummary[] }>('/me/organizations?size=50'), enabled: !!user, staleTime: 60_000, retry: false })
  const unread = useQuery({ queryKey: ['unread-count'], queryFn: () => api<{ count: number }>('/me/notifications/unread-count'), enabled: !!user && features.notifications, retry: false })
  const myOrgs = orgs.data?.items ?? [], current = myOrgs.find(org => org.id === orgId), pending = unread.data?.count ?? 0
  const hasOrgAccess = !orgId || !!current
  const effectiveArea = area === 'org' && orgId && (orgs.isPending || !hasOrgAccess) ? 'plain' : area
  const isAccessPage = ['/ingresar', '/registro', '/registro/enviado', '/verificar-correo', '/recuperar-acceso', '/nueva-contrasena'].includes(pathname)
  async function logout() { setBusy(true); setError(undefined); try { await session.logout(); navigate('/ingresar') } catch (value) { setError(value) } finally { setBusy(false) } }
  const side = user && effectiveArea !== 'plain' ? sideNav(effectiveArea, orgId) : []
  const orgLabel = current?.name ?? 'Mi perfil voluntario'
  const contextMenu = user && myOrgs.length > 0 && <Menu className="context-menu" panelClass="context-panel" trigger={<><span className={`context-icon${current ? '' : ' is-person'}`}>{current ? <Avatar name={current.name} size="sm" /> : <Icon name="person" size={20} />}</span><span className="context-name">{orgLabel}</span></>}>
    <ul aria-label="Cambiar de espacio"><li><Link to="/mi-perfil" aria-current={!current && pathname === '/mi-perfil' ? 'page' : undefined}><Icon name="person" size={20} />Mi perfil voluntario{!current && pathname === '/mi-perfil' && <Icon name="check" size={18} className="menu-check" />}</Link></li>{myOrgs.map(org => <li key={org.id}><Link to={`/organizaciones/${org.id}/editar`} aria-current={org.id === orgId ? 'page' : undefined}><Icon name="people" size={20} />{org.name}{org.id === orgId && <Icon name="check" size={18} className="menu-check" />}</Link></li>)}<li><Link to="/organizaciones/nueva"><Icon name="plus" size={20} />Nueva organización</Link></li></ul>
  </Menu>
  const userMenu = user && <Menu className="user-menu" label={`Menú de cuenta de ${user.displayName}`} trigger={<Avatar name={user.displayName} size="sm" />}>
    <p className="menu-account-name">{user.displayName}</p>
    <ul aria-label="Cuenta"><li><Link to="/mi-cuenta"><Icon name="home" size={20} />Inicio</Link></li><li><Link to="/mi-perfil"><Icon name="person" size={20} />Mi perfil voluntario</Link></li><li><Link to="/mis-organizaciones"><Icon name="people" size={20} />Mis organizaciones</Link></li><li><Link to="/mi-cuenta/privacidad"><Icon name="lock" size={20} />Privacidad y avisos</Link></li><li><Link to="/pqr"><Icon name="info" size={20} />Ayuda y PQR</Link></li><li><Link to="/legal"><Icon name="document" size={20} />Legal</Link></li>{user.roles.includes('ADMIN') && <li><Link to="/admin/organizaciones"><Icon name="checkCircle" size={20} />Revisión de organizaciones</Link></li>}<li><button className="menu-signout" type="button" disabled={busy} onClick={() => void logout()}><Icon name="logout" size={20} />{busy ? 'Cerrando…' : 'Cerrar sesión'}</button></li></ul>
  </Menu>
  const bell = user && features.notifications && <Link className="bell" to="/avisos" aria-label={pending ? `Avisos, ${pending} sin leer` : 'Avisos'}><Icon name="bell" size={24} />{pending > 0 && <span className="bell-dot" aria-hidden="true" />}</Link>
  const tabs = user ? tabBar(user) : []
  const drawerItems: NavItem[] = [
    { to: '/mi-cuenta', label: 'Inicio', icon: 'home' },
    ...topNav(),
    ...(effectiveArea === 'plain' ? sideNav('org') : side),
  ]
  const mobileLinks = drawerItems.filter((item, index) => drawerItems.findIndex(other => other.to === item.to) === index)
  return <div className={`app-shell area-${effectiveArea}${pathname === '/ingresar' ? ' is-login' : ''}${pathname === '/mi-perfil' ? ' is-compact' : ''}`}><a className="skip-link" href="#workspace-content">Saltar al contenido</a>
    {side.length > 0 && <div className={`side side-${effectiveArea}`}><nav aria-label={effectiveArea === 'admin' ? 'Administración' : 'Mi organización'}><Brand dark={effectiveArea === 'admin'} className="side-brand" /><ul>{side.map(item => <li key={item.to}><Item item={item} pathname={pathname} className="side-link" /></li>)}</ul></nav><Leaves variant={effectiveArea === 'admin' ? 'salvia' : 'barrio'} className="side-leaves" /></div>}
    <div className="app-main">
      <header className="topbar"><div className={`topbar-inner${user ? "" : " is-guest"}`}>
        {user ? <>
          <div className="topbar-left">{bell && <span className="mobile-only">{bell}</span>}</div>
          <Brand className="topbar-brand" />
          {effectiveArea === 'plain' && <nav className="topnav" aria-label="Navegación principal">{topNav().map(item => <Item key={item.to} item={item} pathname={pathname} icon={false} className="topnav-link" />)}</nav>}
          <div className="topbar-tools">{contextMenu}<span className="desktop-only">{bell}</span><span className="desktop-only">{userMenu}</span>
            <button ref={burger} type="button" className="burger" aria-expanded={drawer} aria-controls="mobile-menu" onClick={() => setDrawer(!drawer)}><Icon name={drawer ? 'x' : 'menu'} size={26} /><span className="sr-only">{drawer ? 'Cerrar menú' : 'Abrir menú'}</span></button></div>
        </> : <>
          <Brand className="topbar-brand" />
          <nav className="guestnav" aria-label="Navegación principal">
            <Link to="/">Inicio</Link>
            {!isAccessPage && <>
              <Link to="/ingresar">Ingresar</Link>
              <Link className="guest-cta" to="/registro">Crear cuenta</Link>
            </>}
          </nav>
        </>}
      </div>
      {user && drawer && <div id="mobile-menu" className="drawer"><nav aria-label="Menú móvil"><p className="drawer-user"><Avatar name={user.displayName} size="md" /><span><strong>{user.displayName}</strong></span></p>
        <ul>{mobileLinks.map(item => <li key={item.to}><Item item={item} pathname={pathname} className="drawer-link" /></li>)}
          <li><Link className="drawer-link" to="/mi-cuenta/privacidad"><Icon name="lock" size={22} /><span>Privacidad y avisos</span></Link></li>
          {myOrgs.length > 0 && <li className="drawer-label">Mis organizaciones</li>}{myOrgs.map(org => <li key={org.id}><Link className="drawer-link" to={`/organizaciones/${org.id}/editar`}><Avatar name={org.name} size="sm" /><span>{org.name}</span></Link></li>)}
          {user.roles.includes('ADMIN') && <li><Link className="drawer-link" to="/admin/organizaciones"><Icon name="checkCircle" size={22} /><span>Revisión de organizaciones</span></Link></li>}
          <li><button type="button" className="drawer-link" disabled={busy} onClick={() => void logout()}><Icon name="logout" size={22} /><span>{busy ? 'Cerrando…' : 'Salir'}</span></button></li></ul></nav></div>}
      </header>
      <main id="workspace-content" className="workspace-content" tabIndex={-1}><Feedback error={error} /><Outlet /></main>
      {pathname !== '/ingresar' && <footer className={tabs.length > 0 ? 'workspace-footer has-tabs' : 'workspace-footer'}>
        <div className="footer-about"><Link to="/" aria-label="Hila, inicio"><img src="/brand/hila-emblema-160.webp" alt="" width="48" height="48" /></Link><p>Capacidades que se encuentran con causas de tu territorio.</p></div>
        <nav aria-label="Ayuda e información"><Link to="/pqr" aria-current={pathname === '/pqr' ? 'page' : undefined}>Ayuda y PQR</Link><Link to="/legal" aria-current={pathname === '/legal' ? 'page' : undefined}>Legal</Link></nav>
      </footer>}
    </div>
    {tabs.length > 0 && <nav className="tabbar" aria-label="Pestañas de la aplicación"><ul>{tabs.map(item => <li key={item.to}><Item item={item} pathname={pathname} className="tab" /></li>)}</ul></nav>}
  </div>
}
