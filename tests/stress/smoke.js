/**
 * Smoke test — 1 usuario, 30 segundos.
 * Corre antes de cada deploy para verificar que los endpoints responden.
 * Uso: k6 run tests/stress/smoke.js
 */
import http from 'k6/http'
import { check, sleep } from 'k6'

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000'

export const options = {
  vus: 1,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(99)<3000'],
    http_req_failed:   ['rate<0.01'],
  },
}

export default function () {
  const endpoints = [
    { url: `${BASE_URL}/`,                         name: 'home'     },
    { url: `${BASE_URL}/tienda`,                   name: 'tienda'   },
    { url: `${BASE_URL}/producto/llavero`,         name: 'producto' },
    { url: `${BASE_URL}/checkout`,                 name: 'checkout' },
    { url: `${BASE_URL}/api/reviews?slug=llavero`, name: 'reviews'  },
  ]

  for (const ep of endpoints) {
    const res = http.get(ep.url)
    check(res, { [`${ep.name} status 200`]: (r) => r.status === 200 })
    sleep(0.5)
  }
}
