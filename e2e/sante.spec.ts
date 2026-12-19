import { expect, test } from '@playwright/test'

// La route de santé que le HEALTHCHECK du Dockerfile interroge : si elle casse, plus aucun déploiement ne passe
// (Coolify garde l'ancien conteneur). Elle doit répondre sans session, sans base et sans cache.

test('la route de santé répond 200 « ok », sans cache', async ({ request }) => {
	const reponse = await request.get('/api/health')
	expect(reponse.status()).toBe(200)
	expect(reponse.headers()['content-type']).toContain('application/json')
	expect(reponse.headers()['cache-control']).toBe('no-store')
	expect(await reponse.json()).toEqual({ status: 'ok' })
})
