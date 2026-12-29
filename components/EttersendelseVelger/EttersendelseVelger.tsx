'use client';

import { BodyShort, Heading, Radio, RadioGroup, VStack } from '@navikt/ds-react';
import type { SoknadMedEttersendinger } from 'lib/types/types';
import { formatShortDate, formatTime } from 'lib/utils/date';
import { useTranslations } from 'next-intl';
import type { Dispatch, SetStateAction } from 'react';

interface EttersendelseVelgerProps {
  valgtEttersendelse: string;
  onEttersendelseValg: Dispatch<SetStateAction<string>>;
  søknader: SoknadMedEttersendinger[];
}

export const EttersendelseVelger = ({
  søknader,
  onEttersendelseValg,
  valgtEttersendelse,
}: EttersendelseVelgerProps) => {
  const t = useTranslations();
  return (
    <VStack>
      <Heading size={'medium'} level={'2'}>
        {'Hva vil du ettersende?'}
      </Heading>
      <RadioGroup hideLegend legend="Hva vil du ettersende?" value={valgtEttersendelse} onChange={onEttersendelseValg}>
        {søknader.map((søknad) => (
          <Radio key={søknad.innsendingsId} value={søknad.innsendingsId}>
            <BodyShort>
              {t('ettersendelse.dokumentasjonTilSøknad', {
                dato: formatShortDate(søknad.mottattDato),
                klokkeslett: formatTime(søknad.mottattDato),
              })}
            </BodyShort>
          </Radio>
        ))}
        <Radio value={'ANNET'}>Annet</Radio>
      </RadioGroup>
    </VStack>
  );
};
