import { expect, test } from '@playwright/test'

// Les en-têtes de sécurité de next.config.mjs arrivent bien jusqu'au navigateur, sur le site comme sur
// l'administration et l'API, et rien n'annonce Next ni Payload.

for (const route of ['/', '/blog', '/admin/login', '/api/users/me', '/robots.txt']) {
	test(`en-têtes de sécurité de ${route}`, async ({ request }) => {
		const reponse = await request.get(route)
		expect(reponse.status()).toBe(200)
		const enTetes = reponse.headers()
		expect(enTetes['strict-transport-security']).toBe('max-age=31536000')
		expect(enTetes['x-frame-options']).toBe('SAMEORIGIN')
		expect(enTetes['x-content-type-options']).toBe('nosniff')
		expect(enTetes['referrer-policy']).toBe('strict-origin-when-cross-origin')
		expect(enTetes['permissions-policy']).toBe('camera=(), microphone=(), geolocation=()')
		expect(enTetes).not.toHaveProperty('x-powered-by')
		expect(enTetes).not.toHaveProperty('x-xss-protection')
	})
}
