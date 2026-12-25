import { expect, test } from '@playwright/test'

const policies = [
  { type: 'DATA_PROCESSING', version: 'test-legal', title: 'Política de tratamiento de datos', publishedAt: '2026-12-25T12:00:00Z', content: 'Texto inicial.\n\n## Qué datos usamos\n\n- Tu cuenta.\n- Tu perfil.' },
  { type: 'OPPORTUNITY_ALERTS', version: 'test-legal', title: 'Avisos de oportunidades', publishedAt: '2026-12-25T12:00:00Z', content: 'Texto de avisos.' },
]

test.beforeEach(async ({ page }) => {
  await page.route('**/api/v1/**', route => route.fulfill({ status: 401, json: { code: 'UNAUTHENTICATED', message: 'Ingresa para continuar.' } }))
  await page.route('**/api/v1/policies/current', route => route.fulfill({ json: policies }))
})

test('muestra las políticas con formato y los enlaces al código', async ({ page }) => {
  await page.goto('/legal')
  await expect(page.getByRole('heading', { level: 1, name: 'Legal y documentación' })).toBeVisible()
  await expect(page.getByText('Hila está en fase de pruebas.')).toBeVisible()
  await expect(page.getByRole('heading', { level: 3, name: 'Qué datos usamos' })).toBeVisible()
  await expect(page.locator('#datos li')).toHaveText(['Tu cuenta.', 'Tu perfil.'])
  await expect(page.locator('#avisos')).toContainText('Texto de avisos.')
  await expect(page.getByRole('link', { name: 'Código de la página' })).toHaveAttribute('href', 'https://github.com/soul-labs-art/hila-frontend')
})

test('el registro enlaza la política sin mostrar su texto ni perder el formulario', async ({ page, context }) => {
  await page.goto('/registro')
  await page.getByLabel('Tu nombre').fill('Ana')
  await expect(page.getByText('Texto inicial.')).toHaveCount(0)
  const consent = page.getByRole('checkbox', { name: /He leído la política/ })
  const opened = context.waitForEvent('page')
  await page.getByRole('link', { name: /política de tratamiento de datos/ }).click()
  const legal = await opened
  await expect(legal).toHaveURL(/\/legal#datos$/)
  await legal.close()
  await expect(consent).not.toBeChecked()
  await expect(page.getByLabel('Tu nombre')).toHaveValue('Ana')
})

test('los pies de página llevan a la sección legal', async ({ page }) => {
  for (const path of ['/', '/pqr']) {
    await page.goto(path)
    await page.getByRole('contentinfo').getByRole('link', { name: 'Legal' }).click()
    await expect(page).toHaveURL(/\/legal$/)
  }
})
