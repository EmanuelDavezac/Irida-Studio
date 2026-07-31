# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: checkout.spec.ts >> Flujo de Checkout >> checkout completo — flujo envío hasta botón de pago
- Location: tests\e2e\checkout.spec.ts:9:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('button:has-text("Pagar con MercadoPago")')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('button:has-text("Pagar con MercadoPago")')

```

```yaml
- banner:
  - button "Abrir menú":
    - img
  - link "Irida Studio":
    - /url: /
    - img "Irida Studio"
  - button "Abrir carrito":
    - img
    - text: "1"
- main:
  - text: ✓ Entrega ✓ Datos ✓ Envío 4 Resumen
  - heading "Revisá tu pedido." [level=1]:
    - text: Revisá tu
    - emphasis: pedido.
  - paragraph: Está casi listo para volar.
  - text: 1 pieza
  - img "Llavero Identificador"
  - text: Llavero Identificador ×1 $ 3.799 Envío a San Martín 123 3080 · Esperanza, Santa Fe
  - button "cambiar"
  - text: Método Envío local 24-48 hs
  - button "cambiar"
  - text: Subtotal $ 3.799 Envío $ 2.000 Total $ 5.799
  - button "Pagar con Mercado Pago":
    - text: Pagar con
    - img "Mercado Pago"
  - text: o
  - link "Enviar pedido por WhatsApp":
    - /url: https://wa.me/5493496567541?text=Hola!%20Quiero%20hacer%20un%20pedido%3A%0A%E2%80%A2%20Llavero%20Identificador%20%C3%971%20%3D%20%24%C2%A03.799%0ASubtotal%3A%20%24%C2%A03.799%0AEnv%C3%ADo%3A%20%24%C2%A02.000%0ATotal%3A%20%24%C2%A05.799%0A%0AEnv%C3%ADo%20a%3A%20San%20Mart%C3%ADn%20123%2C%203080%20Esperanza%2C%20SF%0ANombre%3A%20Test%20Usuario%0ATel%3A%203496123456
    - img
    - text: Enviar pedido por WhatsApp
  - paragraph: Coordinamos pago y envío directo por chat
  - paragraph: Pago protegido · Tus datos no se comparten
  - button "← Volver"
- contentinfo:
  - img "Irida Studio"
  - paragraph: Tus diseños echos realidad.
  - paragraph: Tienda
  - list:
    - listitem:
      - link "Catálogo":
        - /url: /tienda
    - listitem:
      - link "Novedades":
        - /url: /tienda
    - listitem:
      - link "Personalizados":
        - /url: /contacto
  - paragraph: Contacto
  - list:
    - listitem:
      - link "WhatsApp":
        - /url: https://wa.me/5493496567541
        - img
        - text: WhatsApp
    - listitem:
      - link "Instagram":
        - /url: https://instagram.com/irida_studio1
        - img
        - text: Instagram
    - listitem: gimerohrmann223@gmail.com
  - text: © 2026 IRIDA · Diseñado con amor
- alert: Checkout | Irida Studio
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | 
  3  | test.describe('Flujo de Checkout', () => {
  4  |   test('página de checkout carga correctamente', async ({ page }) => {
  5  |     await page.goto('/checkout')
  6  |     await expect(page).not.toHaveURL(/\/error/)
  7  |   })
  8  | 
  9  |   test('checkout completo — flujo envío hasta botón de pago', async ({ page }) => {
  10 |     // Agregar producto desde la tienda
  11 |     await page.goto('/tienda')
  12 |     await page.locator('a[href^="/producto"]').first().click()
  13 |     await page.waitForURL(/\/producto\//)
  14 | 
  15 |     // Agregar producto — el sidebar se abre solo
  16 |     await page.locator('button').filter({ hasText: /agregar/i }).first().click()
  17 |     await page.waitForTimeout(500)
  18 | 
  19 |     // Navegar al checkout desde el sidebar (preserva el estado de Zustand)
  20 |     await page.locator('a[href="/checkout"], a:has-text("checkout")').first().click()
  21 |     await page.waitForURL(/\/checkout/)
  22 |     await page.waitForLoadState('networkidle')
  23 | 
  24 |     // Paso 1: seleccionar envío a domicilio
  25 |     await expect(page.locator('text=Envío a domicilio')).toBeVisible({ timeout: 10000 })
  26 |     await page.locator('text=Envío a domicilio').click()
  27 |     await page.locator('button:has-text("Continuar")').click()
  28 | 
  29 |     // Paso 2: datos personales
  30 |     await expect(page.locator('input[name="email"], input[type="email"]').first()).toBeVisible({ timeout: 5000 })
  31 |     await page.locator('input[name="email"], input[type="email"]').first().fill('test@ejemplo.com')
  32 |     await page.locator('input[name="nombre"], input[placeholder*="Nombre"]').first().fill('Test')
  33 |     await page.locator('input[name="apellido"], input[placeholder*="Apellido"]').first().fill('Usuario')
  34 |     await page.locator('input[name="telefono"], input[placeholder*="elé"]').first().fill('3496123456')
  35 |     await page.locator('button:has-text("Continuar al envío"), button:has-text("Revisar pedido")').first().click()
  36 | 
  37 |     // Paso 3: dirección
  38 |     await expect(page.locator('input[name="calle"]')).toBeVisible({ timeout: 5000 })
  39 |     await page.locator('input[name="calle"]').fill('San Martín 123')
  40 |     await page.locator('input[name="cp"]').fill('3080')
  41 |     await page.locator('button:has-text("Revisar pedido")').click()
  42 | 
  43 |     // Paso 4: resumen — botón de pago
  44 |     await expect(
  45 |       page.locator('button:has-text("Pagar con MercadoPago")')
> 46 |     ).toBeVisible({ timeout: 5000 })
     |       ^ Error: expect(locator).toBeVisible() failed
  47 |   })
  48 | })
  49 | 
```