import { test, expect } from '@playwright/test'

test('el guayacán cambia de etapa según el total verificado y conserva la elección', async ({ page }) => {
  let count = 0, color: string | null = null
  await page.route('**/api/v1/**', async route => {
    const request = route.request(), path = new URL(request.url()).pathname
    if (path === '/api/v1/me') return route.fulfill({ json: { id: 'tree-user', displayName: 'Ana', roles: ['USER'], volunteerProfileExists: false } })
    if (path === '/api/v1/auth/csrf') return route.fulfill({ json: { token: 'test' } })
    if (path === '/api/v1/me/contribution-tree') {
      if (request.method() === 'PUT') {
        expect(request.postDataJSON()).toEqual({ color: 'PINK' })
        color = request.postDataJSON().color
      }
      return route.fulfill({ json: { color, count } })
    }
    return route.fulfill({ json: { items: [], count: 0 } })
  })
  for (const [total, stage] of [[0, 'semilla'], [1, 'brote'], [3, 'retono'], [5, 'arbolito'], [10, 'bonsai'], [19, 'bonsai'], [20, 'floracion'], [50, 'frutos'], [100, 'comunidad'], [101, 'comunidad']] as const) {
    count = total
    await page.goto('/mi-cuenta')
    const art = page.locator('#arbol .tree-art')
    await expect(art).toHaveAttribute('src', '/brand/guayacan/' + stage + (count > 20 ? '-rosado' : '') + '.webp')
    if (count === 20) {
      await page.getByRole('button', { name: 'Rosado' }).click()
      await expect(art).toHaveAttribute('src', '/brand/guayacan/floracion-rosado.webp')
      await expect(page.locator('#arbol')).toContainText('20 participaciones verificadas')
    }
    await expect.poll(() => art.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    await expect(page.locator('#arbol progress')).toHaveCount(count >= 100 ? 0 : 1)
  }
})
