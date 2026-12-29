'use client';

import { BodyShort, VStack } from '@navikt/ds-react';
import { EttersendelseVelger } from 'components/EttersendelseVelger/EttersendelseVelger';
import { EttersendingMedFileUploadAksel } from 'components/fileuploadaksel/EttersendingMedFileUploadAksel';
import type { SoknadMedEttersendinger } from 'lib/types/types';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

interface EttersendelseProps {
  søknader: SoknadMedEttersendinger[];
}
export const Ettersendelse = ({ søknader }: EttersendelseProps) => {
  const t = useTranslations('ettersendelse');
  const [valgtInnsending, setValgtInnsending] = useState<string>(søknader.at(0)?.innsendingsId || 'ANNET');
  return (
    <VStack gap={'space-0'}>
      {søknader.length > 0 ? (
        <EttersendelseVelger
          valgtEttersendelse={valgtInnsending}
          onEttersendelseValg={setValgtInnsending}
          søknader={søknader}
        />
      ) : (
        <BodyShort spacing>{t('ingenSøknaderÅKnytteTil')}</BodyShort>
      )}
      <EttersendingMedFileUploadAksel søknadId={valgtInnsending === 'ANNET' ? null : valgtInnsending} />
    </VStack>
  );
};
