import type { BehandlingHendelse, BehandlingHendelseNavn } from 'lib/types/apiinternTypes';

type HendelseStatus<T> = T extends { status?: infer Status } ? Status : never;

export type StatusTagStatus = HendelseStatus<BehandlingHendelse>;

interface StatusVisning {
  tag?: string;
  beskrivelse?: string;
  showClockIcon?: boolean;
}

export const statusConfig: Record<
  BehandlingHendelseNavn,
  Partial<Record<NonNullable<StatusTagStatus>, StatusVisning | null>>
> = {
  SØKNAD_MOTTATT: {},
  ALDER_LOVVALG_MEDLEMSKAP: {
    VENTER_PÅ_INFORMASJON_FRA_UTENLANDSKE_MYNDIGHETER: {
      tag: 'alderLovvalgMedlemskap.status.tag.venterPåInformasjonFraUtenlandskeMyndigheter',
      beskrivelse: 'alderLovvalgMedlemskap.status.beskrivelse.venterPåInformasjonFraUtenlandskeMyndigheter',
      showClockIcon: true,
    },
    MOTTATT_INFORMASJON_FRA_UTENLANDSKE_MYNDIGHETER: null,
  },
  NAV_KONTOR: {
    VENTER_PÅ_LEGEERKLÆRING: {
      tag: 'navKontor.status.tag.venterPåLegeerklæring',
      beskrivelse: 'navKontor.status.beskrivelse.venterPåLegeerklæring',
      showClockIcon: true,
    },
    PURRET_PÅ_LEGEERKLÆRING: {
      tag: 'navKontor.status.tag.purretPåLegeerklæring',
      beskrivelse: 'navKontor.status.beskrivelse.purretPåLegeerklæring',
      showClockIcon: true,
    },
    MOTTATT_LEGEERKLÆRING: {
      tag: 'navKontor.status.tag.mottattLegeerklæring',
    },
  },
  NAY: {
    VENTER_PÅ_LEDIG_SAKSBEHANDLER: {
      tag: 'underBehandling.status.tag.søknadStårIKø',
      beskrivelse: 'underBehandling.status.beskrivelse.søknadStårIKø',
      showClockIcon: true,
    },
    UNDER_BEHANDLING: {
      tag: 'underBehandling.status.tag.søknadBehandles',
    },
    VENTER_PÅ_INFORMASJON_FRA_UTENLANDSKE_MYNDIGHETER: {
      tag: 'underBehandling.status.tag.venterPåInformasjonFraUtenlandskeMyndigheter',
      beskrivelse: 'underBehandling.status.beskrivelse.venterPåInformasjonFraUtenlandskeMyndigheter',
      showClockIcon: true,
    },
    MOTTATT_INFORMASJON_FRA_UTENLANDSKE_MYNDIGHETER: null,
  },
  FERDIG_BEHANDLET: {
    INNVILGELSE: {
      beskrivelse: 'ferdigBehandlet.status.beskrivelse.søknadGodkjent',
    },
    AVSLAG: {
      beskrivelse: 'ferdigBehandlet.status.beskrivelse.søknadIkkeGodkjent',
    },
    SØKNAD_TRUKKET: {
      beskrivelse: 'ferdigBehandlet.status.beskrivelse.søknadTrukket',
    },
  },
};
