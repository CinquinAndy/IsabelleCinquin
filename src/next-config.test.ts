import { describe, expect, it } from 'vitest'
import config from '../next.config.mjs'

describe('next.config.mjs', () => {
	it('pose les en-têtes de sécurité sur toutes les routes, sans annoncer Next ni Payload', async () => {
		expect(config.poweredByHeader).toBe(false)
		const regles = (await config.headers?.()) ?? []
		const partout = regles.find(regle => regle.source === '/(.*)')
		const enTetes = Object.fromEntries((partout?.headers ?? []).map(({ key, value }) => [key, value]))
		expect(enTetes).toEqual({
			'X-Content-Type-Options': 'nosniff',
			'Referrer-Policy': 'strict-origin-when-cross-origin',
			'Strict-Transport-Security': 'max-age=31536000',
			'X-Frame-Options': 'SAMEORIGIN',
			'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
		})
		expect(regles.flatMap(regle => regle.headers.map(({ key }) => key.toLowerCase()))).not.toContain('x-powered-by')
	})
})
