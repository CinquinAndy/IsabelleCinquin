import { createLucideIcon } from 'lucide-react'

// Icônes de Lucide 0.577 que la version 1 a redessinées, gardées avec leur ancien tracé pour ne pas changer le rendu
// du site. Les autres icônes viennent directement de lucide-react. Pour adopter le nouveau dessin d'une icône, la
// supprimer d'ici et l'importer de « lucide-react », puis relire et régénérer les captures (e2e).
//
// Tracés de Lucide (https://lucide.dev), licence ISC, dont une partie vient de Feather, licence MIT.
// Copyright (c) 2013-2026 Cole Bemis (Feather) ; Copyright (c) 2026 Lucide Contributors.
// Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby
// granted, provided that the above copyright notice and this permission notice appear in all copies.
// Texte complet des deux licences : node_modules/lucide-react/LICENSE.

export const BookOpen = createLucideIcon('book-open', [
	['path', { d: 'M12 7v14', key: '1akyts' }],
	[
		'path',
		{
			d: 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z',
			key: 'ruj8y',
		},
	],
])

export const Calendar = createLucideIcon('calendar', [
	['path', { d: 'M8 2v4', key: '1cmpym' }],
	['path', { d: 'M16 2v4', key: '4m81vk' }],
	['rect', { width: '18', height: '18', x: '3', y: '4', rx: '2', key: '1hopcy' }],
	['path', { d: 'M3 10h18', key: '8toen8' }],
])

export const School = createLucideIcon('school', [
	['path', { d: 'M14 21v-3a2 2 0 0 0-4 0v3', key: '1rgiei' }],
	['path', { d: 'M18 5v16', key: '1ethyx' }],
	['path', { d: 'm4 6 7.106-3.79a2 2 0 0 1 1.788 0L20 6', key: 'zywc2d' }],
	[
		'path',
		{
			d: 'm6 11-3.52 2.147a1 1 0 0 0-.48.854V19a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a1 1 0 0 0-.48-.853L18 11',
			key: '1d4ql0',
		},
	],
	['path', { d: 'M6 5v16', key: '1sn0nx' }],
	['circle', { cx: '12', cy: '9', r: '2', key: '1092wv' }],
])

export const Send = createLucideIcon('send', [
	[
		'path',
		{
			d: 'M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z',
			key: '1ffxy3',
		},
	],
	['path', { d: 'm21.854 2.147-10.94 10.939', key: '12cjpa' }],
])

export const Users = createLucideIcon('users', [
	['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', key: '1yyitq' }],
	['path', { d: 'M16 3.128a4 4 0 0 1 0 7.744', key: '16gr8j' }],
	['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87', key: 'kshegd' }],
	['circle', { cx: '9', cy: '7', r: '4', key: 'nufk8' }],
])

export const Waves = createLucideIcon('waves', [
	[
		'path',
		{ d: 'M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1', key: 'knzxuh' },
	],
	[
		'path',
		{
			d: 'M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1',
			key: '2jd2cc',
		},
	],
	[
		'path',
		{
			d: 'M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1',
			key: 'rd2r6e',
		},
	],
])
