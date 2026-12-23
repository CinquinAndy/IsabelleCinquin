import { expect, test } from '@playwright/test'
import { preparerContexte } from './outils/stabiliser'

// Aucune page ne dépasse en largeur sur téléphone. On compare à la largeur demandée, jamais à innerWidth : en mode
// mobile, le navigateur élargit la fenêtre pour faire tenir ce qui dépasse. Deux mesures : à l'arrivée (animations
// d'entrée pas encore jouées, certaines partent de 30 px à droite) et à la fin du défilement.

const PAGES = ['/', '/blog', '/blog/peinturemagique', '/contact', '/mentions-legales', '/page-inexistante']
const LARGEURS = [320, 360, 390, 414]

test.use({ isMobile: true, hasTouch: true })

for (const largeur of LARGEURS) {
	test.describe(`${largeur} px`, () => {
		test.use({ viewport: { width: largeur, height: 844 } })

		for (const route of PAGES) {
			test(`${route} ne dépasse pas en largeur à ${largeur} px`, async ({ page, context }) => {
				await preparerContexte(context, { horloge: false })
				await page.goto(route)
				const largeurPage = () => page.evaluate(() => document.documentElement.scrollWidth)
				expect(await largeurPage(), 'à l’arrivée').toBe(largeur)

				const plusLarge = await page.evaluate(async () => {
					let max = 0
					for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
						window.scrollTo({ top: y, behavior: 'instant' })
						await new Promise(r => setTimeout(r, 100))
						max = Math.max(max, document.documentElement.scrollWidth)
					}
					return max
				})
				expect(plusLarge, 'pendant le défilement').toBe(largeur)
			})
		}
	})
}
