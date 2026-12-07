import { CalendarIcon, TasklistSendIcon, UploadIcon } from '@navikt/aksel-icons';
import { Heading } from '@navikt/ds-react';
import { LinkCard, LinkCardAnchor, LinkCardIcon, LinkCardTitle } from '@navikt/ds-react/LinkCard';
import { useTranslations } from 'next-intl';
import styles from './SnarveierLenkeliste.module.css';

//TODO: Legge inn riktige URLer

export const SnarveierLenkeliste = () => {
  const t = useTranslations('statusisak.snarveier');

  return (
    <section className={styles.container}>
      <Heading size="xsmall" level="4" className={styles.heading}>
        {t('snarveierTittel')}
      </Heading>
      <ul className={styles.list}>
        <li>
          <LinkCard className={styles.card} arrow={false}>
            <LinkCardIcon className={styles.icon}>
              <CalendarIcon aria-hidden />
            </LinkCardIcon>
            <LinkCardTitle>
              <LinkCardAnchor className={styles.title} href="/eksempel">
                {t('meldekort')}
              </LinkCardAnchor>
            </LinkCardTitle>
          </LinkCard>
        </li>
        <li>
          <LinkCard className={styles.card} arrow={false}>
            <LinkCardIcon className={styles.icon}>
              <UploadIcon aria-hidden />
            </LinkCardIcon>
            <LinkCardTitle>
              <LinkCardAnchor className={styles.title} href="/eksempel">
                {t('ettersendDokumentasjon')}
              </LinkCardAnchor>
            </LinkCardTitle>
          </LinkCard>
        </li>
        <li>
          <LinkCard className={styles.card} arrow={false}>
            <LinkCardIcon className={styles.icon}>
              <TasklistSendIcon aria-hidden />
            </LinkCardIcon>
            <LinkCardTitle>
              <LinkCardAnchor className={styles.title} href="/eksempel">
                {t('meldFraOmEndring')}
              </LinkCardAnchor>
            </LinkCardTitle>
          </LinkCard>
        </li>
        <li>
          <LinkCard className={styles.card} arrow={false}>
            <LinkCardIcon className={styles.icon}>
              <TasklistSendIcon aria-hidden />
            </LinkCardIcon>
            <LinkCardTitle>
              <LinkCardAnchor className={styles.title} href="/eksempel">
                {t('sendKlage')}
              </LinkCardAnchor>
            </LinkCardTitle>
          </LinkCard>
        </li>
      </ul>
    </section>
  );
};
