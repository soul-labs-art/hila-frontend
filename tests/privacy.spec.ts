import { test, expect } from '@playwright/test'
import { choose, login, mailLink, password, register } from './accounts-fixtures'

test('PQR sin sesión, enlace privado y respuesta de administración', async ({ page, browser }, info) => {
  const email = `pqr-${Date.now()}@example.test`
  await page.goto('/')
  await page.getByRole('link', { name: 'Ayuda y PQR' }).click()
  await expect(page.getByText('Política de tratamiento de datos')).toBeVisible()
  for (const width of [1366, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: info.outputPath('pqr-' + width + '.png'), fullPage: true })
  }
  await page.getByRole('button', { name: 'Enviar solicitud' }).click()
  await expect(page.getByText('Elige una opción.', { exact: true })).toBeVisible()
  await choose(page, 'Tipo de solicitud', 'Consulta sobre mis datos')
  await page.getByLabel('Correo de respuesta').fill(email)
  await page.getByLabel('¿Qué necesitas?').fill('¿Dónde puedo revisar los datos de mi perfil?')
  await page.getByRole('checkbox', { name: /Autorizo/ }).check()
  await page.getByRole('button', { name: 'Enviar solicitud' }).click()
  await expect(page.getByRole('heading', { name: 'Recibimos tu solicitud' })).toBeVisible()
  const id = await page.locator('.support-result strong').innerText()
  const first = await mailLink(page.request, email, 'pqr/seguimiento')
  await page.goto(first)
  await expect(page.getByText('Recibida', { exact: true })).toBeVisible()
  await expect(page).not.toHaveURL(/token=/)
  await expect(page.locator('main')).toContainText(id)
  await expect(page.locator('main')).not.toContainText(email)
  if (process.env.E2E_ADMIN_EMAIL && process.env.E2E_ADMIN_PASSWORD) {
    const admin = await browser.newPage()
    await login(admin, process.env.E2E_ADMIN_EMAIL, process.env.E2E_ADMIN_PASSWORD)
    await admin.goto('/admin/pqr')
    const ticket = admin.locator('.card').filter({ hasText: id })
    await ticket.locator('summary').click()
    await choose(ticket, 'Acción', 'Responder y cerrar')
    await ticket.getByLabel('Respuesta', { exact: true }).fill('Entra en Mi perfil desde el menú de tu cuenta.')
    await admin.screenshot({ path: info.outputPath('admin.png'), fullPage: true })
    await ticket.getByRole('button', { name: 'Enviar respuesta y cerrar' }).click()
    await expect(admin.getByRole('status')).toContainText('Guardamos la respuesta')
    await expect.poll(async () => mailLink(page.request, email, 'pqr/seguimiento'), { timeout: 20000 }).not.toBe(first)
    await page.goto(await mailLink(page.request, email, 'pqr/seguimiento'))
    await expect(page.getByText('Entra en Mi perfil desde el menú de tu cuenta.')).toBeVisible()
    await admin.close()
  }
})

test('eliminar una cuenta de prueba exige confirmación y cierra ambas sesiones', async ({ page, browser }, info) => {
  const email = `borrar-${Date.now()}@example.test`
  await register(page, email, 'Cuenta temporal')
  await login(page, email)
  for (const name of ['Colectivo individual', 'Otra organización propia']) {
    await page.goto('/organizaciones/nueva')
    await page.getByLabel('Nombre de la organización').fill(name)
    await page.locator('label', { hasText: 'Colectivo comunitario' }).click()
    await page.getByLabel('Presentación de la organización').fill('Actividades comunitarias de prueba.')
    await page.getByLabel('Trayectoria y referencias del colectivo').fill('Contexto privado de revisión.')
    await page.getByRole('button', { name: 'Registrar y solicitar revisión' }).click()
    await expect(page.getByRole('button', { name: 'Eliminar organización' })).toBeVisible()
    if (name === 'Colectivo individual') {
      await page.getByRole('button', { name: 'Eliminar organización' }).click()
      await page.getByLabel('Contraseña actual', { exact: true }).fill(password)
      await page.getByRole('checkbox', { name: /irreversible/ }).check()
      await page.getByRole('button', { name: 'Eliminar definitivamente' }).click()
      await expect(page.getByText('Eliminamos la organización. Tu cuenta sigue activa.')).toBeVisible()
    }
  }
  const another = await browser.newPage()
  await login(another, email)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/mi-cuenta/privacidad')
  await page.getByRole('button', { name: 'Eliminar mi cuenta' }).click()
  await page.getByRole('checkbox', { name: /También quiero eliminar/ }).check()
  await page.getByLabel('Contraseña actual', { exact: true }).fill('incorrecta')
  await page.getByRole('checkbox', { name: /irreversible/ }).check()
  await page.getByRole('button', { name: 'Eliminar definitivamente' }).click()
  await expect(page.getByRole('alert')).toContainText('Comprueba tu contraseña')
  await page.screenshot({ path: info.outputPath('eliminar.png'), fullPage: true })
  await page.getByLabel('Contraseña actual', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Eliminar definitivamente' }).click()
  await expect(page.getByRole('status')).toContainText('Eliminamos tu cuenta')
  await another.reload()
  await expect(another).toHaveURL(/ingresar/)
  await another.close()
})
