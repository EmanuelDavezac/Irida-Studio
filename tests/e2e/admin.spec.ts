import { test, expect } from '@playwright/test'

test.describe('Panel Admin - Acceso', () => {
  test('redirige a /login si no está autenticado', async ({ page }) => {
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/login/)
  })

  test('redirige a /login al intentar acceder a pedidos sin auth', async ({ page }) => {
    await page.goto('/admin/pedidos')
    await expect(page).toHaveURL(/\/login/)
  })

  test('redirige a /login al intentar acceder a reseñas sin auth', async ({ page }) => {
    await page.goto('/admin/resenas')
    await expect(page).toHaveURL(/\/login/)
  })

  test('formulario de login visible en /login', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('input[type="email"], input[name="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
  })
})
