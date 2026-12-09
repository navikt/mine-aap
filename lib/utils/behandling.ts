import type { Behandling } from 'lib/types/apiinternTypes';

export function søknadBehandling(behandling: Behandling) {
  return behandling.behandlingType === 'SØKNAD';
}
