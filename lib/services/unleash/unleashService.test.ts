import type { EventEmitter } from 'node:events';
import { logError } from 'lib/server/logger';
import type { Unleash, UnleashConfig } from 'unleash-client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => {
  const client: { current?: Unleash } = {};
  const repository: { current?: EventEmitter } = {};
  return { client, repository };
});

vi.mock('server-only', () => ({}));
vi.mock('lib/server/logger', () => ({
  logError: vi.fn(),
  logWarning: vi.fn(),
}));
vi.mock('unleash-client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('unleash-client')>();
  const { EventEmitter } = await import('node:events');
  return {
    ...actual,
    // biome-ignore lint/complexity/useArrowFunction: The SDK constructor mock must support new.
    Unleash: vi.fn(function (config: UnleashConfig) {
      const repository = Object.assign(new EventEmitter(), {
        getToggle: () => undefined,
        getToggles: () => [],
        getTogglesWithSegmentData: () => [],
        getSegment: () => undefined,
        stop: vi.fn(),
        start: vi.fn(async () => undefined),
      });
      const client = new actual.Unleash({ ...config, repository, disableMetrics: true, disableAutoStart: true });
      sdk.client.current = client;
      sdk.repository.current = repository;
      return client;
    }),
  };
});

describe('Unleash service', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'dev');
    vi.stubEnv('UNLEASH_SERVER_API_URL', 'https://unleash.example');
    vi.stubEnv('UNLEASH_SERVER_API_ENV', 'development');
    vi.stubEnv('UNLEASH_SERVER_API_TOKEN', 'test-token');
  });

  afterEach(() => {
    sdk.client.current?.destroy();
    sdk.client.current = undefined;
    sdk.repository.current = undefined;
    vi.unstubAllEnvs();
  });

  it('returns false for missing flags and failed initial loading', async () => {
    const { getAllFlags, unleashService } = await import('./unleashService');
    expect(unleashService.isEnabled('Testflag')).toBe(false);

    const error = new Error('Connection unavailable');
    sdk.repository.current?.emit('error', error);

    expect(logError).toHaveBeenCalledWith('Unleash client error', error);
    expect(getAllFlags()).toEqual({ Testflag: false });

    sdk.repository.current?.emit('ready');
    expect(unleashService.isEnabled('Testflag')).toBe(false);
  });
});
