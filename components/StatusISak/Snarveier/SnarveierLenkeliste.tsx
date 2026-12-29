import { CalendarIcon, TasklistSendIcon, UploadIcon } from '@navikt/aksel-icons';
import { Heading } from '@navikt/ds-react';
import { LinkCard, LinkCardAnchor, LinkCardIcon, LinkCardTitle } from '@navikt/ds-react/LinkCard';
import { getRequiredEnv } from 'lib/utils/environments';
import { useTranslations } from 'next-intl';
import styles from './SnarveierLenkeliste.module.css';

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
              <LinkCardAnchor className={styles.title} href={getRequiredEnv('MELDEKORT_URL')}>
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
              <LinkCardAnchor className={styles.title} href="/aap/mine-aap/ettersendelse">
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
              <LinkCardAnchor
                className={styles.title}
                href="https://innboks.nav.no/s/beskjed-til-oss?category=Endring-aap"
              >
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
              <LinkCardAnchor className={styles.title} href="https://www.nav.no/aap#klage">
                {t('sendKlage')}
              </LinkCardAnchor>
            </LinkCardTitle>
          </LinkCard>
        </li>
      </ul>
    </section>
  );
};
