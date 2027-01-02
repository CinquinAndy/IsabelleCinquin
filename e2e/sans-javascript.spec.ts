import { expect, type Page, test } from '@playwright/test'
import { preparerContexte } from './outils/stabiliser'

// Le contenu reste lisible quand le JavaScript est coupé, ou quand les fichiers du site ne se chargent pas.
// Les règles sont dans src/components/sans-javascript.tsx.

const PAGES = ['/', '/blog', '/blog/peinturemagique', '/contact', '/mentions-legales']

/**
 * Textes et images de <main> invisibles à l'écran : opacité nulle ou presque (motion écrit 0.001), elle-même ou par un
 * parent, ou taille nulle.
 */
function invisibles(page: Page) {
	return page.evaluate(() => {
		const main = document.querySelector('main')
		if (!main) return ['<main> absent']
		const transparent = (e: Element | null): boolean =>
			!!e && (Number(getComputedStyle(e).opacity) < 0.01 || transparent(e.parentElement))
		const porteurs = new Set<Element>(main.querySelectorAll('img, svg'))
		const textes = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
		while (textes.nextNode()) {
			const parent = textes.currentNode.parentElement
			if (parent && textes.currentNode.textContent?.trim() && !parent.closest('script, style, noscript, template')) {
				porteurs.add(parent)
			}
		}
		if (porteurs.size < 5) return [`page presque vide : ${porteurs.size} éléments`]
		return [...porteurs]
			.filter(e => {
				// Formulaire de contact : caché exprès, vérifié à part.
				if (e.closest('[data-sans-js="cacher"]')) return false
				// Compteurs : remplacés par la vraie valeur, vérifiée à part. Flèches du carrousel : visibles au survol seulement.
				if (e.closest('number-flow-react, button[aria-label^="Défiler vers"]')) return false
				const { width, height } = e.getBoundingClientRect()
				return !width || !height || transparent(e) || !e.checkVisibility({ visibilityProperty: true })
			})
			.map(e => `<${e.tagName.toLowerCase()} class="${e.getAttribute('class')}"> ${e.textContent?.trim().slice(0, 60)}`)
	})
}

/** Chiffres de l'accueil tels qu'affichés : le HTML du serveur porte 0 en attendant l'animation du compteur. */
function chiffres(page: Page) {
	return page.locator('#presentation [data-valeur]').evaluateAll(liste =>
		liste.map(e => ({
			affiche: JSON.parse(getComputedStyle(e, '::after').content),
			compteur: getComputedStyle(e.firstElementChild as Element).display,
		}))
	)
}
const CHIFFRES = ['3', '6h 30', '18h'].map(affiche => ({ affiche, compteur: 'none' }))

test.describe('JavaScript coupé', () => {
	test.use({ javaScriptEnabled: false })

	for (const route of PAGES) {
		test(`tout le contenu de ${route} est visible sans JavaScript`, async ({ page, context }) => {
			await preparerContexte(context, { horloge: false })
			await page.goto(route)
			expect(await invisibles(page)).toEqual([])
		})
	}

	test('les chiffres de l’accueil sont les vrais sans JavaScript', async ({ page, context }) => {
		await preparerContexte(context, { horloge: false })
		await page.goto('/')
		expect(await chiffres(page)).toEqual(CHIFFRES)
	})

	test('le formulaire de contact, inutilisable sans JavaScript, laisse place aux coordonnées', async ({
		page,
		context,
	}) => {
		await preparerContexte(context, { horloge: false })
		await page.goto('/contact')
		await expect(page.locator('main form')).toBeHidden()
		await expect(page.locator('main a[href^="mailto:"]').first()).toBeVisible()
		await expect(page.locator('main a[href^="tel:"]').first()).toBeVisible()
	})
})

test('le contenu de l’accueil est visible si les fichiers JavaScript ne se chargent pas', async ({ page, context }) => {
	await preparerContexte(context, { horloge: false })
	await context.route(/\/_next\/static\/.*\.js/, route => route.abort())
	await page.goto('/')
	await expect.poll(() => invisibles(page)).toEqual([])
	expect(await chiffres(page)).toEqual(CHIFFRES)
})

test('visiteur normal : les règles de secours ne s’appliquent pas', async ({ page, context }) => {
	// L'horloge figée garde les animations d'entrée à leur point de départ. Sans Element.animate, motion les joue en
	// JavaScript, donc sous cette horloge ; sinon le navigateur les joue en temps réel.
	await preparerContexte(context)
	await context.addInitScript(() => Reflect.deleteProperty(Element.prototype, 'animate'))
	await page.goto('/')
	await expect(page.locator('#sans-js')).toHaveCount(0)
	await expect(page.locator('main h1')).toHaveCSS('opacity', '0.001')
	await expect(page.locator('#presentation number-flow-react').first()).not.toHaveCSS('display', 'none')
})

test('un fichier JavaScript perdu après l’arrivée ne retire pas le formulaire de contact', async ({
	page,
	context,
}) => {
	await preparerContexte(context, { horloge: false })
	await page.goto('/contact')
	await expect(page.locator('[data-sans-js]')).toHaveCount(0)
	await page.evaluate(() => {
		const perdu = document.createElement('script')
		perdu.src = '/_next/static/chunks/perdu.js'
		document.head.appendChild(perdu)
	})
	await expect(page.locator('#sans-js')).toHaveCount(1)
	await expect(page.locator('main form')).toBeVisible()
})
