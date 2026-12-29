import { BodyLong, Heading } from '@navikt/ds-react';
import { useTranslations } from 'next-intl';
import styles from './KlageInformasjonstekst.module.css';

export const KlageInformasjonstekst = () => {
  const t = useTranslations('statusisak.klageInformasjonstekst');

  return (
    <article className={styles.container}>
      <Heading level="2" size="medium" spacing>
        {t('klageTittel')}
      </Heading>
      <BodyLong size="medium">{t('klageInformasjonstekst')}</BodyLong>
    </article>
  );
};
