import { afterEach, describe, expect, it, vi } from 'vitest'
import { secretPayload } from './secret'

const memoire = globalThis as typeof globalThis & { secretPayloadDeSecours?: string }

describe('secretPayload', () => {
	afterEach(() => {
		vi.unstubAllEnvs()
		vi.restoreAllMocks()
		delete memoire.secretPayloadDeSecours
	})

	it('rend PAYLOAD_SECRET quand il est défini', () => {
		vi.stubEnv('NODE_ENV', 'production')
		vi.stubEnv('PAYLOAD_SECRET', 'secret-de-test')
		expect(secretPayload()).toBe('secret-de-test')
	})

	it('hors production, garde la valeur de secours des outils', () => {
		vi.stubEnv('NODE_ENV', 'development')
		vi.stubEnv('PAYLOAD_SECRET', '')
		expect(secretPayload()).toBe('dummy-secret-key-for-build-process-that-needs-to-be-long-enough')
	})

	it('en production sans PAYLOAD_SECRET, tire un secret au hasard et le garde pour le processus', () => {
		const erreur = vi.spyOn(console, 'error').mockImplementation(() => {})
		vi.stubEnv('NODE_ENV', 'production')
		vi.stubEnv('PAYLOAD_SECRET', '')
		const secret = secretPayload()
		expect(secret).toMatch(/^[0-9a-f]{64}$/)
		expect(secret).not.toContain('dummy')
		expect(secretPayload()).toBe(secret)
		expect(erreur).toHaveBeenCalledTimes(1)
	})
})
