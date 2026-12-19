// Route de santé : le serveur Next répond, rien de plus. Appelée par le HEALTHCHECK du Dockerfile (donc par Coolify,
// qui garde l'ancien conteneur tant que le nouveau n'est pas « healthy ») et par les tests de bout en bout.
// Volontairement sans base, sans secret et sans détail interne : une base lente ne doit pas faire tuer le site.
export const dynamic = 'force-dynamic'

export function GET() {
	return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } })
}
