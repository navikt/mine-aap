'use client';

import {
  type FileObject,
  type FileRejected,
  type FileRejectionReason,
  FileUpload,
  Heading,
  VStack,
} from '@navikt/ds-react';
import ScanningGuide from 'components/ScanningGuide';
import { errorHasMessage } from 'lib/utils/error';
import { useTranslations } from 'next-intl';
import { type Dispatch, type SetStateAction, useEffect, useState } from 'react';
import { v4 as uuidV4 } from 'uuid';
import styles from './FileUploadAksel.module.css';

export interface FileWithId {
  file: File;
  vedleggId: string;
  errorMessage: string;
}
export interface FilUnderOpplasting {
  id: string;
  file: File;
}
const MAX_SIZE_MB = 50;
const MAX_SIZE = MAX_SIZE_MB * 1024 * 1024; // 50mb
const MAX_TOTAL_SIZE = MAX_SIZE_MB * 1024 * 1024; // 50mb

const errors: Record<FileRejectionReason, string> = {
  fileType: 'Filformatet støttes ikke',
  fileSize: `Filen er større enn ${MAX_SIZE_MB} MB`,
};
interface Props {
  uploadedFiles: FileWithId[];
  setUploadedFiles: Dispatch<SetStateAction<FileWithId[]>>;
  setIsError: Dispatch<SetStateAction<boolean>>;
  filerUnderOpplasting: FilUnderOpplasting[];
  setFilerUnderOpplasting: Dispatch<SetStateAction<FilUnderOpplasting[]>>;
  disabled?: boolean;
}
export const FileUploadAksel = ({
  uploadedFiles,
  setUploadedFiles,
  setIsError,
  filerUnderOpplasting,
  setFilerUnderOpplasting,
  disabled,
}: Props) => {
  const t = useTranslations('filopplasting.fileinput');
  function feilmeldingForSubstatus(substatus: string) {
    switch (substatus) {
      case 'PASSWORD_PROTECTED':
        return t('fileInputErrors.passordbeskyttet');
      case 'VIRUS':
        return t('fileInputErrors.virus');
      case 'SIZE':
        return t('fileInputErrors.size');
      default:
        return t('fileInputErrors.default422');
    }
  }

  const settFeilmelding = (statusCode: number, substatus = '') => {
    switch (statusCode) {
      case 422:
        return feilmeldingForSubstatus(substatus);
      case 413:
        return t('fileInputErrors.fileTooLarge');
      case 415:
        return t('fileInputErrors.unsupportedMediaType');
      default:
        return t('fileInputErrors.other');
    }
  };
  const totalUploadedSize = uploadedFiles.reduce((acc, curr) => acc + curr.file.size, 0);
  const totalUnderOpplastingSize = filerUnderOpplasting.reduce((acc, curr) => acc + curr.file.size, 0);
  const [rejectedFiles, setRejectedFiles] = useState<FileRejected[]>([]);

  useEffect(() => {
    setIsError(rejectedFiles.length !== 0);
  }, [rejectedFiles, setIsError]);

  function removeRejectedFile(fileToRemove: FileObject) {
    setRejectedFiles((prev) => prev.filter((file) => file !== fileToRemove));
  }
  function removeUploadedFile(fileToRemove: FileWithId) {
    setUploadedFiles((prev) => prev.filter((file) => file.vedleggId !== fileToRemove.vedleggId));
  }

  async function lastOppFil(file: File): Promise<FileWithId> {
    const uploadResult: FileWithId = {
      vedleggId: uuidV4(),
      errorMessage: '',
      file: file,
    };
    const data = new FormData();
    data.append('vedlegg', file);
    try {
      const res = await fetch('/aap/mine-aap/api/vedlegginnsending/lagre/', {
        method: 'POST',
        body: data,
      });
      const resData = res.headers.get('content-type')?.includes('application/json') ? await res.json() : {};

      if (res.ok) {
        uploadResult.vedleggId = resData.filId;
      } else {
        uploadResult.errorMessage = settFeilmelding(res.status, resData.substatus);
      }
    } catch (err) {
      uploadResult.errorMessage = errorHasMessage(err) ? err.message : 'nettverksfeil';
    }
    return uploadResult;
  }

  return (
    <VStack gap="space-16">
      <Heading size={'medium'} level={'2'}>
        {'Last opp fil(er)'}
      </Heading>
      <ScanningGuide />
      <FileUpload.Dropzone
        label={'Last opp fil(er)'}
        className={styles.dropzone}
        description={`Du kan laste opp PNG-, JPG-, og PDF-filer. Maks total størrelse ${MAX_SIZE_MB} MB.`}
        accept=".png,.jpg,.pdf"
        maxSizeInBytes={MAX_SIZE}
        disabled={disabled}
        onSelect={async (newFiles, { accepted }) => {
          const totalSizeNewFiles = accepted.reduce((acc, file) => acc + file.size, 0);
          if (totalSizeNewFiles + totalUploadedSize + totalUnderOpplastingSize > MAX_TOTAL_SIZE) {
            setRejectedFiles(
              accepted.map((file) => ({ error: true, file, reasons: ['Total filstørrelse er for stor'] }))
            );
            return;
          }
          setRejectedFiles((prev) => [...prev, ...newFiles.filter((f): f is FileRejected => f.error)]);

          const nyeFiler = accepted.map((file) => ({ id: uuidV4(), file }));
          setFilerUnderOpplasting((prev) => [...prev, ...nyeFiler]);

          await Promise.all(
            nyeFiler.map(async ({ id, file }) => {
              const resultat = await lastOppFil(file);
              setFilerUnderOpplasting((prev) => prev.filter((f) => f.id !== id));
              if (resultat.errorMessage) {
                setRejectedFiles((prev) => [...prev, mapToFileObject(resultat)]);
              } else {
                setUploadedFiles((prev) => [...prev, resultat]);
              }
            })
          );
        }}
      />
      {(uploadedFiles.length > 0 || filerUnderOpplasting.length > 0) && (
        <VStack gap="space-8">
          <Heading level="3" size="xsmall">
            {`Vedlegg som er klare til innsending (${uploadedFiles.length} filer, totalt ${(totalUploadedSize / (1024 * 1024)).toFixed(2)} MB)`}
          </Heading>
          <VStack as="ul" gap="space-12">
            {uploadedFiles.map((file) => (
              <FileUpload.Item
                as="li"
                key={file.vedleggId}
                file={file.file}
                button={
                  disabled
                    ? undefined
                    : {
                        action: 'delete',
                        onClick: () => removeUploadedFile(file),
                      }
                }
              />
            ))}
            {filerUnderOpplasting.map(({ id, file }) => (
              <FileUpload.Item as="li" key={id} file={file} status="uploading" />
            ))}
          </VStack>
        </VStack>
      )}
      {rejectedFiles.length > 0 && (
        <VStack gap="space-8">
          <Heading level="3" size="xsmall">
            Vedlegg med feil
          </Heading>
          <VStack as="ul" gap="space-12">
            {rejectedFiles.map((rejected) => (
              <FileUpload.Item
                as="li"
                key={rejected.file.name}
                file={rejected.file}
                error={errors[rejected.reasons[0] as FileRejectionReason] || rejected.reasons[0]}
                button={
                  disabled
                    ? undefined
                    : {
                        action: 'delete',
                        onClick: () => removeRejectedFile(rejected),
                      }
                }
              />
            ))}
          </VStack>
        </VStack>
      )}
    </VStack>
  );
};

function mapToFileObject(vedlegg: FileWithId): FileRejected {
  return { error: true, file: vedlegg.file, reasons: [vedlegg.errorMessage] } as FileRejected;
}
