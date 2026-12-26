import { useEffect, useImperativeHandle, useRef, useState, type ChangeEvent, type Ref } from 'react'
import { Link } from 'react-router-dom'
import { api, type Schemas } from '../../api/client'
import { Avatar, Card, Feedback, FilePicker, Leaves, Notice, StatusBadge } from '../../ui'

export type ImageRef = { id: string; url: string; width: number; height: number; contentType: string }
export type ProfileImages = { avatar: ImageRef | null; cover: ImageRef | null }
export function ProfileCard({ name, description, subtitle, avatar, cover, headingLevel = 1, children }: ProfileImages & { name: string; description?: string | null; subtitle?: string; headingLevel?: 1 | 2; children?: React.ReactNode }) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  return <Card as="article" className="profile-card"><div className="profile-cover">{cover ? <img src={cover.url} alt="Portada del perfil" /> : <Leaves variant="jardin" />}</div><div className="profile-body"><div className="profile-avatar">{avatar ? <img src={avatar.url} alt={`Imagen de ${name}`} /> : <Avatar name={name} size="xl" />}</div><div className="profile-identity"><Heading>{name}</Heading>{subtitle && <p className="profile-subtitle">{subtitle}</p>}</div>{description && <p className="profile-description">{description}</p>}{children}</div></Card>
}

type Slot = 'avatar' | 'cover'
/** Guarda las imágenes elegidas que siguen sin guardar; `false` si alguna falla, con el motivo a la vista. */
export type PendingImages = { save: () => Promise<boolean> }
/** Vista previa de la cabecera del perfil; cada imagen se cambia sobre el lugar que ocupa. */
export function ImageEditor({ base, name, images, avatarName = 'la foto', onSaved, ref }: { ref?: Ref<PendingImages>; base: string; name: string; images: ProfileImages; avatarName?: 'la foto' | 'el logotipo'; onSaved: () => void }) {
  const avatar = useImageSlot(base, 'avatar', avatarName, onSaved), cover = useImageSlot(base, 'cover', 'la portada', onSaved)
  const heading = useRef<HTMLHeadingElement>(null)
  useImperativeHandle(ref, () => ({ save: async () => {
    // Una tras otra: ambas modifican el mismo perfil.
    const coverSaved = await cover.upload(), avatarSaved = await avatar.upload()
    if (coverSaved && avatarSaved) return true
    heading.current?.focus({ preventScroll: true }); heading.current?.scrollIntoView({ block: 'center' })
    return false
  } }))
  const avatarUrl = avatar.preview || images.avatar?.url, coverUrl = cover.preview || images.cover?.url
  return <Card as="section" className="section-card image-editor"><h2 ref={heading} tabIndex={-1}>Tu imagen en Hila</h2><p>Así se ve la parte de arriba de tu perfil. Usa JPEG o PNG de hasta 10 MB; centramos el recorte por ti.</p>
    <div className="image-stage"><div className="profile-cover">{coverUrl ? <img src={coverUrl} alt="Vista previa de la portada" /> : <Leaves variant="jardin" />}</div>
      <SlotActions className="is-cover" slot={cover} saved={!!images.cover} />
      <div className="profile-avatar">{avatarUrl ? <img src={avatarUrl} alt={`Vista previa de ${avatarName}`} /> : <Avatar name={name} size="xl" />}</div>
      <SlotActions className="is-avatar" slot={avatar} saved={!!images.avatar} /></div>
    <Feedback error={cover.error} success={cover.notice} /><Feedback error={avatar.error} success={avatar.notice} /></Card>
}
function SlotActions({ slot, saved, className }: { slot: ReturnType<typeof useImageSlot>; saved: boolean; className: string }) {
  const noun = slot.name.split(' ')[1]
  return <div className={`image-actions ${className}`}>{slot.file
    ? <><button className="action primary" type="button" disabled={slot.busy} onClick={() => void slot.upload()}>{slot.busy ? 'Guardando…' : `Guardar ${noun}`}</button><button className="action" type="button" disabled={slot.busy} onClick={() => slot.choose(undefined)}>Descartar</button></>
    : <><FilePicker id={`file-${slot.slot}`} label={`${saved ? 'Cambiar' : 'Elegir'} ${noun}`} hideName disabled={slot.busy} accept="image/jpeg,image/png" onChange={slot.pick} />{saved && <button className="action" type="button" disabled={slot.busy} onClick={() => void slot.remove()}>Quitar {noun}</button>}</>}</div>
}
function useImageSlot(base: string, slot: Slot, name: string, onSaved: () => void) {
  const [file, setFile] = useState<File>(), [preview, setPreview] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState<unknown>(), [notice, setNotice] = useState('')
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  function choose(value?: File) { setFile(value); setPreview(value ? URL.createObjectURL(value) : '') }
  const running = useRef<Promise<boolean>>(undefined)
  /** Si ya se está guardando, espera ese mismo envío en lugar de repetirlo. */
  function upload() { return running.current ??= send().finally(() => { running.current = undefined }) }
  async function send() {
    if (!file) return true
    setBusy(true); setError(undefined); setNotice('')
    try { const body = new FormData(); body.set('file', file); await api<ImageRef>(`${base}/images/${slot}`, { method: 'PUT', body }); choose(undefined); setNotice(`Guardamos ${name}.`); onSaved(); return true }
    catch (value) { setError(value); return false } finally { setBusy(false) }
  }
  async function remove() {
    setBusy(true); setError(undefined); setNotice('')
    try { await api(`${base}/images/${slot}`, { method: 'DELETE' }); choose(undefined); setNotice(`Quitamos ${name}.`); onSaved() } catch (value) { setError(value) } finally { setBusy(false) }
  }
  function pick(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]; setError(undefined); setNotice(''); event.target.value = ''
    if (!selected) return
    if (!['image/jpeg', 'image/png'].includes(selected.type) || selected.size > 10 * 1024 * 1024) { setError(new Error('Elige un archivo JPEG o PNG de hasta 10 MB.')); return }
    const url = URL.createObjectURL(selected), img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); if (img.width * img.height > 16_000_000) setError(new Error('La imagen es demasiado grande: supera 16 megapíxeles. Reduce su tamaño antes de subirla.')); else choose(selected) }
    img.onerror = () => { URL.revokeObjectURL(url); setError(new Error('No pudimos leer esta imagen. Elige otro archivo.')) }
    img.src = url
  }
  return { slot, name, file, preview, busy, error, notice, choose, upload, remove, pick }
}

const profileUrl = (link: string) => new URL(link, location.origin).href
/** Abre el menú de compartir en pantallas táctiles que lo admiten; en las demás copia el enlace. */
export function ShareProfile({ link, name }: { link: string; name: string }) {
  const [error, setError] = useState<unknown>(), [copied, setCopied] = useState(false)
  async function share() {
    setError(undefined); setCopied(false)
    const url = profileUrl(link)
    if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: `${name} en Hila`, url }); return }
      catch (value) { if (value instanceof DOMException && value.name === 'AbortError') return }
    }
    try { await navigator.clipboard.writeText(url); setCopied(true) }
    catch { setError(new Error('No se pudo copiar el enlace. Abre el perfil y copia su dirección.')) }
  }
  return <><button type="button" className="action primary" onClick={() => void share()}>Compartir perfil</button><Feedback error={error} success={copied ? 'Enlace copiado.' : undefined} /></>
}

export function Publication({ base, visibility, disabled, link, onSaved, children }: { children?: React.ReactNode; base: string; visibility: string; disabled?: boolean; link: string; onSaved: () => void }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState<unknown>(), [notice, setNotice] = useState('')
  const isPublic = visibility === 'PUBLIC'
  async function toggle() {
    setBusy(true); setError(undefined); setNotice('')
    try { await api(`${base}/publication`, { method: 'PUT', body: { visible: !isPublic } }); onSaved(); setNotice(isPublic ? 'El perfil ahora es privado.' : 'Publicamos tu perfil.') } catch (value) { setError(value) } finally { setBusy(false) }
  }
  async function copy() {
    setError(undefined); setNotice('')
    try { await navigator.clipboard.writeText(profileUrl(link)); setNotice('Enlace copiado.') } catch { setError(new Error('No se pudo copiar el enlace. Abre el perfil y copia su dirección.')) }
  }
  return <Card as="section" className="section-card publication"><div className="publication-copy"><h2>Quién puede verlo</h2><VisibilityBadge visibility={visibility} />
      <p>{isPublic ? 'Cualquier persona con el enlace puede ver el perfil.' : 'Nadie puede ver el perfil con un enlace. Al publicarlo tendrás uno para compartir.'}</p>{children && <p className="publication-detail">{children}</p>}</div>
    <div className="publication-actions"><button type="button" className={isPublic ? 'action' : 'action primary'} disabled={busy || (disabled && !isPublic)} onClick={() => void toggle()}>{busy ? 'Guardando…' : isPublic ? 'Ocultar perfil' : 'Publicar perfil'}</button>
      {isPublic && <div><Link to={link}>Ver perfil público</Link><button type="button" className="text-button" onClick={() => void copy()}>Copiar enlace</button></div>}</div>
    {disabled && <Notice tone="warning">La organización necesita aprobación de Hila antes de publicar su perfil.</Notice>}<Feedback error={error} success={notice} /></Card>
}

export function VisibilityBadge({ visibility }: { visibility: string }) { return <StatusBadge tone={visibility === 'PUBLIC' ? 'ok' : 'neutral'}>{visibility === 'PUBLIC' ? 'Perfil público' : 'Perfil privado'}</StatusBadge> }

export type Volunteer = Schemas['VolunteerProfile'] & ProfileImages & { visibility: 'PRIVATE' | 'PUBLIC' }
export type Organization = Schemas['Organization'] & ProfileImages & { visibility: 'PRIVATE' | 'PUBLIC' }
