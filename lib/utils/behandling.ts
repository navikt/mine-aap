import { statusConfig } from 'components/StatusISak/Tidslinje/StatusTagOgBeskrivelse/statusConfig';
import { addWeeks, parseISO } from 'date-fns';
import type { Behandling } from 'lib/types/apiinternTypes';

export const SAKSBEHANDLINGSTID_UKER = 17;

export function åpenSøknadBehandling(behandling: Behandling) {
  return behandling.behandlingType === 'SØKNAD' && !behandling.avsluttet;
}
export function søknadbehandlingForventetFerdigbehandletDato(behandling: Behandling) {
  if (behandling.behandlingType === 'SØKNAD') {
    return addWeeks(parseISO(behandling.opprettet), SAKSBEHANDLINGSTID_UKER);
  }
}
export function behandlingAktivStatus(behandling: Behandling) {
  const aktivHendelse = behandling.hendelser.find((hendelse) => hendelse.progresjon === 'AKTIV');
  if (!aktivHendelse || !('status' in aktivHendelse) || !aktivHendelse.status) {
    return undefined;
  }
  return statusConfig[aktivHendelse.navn][aktivHendelse.status]?.tag;
}
