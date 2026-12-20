import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
	// Pas d'en-tête « X-Powered-By: Next.js, Payload » : inutile d'annoncer les outils et leurs failles à essayer.
	poweredByHeader: false,
	// Année du build, inlinée à l'identique dans les bundles serveur et client : c'est l'année du HTML prérendu,
	// que le pied de page remplace par l'année en cours après l'hydratation (src/components/footer/annee-courante.tsx).
	env: {
		ANNEE_BUILD: String(new Date().getFullYear()),
	},
	outputFileTracingRoot: import.meta.dirname,
	webpack: webpackConfig => {
		webpackConfig.resolve.extensionAlias = {
			'.cjs': ['.cts', '.cjs'],
			'.js': ['.ts', '.tsx', '.js', '.jsx'],
			'.mjs': ['.mts', '.mjs'],
		}

		return webpackConfig
	},
	async headers() {
		await Promise.resolve()
		return [
			{
				source: '/(.*)',
				headers: [
					{
						value: 'nosniff',
						key: 'X-Content-Type-Options',
					},
					{
						value: 'strict-origin-when-cross-origin',
						key: 'Referrer-Policy',
					},
					// Un an. Les navigateurs ignorent cet en-tête sur une réponse http (localhost, tests de bout en bout).
					{
						value: 'max-age=31536000',
						key: 'Strict-Transport-Security',
					},
					// SAMEORIGIN et non DENY : l'aperçu en direct de l'administration affiche le site dans un cadre.
					{
						value: 'SAMEORIGIN',
						key: 'X-Frame-Options',
					},
					{
						value: 'camera=(), microphone=(), geolocation=()',
						key: 'Permissions-Policy',
					},
				],
			},
		]
	},
	trailingSlash: false,
	images: {
		remotePatterns: [
			{ protocol: 'http', hostname: 'localhost' },
			{ protocol: 'http', hostname: '127.0.0.1' },
			{ protocol: 'https', hostname: '*.isabelle-cinquin.fr' },
			{ protocol: 'https', hostname: 'isabelle-cinquin.fr' },
			{ protocol: 'https', hostname: '*.unsplash.com' },
		],
		qualities: [75, 90, 100],
	},
	experimental: {
		// TypeScript 7 (compilateur natif) n'a plus l'API JavaScript : Next vérifie les types en lançant tsc.
		useTypeScriptCli: true,
		serverActions: {
			bodySizeLimit: '10mb',
		},
	},
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
