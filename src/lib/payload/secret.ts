import { randomBytes } from 'node:crypto'

// Valeur de secours du développement et des outils (generate:types, generate:importmap) : elle est écrite dans un
// dépôt public, donc connue de tous.
const SECRET_DE_DEVELOPPEMENT = 'dummy-secret-key-for-build-process-that-needs-to-be-long-enough'

const memoire = globalThis as typeof globalThis & { secretPayloadDeSecours?: string }

/**
 * Le secret qui signe les sessions de l'administration.
 *
 * En production, si PAYLOAD_SECRET venait à manquer, les sessions ne sont jamais signées avec la valeur publique
 * ci-dessus : un secret est tiré au hasard, une fois par processus. Le site reste en ligne ; les sessions ouvertes
 * tombent à chaque redémarrage, et l'erreur est écrite dans le journal du serveur.
 */
export function secretPayload(): string {
	if (process.env.PAYLOAD_SECRET) return process.env.PAYLOAD_SECRET
	if (process.env.NODE_ENV !== 'production') return SECRET_DE_DEVELOPPEMENT
	if (!memoire.secretPayloadDeSecours) {
		console.error(
			'PAYLOAD_SECRET est absent : secret tiré au hasard pour ce processus. Les sessions de l’administration ne survivront pas à un redémarrage.'
		)
		memoire.secretPayloadDeSecours = randomBytes(32).toString('hex')
	}
	return memoire.secretPayloadDeSecours
}
