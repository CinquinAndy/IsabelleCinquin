import type { CollectionConfig } from 'payload'

// Cookie de session de l'administration : « Secure » dès que le site est servi en https, pour qu'il ne parte jamais
// en clair sur une requête http. Décidé sur l'adresse du site et non sur NODE_ENV : les tests de bout en bout et un
// `next start` local servent un build de production en http://localhost.
const serviEnHttps = (process.env.NEXT_PUBLIC_SERVER_URL || '').startsWith('https://')

export const Users: CollectionConfig = {
	slug: 'users',
	admin: {
		useAsTitle: 'email',
	},
	auth: {
		cookies: {
			secure: serviEnHttps,
			sameSite: 'Lax',
		},
	},
	fields: [
		// Email added by default
		// Add more fields as needed
	],
}
