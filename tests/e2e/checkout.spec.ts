import { test, expect } from '@playwright/test'

test.describe('Flujo de Checkout', () => {
  test('página de checkout carga correctamente', async ({ page }) => {
    await page.goto('/checkout')
    await expect(page).not.toHaveURL(/\/error/)
  })

  test('checkout completo — flujo envío hasta botón de pago', async ({ page }) => {
    // Agregar producto desde la tienda
    await page.goto('/tienda')
    await page.locator('a[href^="/producto"]').first().click()
    await page.waitForURL(/\/producto\//)

    // Agregar producto — el sidebar se abre solo
    await page.locator('button').filter({ hasText: /agregar/i }).first().click()
    await page.waitForTimeout(500)

    // Navegar al checkout desde el sidebar (preserva el estado de Zustand)
    await page.locator('a[href="/checkout"], a:has-text("checkout")').first().click()
    await page.waitForURL(/\/checkout/)
    await page.waitForLoadState('networkidle')

    // Paso 1: seleccionar envío a domicilio
    await expect(page.locator('text=Envío a domicilio')).toBeVisible({ timeout: 10000 })
    await page.locator('text=Envío a domicilio').click()
    await page.locator('button:has-text("Continuar")').click()

    // Paso 2: datos personales
    await expect(page.locator('input[name="email"], input[type="email"]').first()).toBeVisible({ timeout: 5000 })
    await page.locator('input[name="email"], input[type="email"]').first().fill('test@ejemplo.com')
    await page.locator('input[name="nombre"], input[placeholder*="Nombre"]').first().fill('Test')
    await page.locator('input[name="apellido"], input[placeholder*="Apellido"]').first().fill('Usuario')
    await page.locator('input[name="telefono"], input[placeholder*="elé"]').first().fill('3496123456')
    await page.locator('button:has-text("Continuar al envío"), button:has-text("Revisar pedido")').first().click()

    // Paso 3: dirección
    await expect(page.locator('input[name="calle"]')).toBeVisible({ timeout: 5000 })
    await page.locator('input[name="calle"]').fill('San Martín 123')
    await page.locator('input[name="cp"]').fill('3080')
    await page.locator('button:has-text("Revisar pedido")').click()

    // Paso 4: resumen — botón de pago
    await expect(
      page.locator('button:has-text("Pagar con MercadoPago")')
    ).toBeVisible({ timeout: 5000 })
  })
})
