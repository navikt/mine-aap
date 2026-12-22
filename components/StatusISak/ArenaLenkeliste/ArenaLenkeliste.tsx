import { CalendarIcon, TasklistSendIcon, UploadIcon } from '@navikt/aksel-icons';
import { Heading } from '@navikt/ds-react';
import { LinkCard, LinkCardAnchor, LinkCardIcon, LinkCardTitle } from '@navikt/ds-react/LinkCard';
import { useTranslations } from 'next-intl';
import styles from './ArenaLenkeliste.module.css';

//TODO: Legge inn riktige URLer

export const ArenaLenkeliste = () => {
  const t = useTranslations('statusisak.arenaLenkeliste');

  return (
    <section className={styles.container}>
      <Heading size="xsmall" level="4" className={styles.heading}>
        {t('tittel')}
      </Heading>
      <ul className={styles.list}>
        <li>
          <LinkCard className={styles.card} arrow={false}>
            <LinkCardIcon className={styles.icon}>
              <CalendarIcon aria-hidden />
            </LinkCardIcon>
            <LinkCardTitle>
              <LinkCardAnchor className={styles.title} href="/eksempel">
                {t('innsendteSøknader')}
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
                {t('naarViHarFaattEnSoknad')}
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
                {t('saksbehandlingstider')}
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
                {t('sokPaaNytt')}
              </LinkCardAnchor>
            </LinkCardTitle>
          </LinkCard>
        </li>
      </ul>
    </section>
  );
};
