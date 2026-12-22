import { BodyShort } from '@navikt/ds-react';
import { useTranslations } from 'next-intl';
import styles from './DokumentNotFound.module.css';

const IngenDokumenter = () => {
  const t = useTranslations('statusisak.hendelse.dokument');

  return (
    <div className={styles.container}>
      <BodyShort size="medium">{t('ingenDokumenter')}</BodyShort>
    </div>
  );
};

export default IngenDokumenter;
