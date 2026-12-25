import { chromium, expect } from '@playwright/test'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import { strict as assert } from 'node:assert'

const base = 'https://127.0.0.1:8446'
const mail = 'http://127.0.0.1:8036'
const {QA_TLS_DIR, QA_PASSWORD, COMPOSE_PROJECT_NAME, E2E_BASE_URL} = process.env
assert(QA_PASSWORD && QA_TLS_DIR && ['hila-navidad','hila-navidad-revision'].includes(COMPOSE_PROJECT_NAME) && E2E_BASE_URL === base)
const workspace = dirname(QA_TLS_DIR)
const out = join(workspace, 'evidencias')
mkdirSync(out, {recursive:true})
const file = join(workspace, 'pasos.json')
const state = existsSync(file) ? JSON.parse(readFileSync(file)) : {}
const save = () => writeFileSync(file, JSON.stringify(state,null,2))
const browser = await chromium.launch()
const pages = new Map()
const log = (message) => {
  console.log(message)
  writeFileSync(join(out,'registro.txt'),new Date().toISOString()+' '+message+'\n',{flag:'a'})
}
const names = {admin:'Administración Navidad', equipo:'Ana del Colectivo', luz:'Luz del Barrio', sol:'Sol de Diciembre', rio:'Río de Navidad'}
const email = key => 'navidad-'+key+'@example.test'
const org = 'Colectivo Regalos del Barrio'
const event = 'Clasificación y empaque de regalos de Navidad'
const info = 'Al llegar, busca la mesa con la estrella azul.'
const click = (p,name) => p.getByRole('button',{name,exact:true}).click()
const link = (p,name) => p.getByRole('link',{name,exact:true}).first().click()
const field = (p,name) => p.locator('main [name="'+name+'"]')
let current
async function page(key) {
  if (!pages.has(key)) {
    const mobile = ['sol','luz'].includes(key)
    const p = await browser.newPage({baseURL:base,ignoreHTTPSErrors:true,timezoneId:'America/Bogota',locale:'es-CO',viewport:mobile?{width:390,height:844}:{width:1366,height:850}})
    p.setDefaultTimeout(10000)
    p.on('pageerror',err=>log('Error de navegador '+err.name))
    p.on('response', r=>{if(r.status()>=400 && !(new URL(r.url()).pathname==='/api/v1/me' && r.status()===401))log(key+' '+r.status()+' '+new URL(r.url()).pathname)})
    pages.set(key,p)
  }
  current = pages.get(key)
  return current
}
async function shot(p,id) {
  await p.evaluate(()=>document.fonts.ready)
  await p.screenshot({path:join(out,id+'.png'),fullPage:true,mask:[p.locator('input[type=password]')],maskColor:'#e3cdbb'})
  const width = await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth])
  log(id+' '+new URL(p.url()).pathname+' ancho '+width.join('/')+' '+(await p.locator('[role=alert]').allTextContents()).join(' ').slice(0,160))
}
async function step(id,fn) {
  if (state[id]) return
  const start = Date.now()
  log('Empieza '+id)
  await fn()
  state[id] = true
  save()
  log('OK '+id+' '+(Date.now()-start)+' ms')
}
async function mailLink(p,key,part) {
  let url
  await expect.poll(async()=>{
    const res=await (await p.request.get(mail+'/api/v1/search?query='+encodeURIComponent('to:'+email(key)))).json()
    for (const msg of res.messages??[]) {
      const data = await (await p.request.get(mail+'/api/v1/message/'+msg.ID)).json()
      url = data.Text?.split(/\s+/).find(word=>word.startsWith(base+'/'+part+'#token='))
      if(url) return true
    }
    return false
  },{timeout:25000}).toBe(true)
  return url
}
async function register(key) {
  const p = await page(key)
  await step('alta-'+key, async()=>{
    await p.goto('/registro')
    await expect(p.locator('summary')).toContainText('Política de tratamiento')
    await expect(field(p,'consent')).not.toBeChecked()
    if(key==='admin'){
      await p.locator('summary').click()
      await expect(p.locator('details')).toContainText('Soul Labs')
      await shot(p,'01-politica')
    }
    await field(p,'displayName').fill(names[key])
    await field(p,'email').fill(email(key))
    await field(p,'password').fill(QA_PASSWORD)
    await field(p,'adultConfirmed').check()
    await field(p,'consent').check()
    await click(p,'Crear mi cuenta')
    await p.waitForURL(/registro\/enviado$/)
    if(key==='luz')await shot(p,'02-verificar-movil')
  })
  await step('verificar-'+key,async()=>{
    await p.goto(await mailLink(p,key,'verificar-correo'))
    await click(p,'Verificar mi correo')
    await expect(p.getByRole('status')).toContainText('Tu correo está verificado')
  })
}
async function login(key) {
  const p = await page(key)
  const session = join(workspace,key+'.json')
  if (existsSync(session)) await p.context().addCookies(JSON.parse(readFileSync(session)))
  await p.goto('/mi-cuenta')
  await p.locator('h1').first().waitFor()
  if (new URL(p.url()).pathname==='/ingresar') {
    await field(p,'email').fill(email(key))
    await field(p,'password').fill(QA_PASSWORD)
    await click(p,'Ingresar')
    await p.waitForURL('**/mi-cuenta')
  }
  await expect(p.getByRole('link',{name:'Ver mis organizaciones',exact:true})).toBeVisible()
  const cookies=await p.context().cookies()
  const js=cookies.find(c=>c.name==='JSESSIONID')
  assert(js?.secure && js.httpOnly && js.sameSite==='Lax')
  writeFileSync(session,JSON.stringify(cookies))
  return p
}
async function run(){
  await step('acceso',async()=>{
    const p=await page('anonimo')
    await p.setViewportSize({width:320,height:720})
    await p.goto('/admin/pqr')
    await p.waitForURL(/ingresar\?returnTo=/)
    await field(p,'email').fill('visitante@example.test')
    await field(p,'password').fill('Intento incorrecto')
    await click(p,'Ingresar')
    await expect(p.getByRole('alert')).toContainText('El correo o la contraseña no coinciden')
    await shot(p,'31-credenciales')
    await link(p,'Olvidé mi contraseña')
    await expect(field(p,'email')).toHaveValue('visitante@example.test')
    await shot(p,'32-recuperacion')
  })
  await register('admin')
  await step('habilitar-admin',async()=>{
    // Bootstrap interno únicamente para la primera cuenta ya verificada.
    const args=['compose','run','--rm','--no-deps','api','--spring.main.web-application-type=none','--hila.admin-bootstrap.email='+email('admin')]
    execFileSync('docker',args,{timeout:90000,stdio:['ignore','pipe','pipe']})
  })
  for (const key of ['equipo','luz','sol','rio']) await register(key)
  const owner=await login('equipo')
  await step('colectivo',async()=>{
    await link(owner,'Ver mis organizaciones')
    await link(owner,'Registrar organización')
    await owner.locator('label',{hasText:'Colectivo comunitario'}).click()
    await field(owner,'name').fill(org)
    await field(owner,'description').fill('Recibimos regalos nuevos, los clasificamos y preparamos paquetes para la jornada de Navidad en Medellín.')
    await field(owner,'verificationContext').fill('Colectivo comunitario del ejercicio de Navidad. Solo participan personas adultas en el centro de acopio.')
    await shot(owner,'03-organizacion')
    await click(owner,'Registrar y solicitar revisión')
    await expect(owner.getByRole('button',{name:'Publicar perfil',exact:true})).toBeDisabled()
    state.orgPath = new URL(owner.url()).pathname.replace(/\/editar$/,'')
    await shot(owner,'04-organizacion-privada')
  })
  const admin=await login('admin')
  await step('aprobar',async()=>{
    await admin.goto('/admin/organizaciones')
    await link(admin,'Revisar solicitud de '+org)
    await admin.getByLabel('Motivo de la decisión').fill('Colectivo verificado en el escenario local de Navidad.')
    await click(admin,'Aprobar')
    await expect(admin.getByRole('status')).toContainText('decisión quedó registrada')
    await shot(admin,'05-aprobacion')
  })
  await step('publicar-organizacion',async()=>{
    await owner.goto(state.orgPath+'/editar')
    await click(owner,'Publicar perfil')
    await expect(owner.getByRole('link',{name:'Ver perfil público'})).toBeVisible()
  })
  await step('causa',async()=>{
    await owner.goto(state.orgPath+'/causas')
    await click(owner,'Nueva causa')
    await field(owner,'title').fill('Navidad en el barrio')
    await field(owner,'summary').fill('Clasificar y empacar regalos donados durante la jornada navideña.')
    await owner.getByRole('radio',{name:/Activa/}).check()
    await shot(owner,'06-causa')
    await click(owner,'Guardar causa')
    await expect(owner.getByRole('link',{name:/Nueva necesidad en Navidad/})).toBeVisible()
  })
  await activity(owner)
}
async function activity(owner) {
  await step('publicar-evento',async()=>{
    await owner.goto(state.orgPath+'/causas')
    await owner.getByRole('link',{name:/Nueva necesidad en Navidad/}).click()
    await field(owner,'title').fill(event)
    await click(owner,'Publicar necesidad')
    await shot(owner,'07-validacion-actividad')
    const year = new Date().getUTCFullYear()
    const date = new Date(year+'-12-25T14:00:00Z').getTime() > Date.now()+3600000 ? year+'-12-25' : (year+1)+'-12-25'
    for(const [name,text] of Object.entries({
      expectedOutcome:'Preparar 40 regalos, con su etiqueta de edad y su envoltura.',
      summary:'Ayúdanos a clasificar y empacar los regalos donados por la comunidad.',
      description:'Revisaremos los juguetes, los separaremos por rango de edad y armaremos paquetes. No se requiere experiencia. El colectivo facilita papel, cinta y etiquetas.',
      date,startTime:'09:00',endTime:'12:00',slotsRequired:'2',
      publicLocationLabel:'Centro de acopio comunitario', privateLocationInstructions:info,
      conditions:'Actividad para personas adultas. No se toman fotografías de familias y no se reciben datos de menores.'
    })) await field(owner,name).fill(text)
    await field(owner,'territoryId').selectOption({label:'Medellín'})
    await field(owner,'endTime').fill('08:00')
    await click(owner,'Publicar necesidad')
    await expect(owner.getByText(/La hora final debe ser posterior/).first()).toBeVisible()
    await shot(owner,'08-horario')
    await field(owner,'endTime').fill('12:00')
    await click(owner,'Publicar necesidad')
    await expect(owner.getByText(/Publicamos tu necesidad/)).toBeVisible()
    state.editor=new URL(owner.url()).pathname
    await shot(owner,'09-publicada')
  })
  const visitor=await page('visitante')
  await step('catalogo',async()=>{
    await visitor.goto('/')
    await link(visitor,'Explorar oportunidades')
    await expect(visitor.getByRole('link',{name:'Ver necesidad: '+event})).toBeVisible()
    await shot(visitor,'10-catalogo')
    await link(visitor,'Ver necesidad: '+event)
    await expect(visitor.getByRole('link',{name:'Ingresar para postularme'})).toBeVisible()
    await expect(visitor.getByText(info)).toHaveCount(0)
    state.public=new URL(visitor.url()).pathname
    await shot(visitor,'11-detalle')
  })
  for (const key of ['luz','sol','rio']) {
    if(state['postulacion-'+key]) continue
    const p=await login(key)
    await step('perfil-'+key, async()=>{
      await p.goto(state.public)
      await expect(p.getByRole('link',{name:'Crear mi perfil'}).first()).toBeVisible()
      if(key==='luz') await shot(p,'12-sin-perfil')
      await link(p,'Crear mi perfil')
      await field(p,'biography').fill('Puedo preparar paquetes y organizar la mesa de donaciones.')
      await field(p,'educationLevel').fill('Formación de ejemplo')
      await field(p,'preferredModality').selectOption('IN_PERSON')
      await click(p,'Guardar perfil')
      await expect(p.getByText('Perfil privado',{exact:true})).toBeVisible()
      if(key==='luz') await shot(p,'13-perfil')
    })
    await step('postulacion-'+key,async()=>{
      await p.goto('/explorar')
      await link(p,'Ver necesidad: '+event)
      await click(p,'Postularme')
      await field(p,'message').fill('Tengo disponibilidad para todo el turno de empaque.')
      if(key==='luz') await shot(p,'14-postulacion')
      await click(p,'Enviar postulación')
      const next = p.getByRole('link',{name:'Ver el estado en Mi actividad'})
      await expect(next).toBeVisible()
      state['actividad-'+key]=await next.getAttribute('href')
      if(key==='luz')await shot(p,'15-enviada')
    })
  }
  await confirmations(owner,visitor)
}
async function confirmations(owner,visitor) {
  const ids=['luz','sol','rio']
  for (const key of ids) {
    await step('aceptar-'+key, async()=>{
      current=owner
      await owner.goto(state.editor+'/postulaciones')
      await owner.getByRole('link',{name:new RegExp(names[key])}).click()
      await expect(owner.getByRole('button',{name:'Aceptar postulación'})).toBeVisible()
      if(key==='luz') await shot(owner,'16-datos-compartidos')
      await click(owner,'Aceptar postulación')
      await expect(owner.getByText(/Aceptaste la postulación/)).toBeVisible()
    })
  }
  for (const key of ids) {
    await step('confirmar-'+key,async()=>{
      const p=await login(key)
      await p.goto(state['actividad-'+key])
      await expect(p.getByText(info)).toHaveCount(0)
      if(key==='rio'){
        await expect(p.getByRole('link',{name:'Ver otras actividades'}).first()).toBeVisible()
        await expect(p.getByRole('button',{name:'Confirmar compromiso'})).toHaveCount(0)
        await expect(p.getByText(/Ahora solo falta que confirmes/)).toHaveCount(0)
        await expect(p.getByText(info)).toHaveCount(0)
        await shot(p,'18-sin-cupo')
      }else{
        await click(p,'Confirmar compromiso')
        await expect(p.getByText(info)).toBeVisible()
        if(key==='luz')await shot(p,'17-confirmacion')
      }
    })
  }
  await step('sin-cupo-publico',async()=>{
    current=visitor
    await visitor.goto(state.public)
    await expect(visitor.getByText('Los cupos de esta actividad están completos.')).toBeVisible()
    await expect(visitor.getByText(info)).toHaveCount(0)
    await shot(visitor,'19-completo')
    await visitor.setViewportSize({width:320,height:720})
    await shot(visitor,'33-completo-estrecho')
  })
  const rio=await login('rio')
  const team=state.orgPath+'/equipo'
  await step('solo-postulante',async()=>{
    await rio.goto(team)
    await expect(rio.getByRole('heading',{name:'Esta sección no está disponible.'})).toBeVisible()
    await shot(rio,'20-sin-permiso')
  })
  await step('vincular',async()=>{
    current=owner
    await owner.goto(team)
    await click(owner,'Añadir integrante')
    await owner.getByLabel('Correo de la persona *',{exact:true}).fill(email('rio'))
    await shot(owner,'21-vincular')
    await click(owner,'Enviar invitación')
    await expect(owner.getByText(/Enviamos la invitación a/)).toBeVisible()
    await expect(owner.getByRole('row').filter({hasText:names.rio})).toHaveCount(0)
    await rio.goto(team)
    await expect(rio.getByRole('heading',{name:'Esta sección no está disponible.'})).toBeVisible()
    await rio.goto('/mis-organizaciones')
    await click(rio,'Aceptar invitación')
    await expect(rio.getByRole('button',{name:'Aceptar invitación'})).toHaveCount(0)
    await owner.reload()
    await expect(owner.getByRole('row').filter({hasText:names.rio})).toContainText('Coordinación')
    await shot(owner,'22-equipo')
  })
  await step('coordinar',async()=>{
    current=rio
    await rio.goto(team)
    await expect(rio.getByText(/Eres parte de la coordinación/)).toBeVisible()
    await expect(rio.getByRole('button',{name:'Añadir integrante'})).toHaveCount(0)
    await shot(rio,'23-coordinacion')
    await rio.goto(state.orgPath+'/editar')
    await expect(rio.getByRole('heading',{name:org,exact:true})).toBeVisible()
    await expect(rio.getByRole('button',{name:'Editar organización'})).toHaveCount(0)
    await rio.goto(state.editor+'/postulaciones')
    await rio.getByRole('link',{name:new RegExp(names.rio)}).click()
    await expect(rio.getByRole('heading',{name:'Detalle de la postulación'})).toBeVisible()
    await shot(rio,'34-propia-postulacion')
    await rio.goto('/admin/pqr')
    await expect(rio.getByText('Esta sección requiere acceso administrativo')).toBeVisible()
  })
  await step('rechazar-invitacion',async()=>{
    const sol=await login('sol')
    await owner.goto(team)
    await click(owner,'Añadir integrante')
    await owner.getByLabel('Correo de la persona *',{exact:true}).fill(email('sol'))
    await click(owner,'Enviar invitación')
    await expect(owner.getByText(/Enviamos la invitación a/)).toBeVisible()
    await sol.goto('/mis-organizaciones')
    await click(sol,'Rechazar invitación')
    await expect(sol.getByText(/Rechazaste la invitación/)).toBeVisible()
    await sol.goto(team)
    await expect(sol.getByRole('heading',{name:'Esta sección no está disponible.'})).toBeVisible()
  })
  await extra()
}
async function extra() {
  const p=await login('luz')
  await step('avisos',async()=>{
    await p.goto('/mi-cuenta/privacidad')
    const toggle=p.getByRole('switch',{name:/Recibir avisos por correo/})
    await expect(toggle).toBeEnabled()
    if (await toggle.isChecked()) {
      await toggle.click()
      await expect(p.getByText('Desactivamos los avisos por correo.')).toBeVisible()
    }
    await expect(toggle).not.toBeChecked()
    await p.locator('details').filter({hasText:'Avisos de oportunidades'}).locator('summary').click()
    await shot(p,'24-avisos')
    await toggle.click()
    await expect(p.getByText('Activamos los avisos por correo.')).toBeVisible()
    await p.reload()
    await expect(toggle).toBeChecked()
    await toggle.click()
    await expect(p.getByText('Desactivamos los avisos por correo.')).toBeVisible()
    await p.reload()
    await expect(toggle).not.toBeChecked()
    await toggle.click()
    await expect(p.getByText('Activamos los avisos por correo.')).toBeVisible()
    await toggle.click()
    await expect(p.getByText('Desactivamos los avisos por correo.')).toBeVisible()
    const history = execFileSync('docker',['compose','exec','-T','db','psql','-U','hila','-At','-c',`
      SELECT previous_enabled, enabled, document_version, actor_id=user_id
      FROM consent_history WHERE user_id=(SELECT id FROM users WHERE email='navidad-luz@example.test')
      AND consent_type='OPPORTUNITY_ALERTS' ORDER BY occurred_at DESC LIMIT 4
    `],{encoding:'utf8'}).trim().split(/\r?\n/)
    assert.deepEqual(history,Array(2).fill(['t|f|qa-navidad-01|t','f|t|qa-navidad-01|t']).flat())
  })
  await step('imagen',async()=>{
    await p.goto('/mi-perfil')
    await p.getByLabel('Elegir foto',{exact:true}).setInputFiles('public/brand/hila-emblema.png')
    await p.getByRole('button',{name:'Guardar imagen',exact:true}).first().click()
    await expect(p.getByText('Imagen guardada.',{exact:true})).toBeVisible({timeout:15000})
    await p.reload()
    const photo=p.locator('main img[src*="profile-images"]').first()
    await expect(photo).toBeVisible()
    await expect.poll(()=>photo.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0)
    await shot(p,'25-imagen')
    await click(p,'Eliminar')
    await expect(p.getByText('Imagen eliminada.',{exact:true})).toBeVisible()
  })
  await step('consulta',async()=>{
    const guest=await page('pqr')
    await guest.goto('/pqr')
    await guest.getByLabel('Tipo de solicitud').selectOption('DATA_QUERY')
    await guest.getByLabel('Correo de respuesta').fill(email('luz'))
    await guest.getByLabel('¿Qué necesitas?').fill('¿Qué información de mi perfil recibe la organización que coordina la jornada de Navidad?')
    await guest.getByRole('checkbox',{name:/Autorizo/}).check()
    await click(guest,'Enviar solicitud')
    await expect(guest.getByRole('heading',{name:'Recibimos tu solicitud'})).toBeVisible()
    state.ticket=await guest.locator('.support-result strong').innerText()
    await shot(guest,'26-solicitud')
  })
  const guest=await page('pqr')
  await step('seguimiento',async()=>{
    await guest.goto(await mailLink(guest,'luz','pqr/seguimiento'))
    await expect(guest.getByText('Recibida',{exact:true})).toBeVisible()
    await expect(guest).not.toHaveURL(/token=/)
    await shot(guest,'27-seguimiento')
    await guest.reload()
    await shot(guest,'28-recarga')
  })
  await step('responder',async()=>{
    const admin=await login('admin')
    await admin.goto('/admin/pqr')
    const ticket=admin.locator('.card').filter({hasText:state.ticket})
    await ticket.locator('summary').click()
    await ticket.getByLabel('Acción').selectOption('close')
    await ticket.getByLabel('Respuesta',{exact:true}).fill('La coordinación puede consultar tu presentación, formación, habilidades, disponibilidad, zonas y recursos durante la postulación activa.')
    await shot(admin,'29-respuesta')
    await ticket.getByRole('button',{name:'Enviar respuesta y cerrar'}).click()
    await expect(admin.getByRole('status')).toContainText('Guardamos la respuesta')
  })
  await step('resultado-pqr',async()=>{
    current=guest
    await expect.poll(async()=>(await (await guest.request.get(mail+'/api/v1/search?query='+encodeURIComponent('to:'+email('luz')))).json()).messages.some(m=>m.Subject?.includes('tiene una actualización')),{timeout:18000}).toBe(true)
    await guest.goto(await mailLink(guest,'luz','pqr/seguimiento'))
    await expect(guest.getByText(/La coordinación puede consultar/)).toBeVisible()
    await shot(guest,'30-cierre')
  })
}
try { await run() } catch(e) {
  if(current) await shot(current,'error').catch(()=>{})
  console.error(e.message.replace(/#token=[^\s]+/g,'#…').slice(0,650))
  if(e.stdout) console.error(e.stdout.toString().slice(-850))
  process.exitCode=1
} finally {await browser.close()}
