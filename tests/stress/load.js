import http from 'k6/http'
import { check, sleep } from 'k6'
import { Trend, Rate } from 'k6/metrics'

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000'

// Métricas custom
const checkoutDuration = new Trend('checkout_duration')
const errorRate = new Rate('error_rate')

// ── Escenarios de carga ──────────────────────────────────────────────────────
// smoke:   1 usuario — verifica que todo funciona
// load:    rampa hasta 50 usuarios — carga normal
// stress:  rampa hasta 200 usuarios — punto de quiebre
// spike:   pico repentino de 100 usuarios
export const options = {
  scenarios: {
    smoke: {
      executor: 'constant-vus',
      vus: 1,
      duration: '10s',
      tags: { scenario: 'smoke' },
    },
    load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 20 },   // sube a 20 usuarios en 30s
        { duration: '1m',  target: 50 },   // mantiene 50 por 1 minuto
        { duration: '30s', target: 0 },    // baja a 0
      ],
      startTime: '10s',
      tags: { scenario: 'load' },
    },
    stress: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 50  },
        { duration: '1m',  target: 100 },
        { duration: '30s', target: 200 },  // punto de quiebre
        { duration: '30s', target: 0   },
      ],
      startTime: '3m',
      tags: { scenario: 'stress' },
    },
    spike: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '5s',  target: 100 }, // pico repentino
        { duration: '30s', target: 100 },
        { duration: '5s',  target: 0   },
      ],
      startTime: '6m',
      tags: { scenario: 'spike' },
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<2000'],  // 95% de requests < 2s
    http_req_failed:   ['rate<0.05'],   // menos del 5% de errores
    error_rate:        ['rate<0.05'],
    checkout_duration: ['p(95)<3000'],  // checkout < 3s en p95
  },
}

// ── Páginas que simula cada usuario ─────────────────────────────────────────
export default function () {
  const headers = { 'Content-Type': 'application/json' }

  // 1. Home
  let res = http.get(`${BASE_URL}/`)
  check(res, { 'home 200': (r) => r.status === 200 })
  errorRate.add(res.status !== 200)
  sleep(1)

  // 2. Tienda
  res = http.get(`${BASE_URL}/tienda`)
  check(res, { 'tienda 200': (r) => r.status === 200 })
  errorRate.add(res.status !== 200)
  sleep(0.5)

  // 3. Producto (el más visitado)
  res = http.get(`${BASE_URL}/producto/llavero`)
  check(res, { 'producto 200': (r) => r.status === 200 })
  errorRate.add(res.status !== 200)
  sleep(1)

  // 4. API reseñas
  res = http.get(`${BASE_URL}/api/reviews?slug=llavero`)
  check(res, { 'reviews 200': (r) => r.status === 200 })
  errorRate.add(res.status !== 200)
  sleep(0.5)

  // 5. Validar cupón (endpoint nuevo)
  const couponStart = Date.now()
  res = http.post(
    `${BASE_URL}/api/coupons/validate`,
    JSON.stringify({ code: 'IRIDA10', subtotal: 5000 }),
    { headers }
  )
  checkoutDuration.add(Date.now() - couponStart)
  // 404 es respuesta válida (cupón no existe en test DB)
  check(res, { 'coupon responde': (r) => r.status === 200 || r.status === 404 })
  sleep(0.5)

  // 6. Checkout page
  const checkoutStart = Date.now()
  res = http.get(`${BASE_URL}/checkout`)
  checkoutDuration.add(Date.now() - checkoutStart)
  check(res, { 'checkout 200': (r) => r.status === 200 })
  errorRate.add(res.status !== 200)
  sleep(1)
}
