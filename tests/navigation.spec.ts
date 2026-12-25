import { expect, test, type Page } from '@playwright/test'
import { login, password, register } from './accounts-fixtures'

test('Desde el ingreso se vuelve a Inicio y el catálogo sigue siendo público', async ({ page }) => {
  for (const width of [390, 1366]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/ingresar')
    const nav = page.getByRole('navigation', { name: 'Navegación principal' })
    await nav.getByRole('link', { name: 'Inicio', exact: true }).click()
    await expect(page).toHaveURL('/')
    await page.getByRole('link', { name: 'Explorar oportunidades', exact: true }).first().click()
    await expect(page).toHaveURL('/explorar')
    await expect(page.getByRole('heading', { name: 'Oportunidades en tu territorio' })).toBeVisible()
  }
  await page.goto('/admin/pqr')
  await expect(page).toHaveURL(/\/ingresar\?returnTo=%2Fadmin%2Fpqr$/)
  expect((await page.request.get('/api/v1/admin/users')).status()).toBe(401)
})

async function changeTeam(page: Page, path: string, method: 'POST' | 'PATCH', data: object) {
  const csrf = await (await page.request.get('/api/v1/auth/csrf')).json()
  const response = await page.request.fetch('/api/v1' + path, {
    method, data, headers: { [csrf.headerName]: csrf.token },
  })
  await expect(response).toBeOK()
}

test('El rol vale solo para el equipo activo y se comprueba al volver por URL', async ({ page, browser }) => {
  const stamp = Date.now(), email = `miembro-${stamp}@example.test`, ownerEmail = `responsable-${stamp}@example.test`
  const owner = await browser.newPage()
  try {
    await register(page, email, 'Integrante de prueba')
    await page.goto('/mi-cuenta/privacidad')
    await expect(page).toHaveURL(/\/ingresar\?returnTo=/)
    await login(page, email, password, '/mi-cuenta/privacidad')
    const user = await (await page.request.get('/api/v1/me')).json()
    await page.goto('/admin/pqr')
    await expect(page.getByRole('heading', { name: 'Esta sección requiere acceso administrativo' })).toBeVisible()
    expect((await page.request.get('/api/v1/admin/users')).status()).toBe(403)
    await page.goto('/ingresar?returnTo=%2F%2Fexample.test')
    await expect(page).toHaveURL('/mi-cuenta')

    await register(owner, ownerEmail, 'Responsable de prueba')
    await login(owner, ownerEmail)
    await owner.goto('/organizaciones/nueva')
    await owner.getByLabel('Nombre de la organización').fill('Grupo de prueba')
    await owner.locator('label', { hasText: 'Colectivo comunitario' }).click()
    await owner.getByLabel('Presentación de la organización').fill('Actividades comunitarias de prueba.')
    await owner.getByLabel('Trayectoria y referencias del colectivo').fill('Prueba de permisos.')
    await owner.getByRole('button', { name: 'Registrar y solicitar revisión' }).click()
    await expect(owner.getByRole('button', { name: 'Editar organización' })).toBeVisible()
    const id = new URL(owner.url()).pathname.split('/')[2], team = `/organizations/${id}/memberships`
    await page.goto(owner.url())
    const unavailable = page.getByRole('heading', { name: 'Esta sección no está disponible.' })
    await expect(unavailable).toBeVisible()
    await changeTeam(owner, team, 'POST', { email, role: 'ORG_COORDINATOR' })
    await page.reload()
    await expect(unavailable).toBeVisible()
    await page.goto('/mis-organizaciones')
    await page.getByRole('button', { name: 'Aceptar invitación' }).click()
    await expect(page.getByText(/Ahora formas parte de/)).toBeVisible()
    await page.goto(owner.url())
    await expect(page.getByRole('heading', { name: 'Grupo de prueba', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Editar organización' })).toHaveCount(0)
    await page.goto(`/organizaciones/${id}/equipo`)
    await expect(page.getByText(/Eres parte de la coordinación/)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Añadir integrante' })).toHaveCount(0)
    await changeTeam(owner, team + '/' + user.id, 'PATCH', { role: 'ORG_COORDINATOR', status: 'REVOKED' })
    await page.reload()
    await expect(unavailable).toBeVisible()
    expect((await page.request.get('/api/v1' + team)).status()).toBe(404)
  } finally { await owner.close() }
})
