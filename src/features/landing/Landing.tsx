import { Link } from 'react-router-dom'
import { features } from '../../shared/feature-flags'
import { usePageTitle } from '../../shared/page-title'
import { useSession } from '../../shared/session-context'
import { Leaves } from '../../ui'
import './landing.css'

function Landing() {
  const { user } = useSession()
  usePageTitle('Capacidades que se encuentran')
  return (
    <div className="site-shell" id="inicio">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Hila, inicio">
          <img src="/brand/hila-wordmark-delgado.png" alt="" />
        </a>

        <nav className="main-nav" aria-label="Navegación principal">
          <a href="#como-funciona">Cómo funciona</a>
          <a href="#personas">Personas</a>
          <a href="#organizaciones">Organizaciones</a>
        </nav>

        <Link className="action header-link" to={user ? '/mi-cuenta' : '/ingresar'}>
          {user ? 'Ir a mi cuenta' : 'Ingresar'}
        </Link>
      </header>

      <main id="contenido" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-location">
              <span className="location-mark" aria-hidden="true" />
              Medellín y Valle de Aburrá
            </p>
            <h1 id="hero-title">Lo que sabes hacer puede encontrar dónde hace falta.</h1>
            <p className="hero-description">
              Hila acerca las capacidades de las personas a necesidades concretas de organizaciones y colectivos comunitarios.
            </p>
            <div className="hero-actions">
              <Link className="action primary" to={user ? '/mi-cuenta' : '/registro'}>
                {user ? 'Ir a mi cuenta' : 'Crear mi cuenta'}
              </Link>
              {features.opportunities ? <Link className="hero-text-link" to="/explorar">Explorar oportunidades</Link>
                : <a className="hero-text-link" href="#personas">Quiénes participan</a>}
            </div>
          </div>

          <figure className="hero-brand">
            <img
              className="hero-brand-mark"
              src="/brand/hila-emblema.png"
              alt="Emblema de Hila: manos que sostienen una chispa, rodeadas de hojas."
            />
          </figure>
        </section>

        <section className="process-section content-width" id="como-funciona" aria-labelledby="process-title">
          <div className="section-intro">
            <p className="section-kicker">Una colaboración con acuerdos claros</p>
            <h2 id="process-title">Del primer encuentro a una acción que deja huella.</h2>
            <p>
              Hila ordena la información para que cada parte sepa qué aportar, qué esperar y cómo cerrar la actividad.
            </p>
          </div>

          <ol className="process-steps">
            <li>
              <span className="step-index" aria-hidden="true">01</span>
              <h3>Se describe la necesidad</h3>
              <p>La organización explica la actividad, el horario, el lugar y las capacidades que necesita.</p>
            </li>
            <li>
              <span className="step-index" aria-hidden="true">02</span>
              <h3>Se encuentran capacidades</h3>
              <p>Las personas comparten lo que saben hacer y revisan coincidencias con cada oportunidad.</p>
            </li>
            <li>
              <span className="step-index" aria-hidden="true">03</span>
              <h3>Se acuerda y se aprende</h3>
              <p>La organización y la persona confirman el compromiso y registran juntas lo que ocurrió.</p>
            </li>
          </ol>
        </section>

        <section className="people-section content-width" aria-label="Formas de participar">
          <article className="audience-row" id="personas">
            <div className="audience-heading">
              <p className="section-kicker">Para personas</p>
              <h2>Tus saberes también cuentan.</h2>
            </div>
            <div className="audience-copy">
              <p>
                Puedes aportar tiempo, conocimientos, oficios o recursos. Tu perfil es independiente del registro de cualquier organización.
              </p>
              <p className="audience-note">Puedes prepararlo aunque todavía no haya oportunidades publicadas.</p>
            </div>
          </article>

          <article className="audience-row" id="organizaciones">
            <div className="audience-heading">
              <p className="section-kicker">Para organizaciones</p>
              <h2>Convoca desde tu territorio.</h2>
            </div>
            <div className="audience-copy">
              <p>
                Organizaciones formales y colectivos pueden describir lo que necesitan y acompañar cada compromiso hasta su cierre.
              </p>
              <p className="audience-note">Un colectivo puede solicitar revisión sin NIT ni personería jurídica.</p>
              <Link className="audience-link" to={user ? '/mis-organizaciones' : '/registro'}>
                {user ? 'Ver mis organizaciones' : 'Crea una cuenta para registrar tu organización'}
              </Link>
            </div>
          </article>
        </section>

        <section className="pilot-section" id="participar" aria-labelledby="participate-title">
          <Leaves variant="hojas-ciruela" />
          <div className="pilot-inner content-width">
            <div>
              <h2 id="participate-title">Encuentra dónde aportar.</h2>
            </div>
            <div className="pilot-aside">
              <p className="pilot-note">
                Completa tu perfil para encontrar convocatorias que encajen con lo que sabes hacer.
              </p>
              <Link className="action button-light" to={user ? '/mi-perfil' : '/registro'}>
                {user ? 'Ir a mi perfil' : 'Crear mi cuenta'}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer content-width">
        <div className="footer-about">
          <a className="footer-brand" href="#inicio" aria-label="Hila, volver al inicio">
            <img src="/brand/hila-wordmark-delgado.png" alt="" />
          </a>
          <p>Una red para que el apoyo llegue con claridad y cuidado.</p>
        </div>
        <nav aria-label="Ayuda e información">
          <Link to="/pqr">Ayuda y PQR</Link>
          <Link to="/legal">Legal</Link>
          <a href="#inicio">Volver al inicio</a>
        </nav>
      </footer>
    </div>
  )
}

export default Landing
