import { test, expect } from '@playwright/test'

test('shows a full-activity state without asking an accepted volunteer to confirm', async ({ page }) => {
  const needId = 'need-capacity'
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname
    if (path === '/api/v1/me') return route.fulfill({ json: { id: 'volunteer-1', displayName: 'Ana Ríos', email: 'ana@example.test', roles: ['USER'], status: 'ACTIVE', volunteerProfileExists: true } })
    if (path === `/api/v1/needs/${needId}`) return route.fulfill({ json: {
      id: needId, title: 'Acompañamiento comunitario', summary: 'Apoyo local', description: 'Acompaña a la comunidad.', expectedOutcome: 'Encuentro realizado.',
      status: 'PUBLISHED', startsAt: '2030-05-20T15:00:00Z', endsAt: '2030-05-20T17:00:00Z', slotsRequired: 1, slotsAvailable: 0,
      modality: 'IN_PERSON', riskLevel: 'LOW', skills: [], resources: [], conditions: null, territoryId: null,
      organization: { id: 'org-1', name: 'Colectivo Hila', organizationType: 'COLLECTIVE' },
    } })
    if (path === '/api/v1/me/applications') return route.fulfill({ json: { items: [{ id: 'application-1', needId, status: 'ACCEPTED', commitmentStatus: 'NOT_CONFIRMED', decisionReason: null }], totalPages: 1 } })
    if (path.startsWith('/api/v1/catalogs/territories')) return route.fulfill({ json: { items: [], totalPages: 0, totalElements: 0 } })
    if (path === '/api/v1/organizations/org-1/public-profile') return route.fulfill({ status: 404, json: { code: 'NOT_FOUND', message: 'No disponible', fieldErrors: [], traceId: '' } })
    return route.fulfill({ status: 404, json: { code: 'NOT_FOUND', message: `Unexpected request: ${path}`, fieldErrors: [], traceId: '' } })
  })

  await page.goto(`/explorar/${needId}`)
  await expect(page.getByRole('heading', { name: 'Acompañamiento comunitario' })).toBeVisible()
  await expect(page.getByText('No quedan cupos disponibles para confirmar tu compromiso.')).toBeVisible()
  await expect(page.getByRole('button', { name: /confirmar compromiso/i })).toHaveCount(0)
})

test('counts only actionable confirmations and reports accepted applications blocked by full capacity', async ({ page }) => {
  const makeNeed = (id: string, slotsAvailable: number) => ({
    id, title: id === 'need-full' ? 'Actividad completa' : 'Actividad con cupo', summary: 'Apoyo local', description: 'Acompaña a la comunidad.', expectedOutcome: 'Encuentro realizado.',
    status: 'PUBLISHED', startsAt: '2030-05-20T15:00:00Z', endsAt: '2030-05-20T17:00:00Z', slotsRequired: 1, slotsAvailable,
    modality: 'IN_PERSON', riskLevel: 'LOW', skills: [], resources: [], conditions: null, territoryId: null,
    organization: { id: 'org-1', name: 'Colectivo Hila', organizationType: 'COLLECTIVE' },
  })
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname
    if (path === '/api/v1/me') return route.fulfill({ json: { id: 'volunteer-1', displayName: 'Ana Ríos', email: 'ana@example.test', roles: ['USER'], status: 'ACTIVE', volunteerProfileExists: true } })
    if (path === '/api/v1/me/applications') return route.fulfill({ json: { items: [
      { id: 'application-full', needId: 'need-full', status: 'ACCEPTED', commitmentStatus: 'NOT_CONFIRMED', decisionReason: null },
      { id: 'application-open', needId: 'need-open', status: 'ACCEPTED', commitmentStatus: 'NOT_CONFIRMED', decisionReason: null },
    ], totalPages: 1 } })
    if (path === '/api/v1/needs/need-full') return route.fulfill({ json: makeNeed('need-full', 0) })
    if (path === '/api/v1/needs/need-open') return route.fulfill({ json: makeNeed('need-open', 1) })
    if (path.startsWith('/api/v1/catalogs/territories')) return route.fulfill({ json: { items: [], totalPages: 0, totalElements: 0 } })
    return route.fulfill({ status: 404, json: { code: 'NOT_FOUND', message: `Unexpected request: ${path}`, fieldErrors: [], traceId: '' } })
  })

  await page.goto('/actividad')
  await expect(page.getByRole('heading', { name: 'Tu postulación fue aceptada', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Tu postulación fue aceptada, pero no hay cupo disponible' })).toBeVisible()
  await expect(page.getByText('No necesitas confirmar mientras la actividad esté completa.')).toBeVisible()
})
