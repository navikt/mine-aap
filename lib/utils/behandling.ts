import { addWeeks, parseISO } from 'date-fns';
import type { Behandling } from 'lib/types/apiinternTypes';

export const SAKSBEHANDLINGSTID_UKER = 17;

export function søknadBehandling(behandling: Behandling) {
  return behandling.behandlingType === 'SØKNAD';
}
export function søknadbehandlingForventetFerdigbehandletDato(behandling: Behandling) {
  if (behandling.behandlingType === 'SØKNAD') {
    return addWeeks(parseISO(behandling.opprettet), SAKSBEHANDLINGSTID_UKER);
  }
}
