/**
 * Ce qu'on demande à l'image de production une fois démarrée (job « image » de la CI) :
 *
 *   node e2e/image.mjs http://127.0.0.1:3000
 *
 * Des GET seulement, sur une base semée avec l'instantané (e2e/instantane/semer.ts). Chaque page répond 200 avec un
 * texte venu de la base, et une photo passe par le stockage puis par sharp. Le reste du site est testé par le job e2e.
 */
const base = process.argv[2] ?? 'http://127.0.0.1:3000'

const PAGES = [
	{ chemin: '/', contient: 'Nounou sur Sciez' },
	{ chemin: '/blog', contient: '/blog/peinturemagique' },
	{ chemin: '/blog/peinturemagique', contient: '</html>' },
	{ chemin: '/contact', contient: '<form' },
	{ chemin: '/admin/login', contient: 'Isabelle Cinquin - Administration' },
	{ chemin: '/robots.txt', contient: 'Sitemap' },
]
const echecs = []
const lire = (chemin, accept = '*/*') =>
	fetch(base + chemin, { headers: { accept }, redirect: 'manual', signal: AbortSignal.timeout(30_000) })

let accueil = ''
for (const { chemin, contient } of PAGES) {
	const reponse = await lire(chemin)
	const corps = await reponse.text()
	if (chemin === '/') accueil = corps
	const bon = reponse.status === 200 && corps.includes(contient)
	console.log(`${bon ? 'ok   ' : 'ÉCHEC'} ${chemin} : ${reponse.status}, ${corps.length} caractères`)
	if (!bon) echecs.push(`${chemin} : statut ${reponse.status}, « ${contient} » attendu`)
}

// La première photo optimisée de l'accueil : lue dans le stockage, réduite par sharp dans l'image.
const photo = accueil.match(/\/_next\/image\?url=[^"\s]*api%2Fmedia[^"\s]*/)?.[0].replaceAll('&amp;', '&')
if (photo) {
	const reponse = await lire(photo, 'image/webp')
	const octets = (await reponse.arrayBuffer()).byteLength
	const type = reponse.headers.get('content-type')
	console.log(`photo : ${reponse.status}, ${type}, ${octets} octets`)
	if (reponse.status !== 200 || type !== 'image/webp' || octets === 0)
		echecs.push(`${photo} : ${reponse.status} ${type}`)
} else echecs.push('aucune photo optimisée sur l’accueil')

if (echecs.length > 0) {
	console.error(`::error::L’image ne sert pas le site attendu.\n${echecs.join('\n')}`)
	process.exit(1)
}
