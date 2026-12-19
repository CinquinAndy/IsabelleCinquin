import { afterEach, describe, expect, it, vi } from 'vitest'

// Users.ts lit l'adresse du site à l'import : un import neuf par cas.
const cookies = async (adresse: string) => {
	vi.resetModules()
	vi.stubEnv('NEXT_PUBLIC_SERVER_URL', adresse)
	const { Users } = await import('./Users')
	return typeof Users.auth === 'object' ? Users.auth.cookies : undefined
}

describe('cookie de session de l’administration', () => {
	afterEach(() => {
		vi.unstubAllEnvs()
	})

	it('est « Secure » quand le site est servi en https', async () => {
		expect(await cookies('https://isabelle-cinquin.fr')).toEqual({ secure: true, sameSite: 'Lax' })
	})

	it('ne l’est pas en http://localhost (développement, tests de bout en bout)', async () => {
		expect(await cookies('http://localhost:3000')).toEqual({ secure: false, sameSite: 'Lax' })
		expect(await cookies('')).toEqual({ secure: false, sameSite: 'Lax' })
	})
})
