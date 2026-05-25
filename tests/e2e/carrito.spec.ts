import { test, expect } from '@playwright/test'

test.describe('Carrito y Cupones', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tienda')
  })

  test('agrega producto al carrito y abre el sidebar', async ({ page }) => {
    const firstProduct = page.locator('a[href^="/producto"]').first()
    await firstProduct.click()
    await page.waitForURL(/\/producto\//)

    const addBtn = page.locator('button:has-text("Agregar"), button:has-text("agregar")').first()
    await addBtn.click()

    await expect(page.locator('[data-testid="cart-sidebar"], aside')).toBeVisible({ timeout: 3000 })
  })

  test('cupón inválido muestra error', async ({ page }) => {
    // Agregar producto primero
    const firstProduct = page.locator('a[href^="/producto"]').first()
    await firstProduct.click()
    await page.waitForURL(/\/producto\//)
    await page.locator('button:has-text("Agregar"), button:has-text("agregar")').first().click()
    await page.waitForTimeout(500)

    // Ingresar cupón falso
    const couponInput = page.locator('input[placeholder*="descuento"], input[placeholder*="Código"]')
    await couponInput.fill('CUPONFAKE123')
    await page.locator('button:has-text("Aplicar")').click()

    await expect(page.locator('text=Cupón inválido')).toBeVisible({ timeout: 3000 })
  })

  test('carrito vacío no muestra botón de checkout', async ({ page }) => {
    // Abrir carrito desde header
    const cartBtn = page.locator('[aria-label*="carrito"], button:has-text("carrito")').first()
    if (await cartBtn.isVisible()) {
      await cartBtn.click()
      await expect(page.locator('text=Finalizar compra, text=checkout')).not.toBeVisible()
    }
  })
})
