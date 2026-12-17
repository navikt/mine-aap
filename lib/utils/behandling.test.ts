import { parseISO } from 'date-fns';
import messagesNb from 'lib/translations/nb.json';
import messagesNn from 'lib/translations/nn.json';
import type { Behandling, BehandlingHendelse } from 'lib/types/apiinternTypes';
import { behandlingAktivStatus, søknadbehandlingForventetFerdigbehandletDato } from 'lib/utils/behandling';
import { formatDate } from 'lib/utils/date';
import { createTranslator } from 'next-intl';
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

  describe('behandlingAktivStatus', () => {
    it.each([
      { locale: 'nb', messages: messagesNb, forventet: 'Purret på legeerklæring' },
      { locale: 'nn', messages: messagesNn, forventet: 'Purra på legeerklæring' },
    ])('finner oversettelsen til statusen for $locale', ({ locale, messages, forventet }) => {
      const status = behandlingAktivStatus(
        lagBehandling({
          hendelser: [{ navn: 'NAV_KONTOR', progresjon: 'AKTIV', status: 'PURRET_PÅ_LEGEERKLÆRING' }],
        })
      );
      const t = createTranslator({ locale, messages, namespace: 'statusisak' });
      const statusNøkkel = 'navKontor.status.tag.purretPåLegeerklæring';

      expect(status).toBe(statusNøkkel);
      expect(t(statusNøkkel)).toBe(forventet);
    });

    it.each<{ hendelser: BehandlingHendelse[] }>([
      { hendelser: [{ navn: 'NAV_KONTOR', progresjon: 'FULLFØRT', status: 'MOTTATT_LEGEERKLÆRING' }] },
      { hendelser: [{ navn: 'SØKNAD_MOTTATT', progresjon: 'AKTIV', sistEndret: '2025-04-01T14:30:00+02:00' }] },
      { hendelser: [{ navn: 'NAV_KONTOR', progresjon: 'AKTIV', status: null }] },
      {
        hendelser: [
          {
            navn: 'ALDER_LOVVALG_MEDLEMSKAP',
            progresjon: 'AKTIV',
            status: 'MOTTATT_INFORMASJON_FRA_UTENLANDSKE_MYNDIGHETER',
          },
        ],
      },
    ])('returnerer ingen statusnøkkel for $hendelser', ({ hendelser }) => {
      expect(behandlingAktivStatus(lagBehandling({ hendelser }))).toBeUndefined();
    });
  });

  it('returnerer opprettet-tidspunkt pluss 17 uker for søknadsbehandling for tidspunkt rett etter midnatt utc', () => {
    const resultat = søknadbehandlingForventetFerdigbehandletDato(
      lagBehandling({ opprettet: '2025-04-01T00:30:00+02:00' })
    );

    expect(resultat).toEqual(parseISO('2025-07-29T00:30:00+02:00'));
  });

  it('viser riktig norsk dato for tidspunkt rett etter midnatt', () => {
    const resultat = søknadbehandlingForventetFerdigbehandletDato(
      lagBehandling({ opprettet: '2025-04-01T00:30:00+02:00' })
    );

    expect(formatDate(resultat)).toBe('29. juli 2025');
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
