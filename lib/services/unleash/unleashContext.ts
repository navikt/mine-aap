import 'server-only';
import { createHmac } from 'node:crypto';
import { getToken, validateIdportenToken } from '@navikt/oasis';
import { logError, logWarning } from 'lib/server/logger';
import { isLocal } from 'lib/utils/environments';
import { headers } from 'next/headers';
import type { Context } from 'unleash-client';

const LOKAL_USER_ID = 'lokal-bruker';

// userId er en HMAC av fødselsnummeret (pid) med en hemmelig nøkkel. Det gir en stabil id per bruker, slik at
// gradvis utrulling er sticky, uten at fødselsnummeret havner i Unleash-konteksten.
// Ikke logg verdien: den identifiserer fortsatt en bestemt person.
export async function hentUnleashContext(): Promise<Context> {
  if (isLocal()) {
    return { userId: LOKAL_USER_ID };
  }

  const nøkkel = process.env.UNLEASH_USER_ID_SECRET;
  if (!nøkkel) {
    logError('UNLEASH_USER_ID_SECRET mangler, kan ikke lage userId for Unleash-kontekst');
    return {};
  }

  const token = getToken(await headers());
  if (!token) {
    return {};
  }

  const validation = await validateIdportenToken(token);
  if (!validation.ok) {
    logWarning(`Kunne ikke validere token for Unleash-kontekst: ${validation.errorType}`, validation.error);
    return {};
  }

  const pid = validation.payload.pid;
  if (!pid) {
    return {};
  }

  return { userId: lagUnleashUserId(pid, nøkkel) };
}

export function lagUnleashUserId(pid: string, nøkkel: string): string {
  return createHmac('sha256', nøkkel).update(pid).digest('hex');
}
