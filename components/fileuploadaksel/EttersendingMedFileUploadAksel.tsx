'use client';

import { BodyShort, Button, Heading, HStack, LocalAlert, Radio, RadioGroup, VStack } from '@navikt/ds-react';
import { FileUploadAksel, type FileWithId, type FilUnderOpplasting } from 'components/fileuploadaksel/FileUploadAksel';
import type { Ettersendelse, SoknadMedEttersendinger } from 'lib/types/types';
import { formatShortDate, formatTime } from 'lib/utils/date';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

interface EttersendingProps {
  søknader: SoknadMedEttersendinger[];
}

export const EttersendingMedFileUploadAksel = ({ søknader }: EttersendingProps) => {
  const t = useTranslations();
  const [isError, setIsError] = useState<boolean>(true);
  const [uploadedFiles, setUploadedFiles] = useState<FileWithId[]>([]);
  const [harLastetOppEttersending, setHarLastetOppEttersending] = useState<boolean>(false);
  const lastetOppEttersendingOgIngenUsendte = harLastetOppEttersending && uploadedFiles.length === 0;
  const [harEttersendingError, setHarEttersendingError] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [filerUnderOpplasting, setFilerUnderOpplasting] = useState<FilUnderOpplasting[]>([]);
  const [valgtInnsendingId, setValgtInnsendingId] = useState<string>(søknader.at(0)?.innsendingsId || 'ANNET');
  const visSendInnKnapp = !lastetOppEttersendingOgIngenUsendte && uploadedFiles.length > 0 && !isError;

  const onSøknadValg = (innsendingId: string) => {
    setValgtInnsendingId(innsendingId);
    setHarLastetOppEttersending(false);
    setHarEttersendingError(false);
  };

  const onSendInnClick = async () => {
    setIsUploading(true);
    setHarEttersendingError(false);
    const sendteVedleggIder = new Set(uploadedFiles.map((file) => file.vedleggId));

    const ettersendelse: Ettersendelse = {
      ...(valgtInnsendingId !== 'ANNET' && { søknadId: valgtInnsendingId }),
      totalFileSize: uploadedFiles.reduce((acc, curr) => acc + curr.file.size, 0),
      ettersendteVedlegg: [
        {
          vedleggType: 'ANNET',
          ettersending: uploadedFiles.map((file) => file.vedleggId),
        },
      ],
    };

    const url = '/aap/mine-aap/api/ettersendelseinnsending/send/';

    try {
      const response = await fetch(url, {
        method: 'POST',
        body: JSON.stringify(ettersendelse),
      });
      if (response.ok) {
        setUploadedFiles((prev) => prev.filter((file) => !sendteVedleggIder.has(file.vedleggId)));
        setHarLastetOppEttersending(true);
      } else {
        setHarEttersendingError(true);
      }
    } catch (_) {
      setHarEttersendingError(true);
    }
    setIsUploading(false);
  };
  return (
    <VStack gap={'space-16'}>
      <VStack>
        <Heading size={'medium'} level={'2'}>
          {'Hva vil du ettersende?'}
        </Heading>
        {søknader.length === 0 ? (
          <BodyShort spacing>{t('ettersendelse.ingenSøknaderÅKnytteTil')}</BodyShort>
        ) : (
          <RadioGroup
            hideLegend
            legend="Hva vil du ettersende?"
            value={valgtInnsendingId}
            onChange={onSøknadValg}
            readOnly={isUploading}
          >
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
        )}
      </VStack>
      <FileUploadAksel
        uploadedFiles={uploadedFiles}
        setUploadedFiles={setUploadedFiles}
        setIsError={setIsError}
        filerUnderOpplasting={filerUnderOpplasting}
        setFilerUnderOpplasting={setFilerUnderOpplasting}
        disabled={isUploading}
      />
      {lastetOppEttersendingOgIngenUsendte && (
        <LocalAlert status="success">
          <LocalAlert.Header>
            <LocalAlert.Title as="h3">Takk! Dokumentasjonen er nå sendt inn!</LocalAlert.Title>
          </LocalAlert.Header>
          <LocalAlert.Content>Har du flere dokumenter du ønsker å sende, kan du laste de opp over.</LocalAlert.Content>
        </LocalAlert>
      )}
      {harEttersendingError && (
        <LocalAlert status="error">
          <LocalAlert.Header>
            <LocalAlert.Title as="h3">Beklager, vi har litt rusk i Navet.</LocalAlert.Title>
          </LocalAlert.Header>
          <LocalAlert.Content>
            Du kan prøve på nytt om et par minutter, eller sende inn dokumentasjonen på papir.
          </LocalAlert.Content>
        </LocalAlert>
      )}
      {visSendInnKnapp && (
        <HStack>
          <Button onClick={onSendInnClick} loading={isUploading || filerUnderOpplasting.length > 0}>
            Send inn
          </Button>
        </HStack>
      )}
    </VStack>
  );
};
