import { createHmac } from 'node:crypto';
import { getToken, validateIdportenToken } from '@navikt/oasis';
import { logError, logWarning } from 'lib/server/logger';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hentUnleashContext, lagUnleashUserId } from './unleashContext';

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: vi.fn(async () => new Headers()) }));
vi.mock('@navikt/oasis', () => ({ getToken: vi.fn(), validateIdportenToken: vi.fn() }));
vi.mock('lib/server/logger', () => ({ logError: vi.fn(), logWarning: vi.fn() }));

const PID = '12345678910';
const NØKKEL = 'test-nøkkel';

function gyldigToken(payload: { pid?: string }) {
  vi.mocked(getToken).mockReturnValue('token');
  vi.mocked(validateIdportenToken).mockResolvedValue({ ok: true, payload });
}

describe('lagUnleashUserId', () => {
  it('lager HMAC-SHA256 av pid med nøkkelen', () => {
    expect(lagUnleashUserId(PID, NØKKEL)).toBe(createHmac('sha256', NØKKEL).update(PID).digest('hex'));
  });

  it('gir samme id for samme pid og nøkkel', () => {
    expect(lagUnleashUserId(PID, NØKKEL)).toBe(lagUnleashUserId(PID, NØKKEL));
  });

  it('gir ulik id for ulik pid eller nøkkel', () => {
    expect(lagUnleashUserId(PID, NØKKEL)).not.toBe(lagUnleashUserId('10987654321', NØKKEL));
    expect(lagUnleashUserId(PID, NØKKEL)).not.toBe(lagUnleashUserId(PID, 'annen-nøkkel'));
  });

  it('inneholder ikke fødselsnummeret', () => {
    expect(lagUnleashUserId(PID, NØKKEL)).not.toContain(PID);
  });
});

describe('hentUnleashContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'dev');
    vi.stubEnv('UNLEASH_USER_ID_SECRET', NØKKEL);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returnerer HMAC av pid som userId for gyldig token', async () => {
    gyldigToken({ pid: PID });

    expect(await hentUnleashContext()).toEqual({ userId: lagUnleashUserId(PID, NØKKEL) });
  });

  it('returnerer fast userId lokalt', async () => {
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'localhost');

    expect(await hentUnleashContext()).toEqual({ userId: 'lokal-bruker' });
    expect(getToken).not.toHaveBeenCalled();
  });

  it('returnerer tom kontekst og logger feil når nøkkelen mangler', async () => {
    vi.stubEnv('UNLEASH_USER_ID_SECRET', '');
    gyldigToken({ pid: PID });

    expect(await hentUnleashContext()).toEqual({});
    expect(logError).toHaveBeenCalled();
  });

  it('returnerer tom kontekst uten token', async () => {
    vi.mocked(getToken).mockReturnValue(null);

    expect(await hentUnleashContext()).toEqual({});
    expect(validateIdportenToken).not.toHaveBeenCalled();
  });

  it('returnerer tom kontekst og logger advarsel for ugyldig token', async () => {
    vi.mocked(getToken).mockReturnValue('token');
    vi.mocked(validateIdportenToken).mockResolvedValue({
      ok: false,
      error: new Error('utløpt'),
      errorType: 'token expired',
    });

    expect(await hentUnleashContext()).toEqual({});
    expect(logWarning).toHaveBeenCalled();
  });

  it('returnerer tom kontekst når token mangler pid', async () => {
    gyldigToken({});

    expect(await hentUnleashContext()).toEqual({});
  });
});
