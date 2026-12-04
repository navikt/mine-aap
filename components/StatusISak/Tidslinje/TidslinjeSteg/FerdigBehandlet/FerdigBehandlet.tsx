import { BodyLong, BodyShort } from '@navikt/ds-react';
import type { BehandlingHendelseFerdigBehandlet } from 'lib/types/apiinternTypes';
import { useTranslations } from 'next-intl';
import { StatusTagOgBeskrivelse } from '../../StatusTagOgBeskrivelse/StatusTagOgBeskrivelse';
import { TidslinjeSteg } from '../TidslinjeSteg';
import type { HendelseStegProps } from '../types';

export interface FerdigBehandletProps {
  steg: HendelseStegProps;
  hendelse: BehandlingHendelseFerdigBehandlet;
}

//TODO: Avklare hvor dato skal hentes fra og legge til i beskrivelse
//TODO: Logikk for switch mellom søknadGodkjent og søknadIkkeGodkjent, avventer API
export function FerdigBehandlet({ steg, hendelse }: FerdigBehandletProps) {
  const t = useTranslations('statusisak.ferdigBehandlet');
  const title =
    hendelse.status === 'SØKNAD_TRUKKET'
      ? t('tittel.trukket')
      : t(hendelse.progresjon === 'FULLFØRT' ? 'tittel.fullført' : 'tittel.aktivOgIkkePåbegynt');
  return (
    <TidslinjeSteg {...{ steg, hendelse }} title={title}>
      <StatusTagOgBeskrivelse navn={hendelse.navn} status={hendelse.status} />
      {hendelse.progresjon === 'FULLFØRT' && <BodyShort>{t('status.tag.søknadFerdigBehandlet')}</BodyShort>}
      <BodyLong>{t('beskrivelse')}</BodyLong>
    </TidslinjeSteg>
  );
}
