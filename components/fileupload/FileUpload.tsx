'use client';

import { Alert, BodyShort, Button, Heading, Select } from '@navikt/ds-react';
import { FileInputInnsending, type Vedlegg } from 'components/FileUploadInnsending/FileInputInnsending';
import type { FormError } from 'components/FormErrorSummary/FormErrorSummary';
import styles from 'components/fileupload/FileUpload.module.css';
import { Section } from 'components/Section/Section';
import type { Ettersendelse, VedleggType } from 'lib/types/types';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

interface Props {
  søknadId?: string;
  krav: VedleggType;
  addError: (errors: FormError[]) => void;
  deleteError: (vedlegg: Vedlegg) => void;
  setErrorSummaryFocus: () => void;
  onSuccess: (krav: VedleggType) => void;
}

const findErrors = (vedlegg: Vedlegg[], krav: string) =>
  vedlegg
    .filter((file) => file.errorMessage)
    .map((errorFile) => {
      return {
        path: krav,
        message: errorFile.errorMessage,
        id: errorFile.vedleggId,
      };
    });

export const FileUpload = ({ søknadId, krav, addError, deleteError, onSuccess, setErrorSummaryFocus }: Props) => {
  const t = useTranslations('ettersendelse');

  const { locale = 'nb' } = useParams<{ locale: string }>();

  const [files, setFiles] = useState<Vedlegg[]>([]);
  const [fileCategories, setFileCategories] = useState<Record<string, string>>({});
  const [categoryErrors, setCategoryErrors] = useState<Record<string, string>>({});
  const [harLastetOppEttersending, setHarLastetOppEttersending] = useState<boolean>(false);
  const [harEttersendingError, setHarEttersendingError] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [shouldFocusErrorSummary, setShouldFocusErrorSummary] = useState<boolean>(false);

  useEffect(() => {
    if (shouldFocusErrorSummary) {
      setErrorSummaryFocus();
      setShouldFocusErrorSummary(false);
    }
  }, [setErrorSummaryFocus, shouldFocusErrorSummary]);

  const kravErAnnet = krav === 'ANNET';
  const successWrapperKlassenavn = kravErAnnet ? styles.successWrapperAnnet : styles.successWrapper;
  const harFeilmeldinger = files.some((file) => file.errorMessage);
  const visSendInnKnapp = !harLastetOppEttersending && files.length > 0;

  const onClick = async () => {
    const filesWithoutCategory = files.filter((file) => !file.errorMessage && !fileCategories[file.vedleggId]);
    const newCategoryErrors = filesWithoutCategory.filter((file) => !categoryErrors[file.vedleggId]);

    if (newCategoryErrors.length > 0) {
      const newErrors = newCategoryErrors.map((file) => ({
        path: `kategori-${krav}-${file.vedleggId}`,
        id: file.vedleggId,
        message: `Velg kategori for ${file.name}.`,
      }));
      setCategoryErrors((currentErrors) => ({
        ...currentErrors,
        ...Object.fromEntries(newCategoryErrors.map((file) => [file.vedleggId, 'Du må velge en kategori.'])),
      }));
      addError(newErrors);
    }

    if (harFeilmeldinger || filesWithoutCategory.length > 0) {
      setShouldFocusErrorSummary(true);
      return;
    }

    setIsUploading(true);
    const ettersendelse: Ettersendelse = {
      ...(søknadId && { søknadId: søknadId }),
      totalFileSize: files.reduce((acc, curr) => acc + curr.size, 0),
      ettersendteVedlegg: [
        {
          vedleggType: krav,
          ettersending: files.map((file) => file.vedleggId),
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
        setFiles([]);
        setFileCategories({});
        setCategoryErrors({});
        setHarLastetOppEttersending(true);
        onSuccess(krav);
      } else {
        setHarEttersendingError(true);
      }
    } catch (err) {
      console.log(err);
      setHarEttersendingError(true);
    }
    setIsUploading(false);
  };

  return (
    <Section>
      <div className={styles.fileinputWrapper}>
        {(!harLastetOppEttersending || kravErAnnet) && (
          <FileInputInnsending
            heading={t(`vedleggstyper.${krav}.heading`)}
            ingress={t(`vedleggstyper.${krav}.description`)}
            readAttachmentUrl={`/aap/mine-aap/${locale}/vedlegg/`}
            onUpload={(vedlegg) => {
              if (harLastetOppEttersending) {
                setHarLastetOppEttersending(false);
              }
              const errors = findErrors(vedlegg, krav);
              errors && addError(errors);
              setFiles((currentFiles) => [...currentFiles, ...vedlegg]);
            }}
            onDelete={(vedlegg) => {
              if (vedlegg.errorMessage || categoryErrors[vedlegg.vedleggId]) {
                deleteError(vedlegg);
              }

              setFiles((currentFiles) => currentFiles.filter((file) => file.vedleggId !== vedlegg.vedleggId));
              setCategoryErrors((currentErrors) => {
                const remainingErrors = { ...currentErrors };
                delete remainingErrors[vedlegg.vedleggId];
                return remainingErrors;
              });
              setFileCategories((currentCategories) => {
                const remainingCategories = { ...currentCategories };
                delete remainingCategories[vedlegg.vedleggId];
                return remainingCategories;
              });
            }}
            deleteUrl={'/aap/mine-aap/api/vedlegginnsending/slett/?uuid='}
            uploadUrl={'/aap/mine-aap/api/vedlegginnsending/lagre/'}
            files={files}
            renderFileDetails={(file) => (
              <Select
                id={`kategori-${krav}-${file.vedleggId}`}
                label={`Kategori for ${file.name}`}
                size="small"
                aria-required="true"
                value={fileCategories[file.vedleggId] ?? ''}
                error={categoryErrors[file.vedleggId]}
                onChange={(event) => {
                  const category = event.target.value;
                  setFileCategories((currentCategories) => ({
                    ...currentCategories,
                    [file.vedleggId]: category,
                  }));
                  if (category && categoryErrors[file.vedleggId]) {
                    deleteError(file);
                    setCategoryErrors((currentErrors) => {
                      const remainingErrors = { ...currentErrors };
                      delete remainingErrors[file.vedleggId];
                      return remainingErrors;
                    });
                  }
                }}
              >
                <option value="">Velg kategori</option>
                <option value="Kategori 1">Kategori 1</option>
                <option value="Kategori 2">Kategori 2</option>
                <option value="Kategori 3">Kategori 3</option>
              </Select>
            )}
          />
        )}
        {harLastetOppEttersending && (
          <div className={successWrapperKlassenavn}>
            {!kravErAnnet && (
              <>
                <Heading size={'medium'}>{t(`vedleggstyper.${krav}.heading`)}</Heading>
                <BodyShort>{t(`vedleggstyper.${krav}.description`)}</BodyShort>
              </>
            )}
            <Alert variant="success">
              {kravErAnnet ? (
                <BodyShort>
                  Takk! Dokumentasjonen er nå sendt inn! Har du flere dokumenter du ønsker å sende, kan du laste de opp
                  over.
                </BodyShort>
              ) : (
                <BodyShort>
                  Takk! Dokumentasjonen er nå sendt inn! Har du flere dokumenter du ønsker å sende, kan du laste de opp
                  under &quot;Annen dokumentasjon&quot;.
                </BodyShort>
              )}
            </Alert>
          </div>
        )}
        {harEttersendingError && (
          <div className={styles.successWrapper}>
            <Alert variant="error">
              Beklager, vi har litt rusk i Navet. Du kan prøve på nytt om et par minutter, eller sende inn
              dokumentasjonen på papir.
            </Alert>
          </div>
        )}
        {visSendInnKnapp && (
          <Button onClick={onClick} loading={isUploading} className={styles.sendButton}>
            Send inn
          </Button>
        )}
      </div>
    </Section>
  );
};
