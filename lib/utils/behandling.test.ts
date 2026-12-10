import { parseISO } from 'date-fns';
import type { Behandling } from 'lib/types/apiinternTypes';
import { søknadbehandlingForventetFerdigbehandletDato } from 'lib/utils/behandling';
import { describe, expect, it } from 'vitest';

function lagBehandling(overstyringer: Partial<Behandling> = {}): Behandling {
  return {
    behandlingReferanse: 'c2fe416f-ba35-4f23-878d-397c8becbab1',
    avsluttet: false,
    behandlingType: 'SØKNAD',
    hendelser: [],
    opprettet: '2025-04-01T14:30:00+02:00',
    ...overstyringer,
  };
}

describe('søknadbehandlingForventetFerdigbehandletDato', () => {
  it('returnerer opprettet-tidspunkt pluss 17 uker for søknadsbehandling', () => {
    const resultat = søknadbehandlingForventetFerdigbehandletDato(lagBehandling());

    expect(resultat).toEqual(parseISO('2025-07-29T14:30:00+02:00'));
  });

  it('tar hensyn til tidssone i opprettet-tidspunktet', () => {
    const resultat = søknadbehandlingForventetFerdigbehandletDato(lagBehandling({ opprettet: '2025-04-01T12:30:00Z' }));

    expect(resultat).toEqual(parseISO('2025-07-29T14:30:00+02:00'));
  });

  it('returnerer undefined for klagebehandling', () => {
    const resultat = søknadbehandlingForventetFerdigbehandletDato(lagBehandling({ behandlingType: 'KLAGE' }));

    expect(resultat).toBeUndefined();
  });
});
