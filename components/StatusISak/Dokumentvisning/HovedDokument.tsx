import { EyeSlashIcon, FilePdfIcon } from '@navikt/aksel-icons';
import { BodyShort, Detail } from '@navikt/ds-react';
import { readableFileSize } from 'components/StatusISak/Dokumentvisning/readableFilesize';
import type { Journalpost } from 'lib/types/types';
import documentStyles from './HovedDokument.module.css';

interface Props {
  journalpost: Journalpost;
  hovedDokumentUrl: string;
}
export const HovedDokument = ({ journalpost, hovedDokumentUrl }: Props) => {
  return (
    <>
      {journalpost?.dokument.brukerHarTilgang ? (
        <a className={documentStyles.card} href={hovedDokumentUrl} lang="nb">
          <span className={documentStyles.icon}>
            <FilePdfIcon aria-hidden="true" />
          </span>
          <span className={documentStyles.content}>
            <span className={documentStyles.title}>{`Åpne ${journalpost.dokument.tittel.toLowerCase()}`}</span>
            <Detail as="span" className={documentStyles.size}>
              {readableFileSize(journalpost.dokument.filstorrelse)}
            </Detail>
          </span>
        </a>
      ) : (
        <div className={`${documentStyles.card} ${documentStyles.unavailableCard}`}>
          <div className={documentStyles.icon}>
            <EyeSlashIcon fontSize="1.5rem" />
          </div>
          <div className={documentStyles.content}>
            <div className={documentStyles.tittelIkkeTilgang}>
              <BodyShort size="medium" lang="nb">
                {journalpost?.dokument.tittel}
              </BodyShort>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
