import { CalendarIcon, TasklistSendIcon, UploadIcon } from '@navikt/aksel-icons';
import { Heading } from '@navikt/ds-react';
import { LinkCard, LinkCardAnchor, LinkCardIcon, LinkCardTitle } from '@navikt/ds-react/LinkCard';
import { getRequiredEnv } from 'lib/utils/environments';
import { useLocale, useTranslations } from 'next-intl';
import styles from './ArenaLenkeliste.module.css';

export const ArenaLenkeliste = () => {
  const locale = useLocale();
  const t = useTranslations('');

  return (
    <section className={styles.container}>
      <Heading size="xsmall" level="2" className={styles.heading}>
        {t('statusisak.arenaLenkeliste.tittel')}
      </Heading>
      <ul className={styles.list}>
        <li>
          <LinkCard className={styles.card} arrow={false}>
            <LinkCardIcon className={styles.icon}>
              <CalendarIcon aria-hidden />
            </LinkCardIcon>
            <LinkCardTitle>
              <LinkCardAnchor className={styles.title} href={`/aap/mine-aap/${locale}/soknader/`}>
                {t('statusisak.arenaLenkeliste.innsendteSøknader')}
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
              <LinkCardAnchor className={styles.title} href={t('forside.mottattSøknad.link')}>
                {t('statusisak.arenaLenkeliste.naarViHarFaattEnSoknad')}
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
                href="https://www.nav.no/saksbehandlingstider#arbeidsavklaringspenger-aap"
              >
                {t('statusisak.arenaLenkeliste.saksbehandlingstider')}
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
              <LinkCardAnchor className={styles.title} href={getRequiredEnv('SOKNAD_URL')}>
                {t('statusisak.arenaLenkeliste.sokPaaNytt')}
              </LinkCardAnchor>
            </LinkCardTitle>
          </LinkCard>
        </li>
      </ul>
    </section>
  );
};
