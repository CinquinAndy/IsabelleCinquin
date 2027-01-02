// Motion écrit l'état de départ des animations dans le HTML du serveur (opacité 0.001 depuis la version 15, échelle 0) :
// sans JavaScript, ce contenu resterait invisible. Ces règles l'affichent, et seulement dans ce cas.
// Seul le style écrit par le serveur est visé (« opacity:0.001 », sans espace), pas « opacity:0.8 » ni un miroir
// scaleX(-1).
const REGLES = [
	'main [style*="opacity:0.001"],main [style*="opacity:0;"],main [style$="opacity:0"]{opacity:1!important;transform:none!important}',
	'main [style*="scale(0)"]{transform:none!important}',
	// Compteurs (NumberFlow) : le serveur rend 0, la vraie valeur est dans l'attribut.
	'main [data-valeur]>*{display:none}main [data-valeur]::after{content:attr(data-valeur)}',
	// Formulaire de contact : inutilisable sans JavaScript. L'e-mail et le téléphone restent affichés à côté.
	'main [data-sans-js="cacher"]{display:none!important}',
].join('')

// JavaScript actif mais fichier du site introuvable (réseau coupé, page gardée en cache après une mise en ligne).
const SI_ECHEC = `addEventListener('error',function(e){var s=e.target;if(s.tagName==='SCRIPT'&&/\\/_next\\//.test(s.src)&&!document.getElementById('sans-js')){var r=document.createElement('style');r.id='sans-js';r.textContent=${JSON.stringify(REGLES)};document.head.appendChild(r)}},true)`

/** À placer dans le <head> : affiche le contenu animé quand le JavaScript est coupé ou ne se charge pas. */
export function SansJavaScript() {
	return (
		<>
			<noscript dangerouslySetInnerHTML={{ __html: `<style>${REGLES}</style>` }} />
			<script dangerouslySetInnerHTML={{ __html: SI_ECHEC }} />
		</>
	)
}
