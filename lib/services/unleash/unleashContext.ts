import 'server-only';
import { getToken, validateIdportenToken } from '@navikt/oasis';
import { logWarning } from 'lib/server/logger';
import { isLocal } from 'lib/utils/environments';
import { headers } from 'next/headers';
import type { Context } from 'unleash-client';

// Bruker ID-porten sitt `sub` claim som userId til unleash, slik at gradvis utrulling er sticky per innlogget bruker
// uten at fødselsnummer sendes inn i Unleash-konteksten.
export async function hentUnleashContext(): Promise<Context> {
  if (isLocal()) {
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

  return validation.payload.sub ? { userId: validation.payload.sub } : {};
}
