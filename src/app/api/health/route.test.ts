import { describe, expect, it } from 'vitest'
import { GET } from './route'

describe('GET /api/health', () => {
	it('répond 200 « ok », sans cache et sans rien révéler', async () => {
		const reponse = GET()
		expect(reponse.status).toBe(200)
		expect(reponse.headers.get('cache-control')).toBe('no-store')
		expect(await reponse.json()).toEqual({ status: 'ok' })
	})
})
