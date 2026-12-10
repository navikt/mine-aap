import { Button, Heading, Link } from '@navikt/ds-react';
import {
  LinkCard,
  LinkCardAnchor,
  LinkCardDescription,
  LinkCardFooter,
  LinkCardIcon,
  LinkCardTitle,
} from '@navikt/ds-react/LinkCard';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { SoknadIllustrasjon } from './SoknadIllustrasjon';
import styles from './SoknadLinkCard.module.css';

export interface SoknadLinkCardProps {
  href?: string;
  lesMerHref?: string;
  heading?: string;
  title?: string;
  description?: string;
  sokLabel?: string;
  lesMerLabel?: string;
}

export function SoknadLinkCard({
  href = 'https://www.nav.no/aap#sok',
  lesMerHref = 'https://www.nav.no/aap',
}: SoknadLinkCardProps) {
  const headingId = useId();
  const t = useTranslations('statusisak.soknadLinkCard');

  return (
    <section aria-labelledby={headingId}>
      <Heading id={headingId} level="2" size="xsmall" className={styles.heading}>
        {t('heading')}
      </Heading>
      <div className={styles.panel}>
        <LinkCard className={styles.card} arrow={false}>
          <LinkCardIcon className={styles.illustration}>
            <SoknadIllustrasjon />
          </LinkCardIcon>
          <LinkCardTitle as="h3" className={styles.title}>
            {t('tittel')}
          </LinkCardTitle>
          <LinkCardDescription className={styles.description}>{t('beskrivelse')}</LinkCardDescription>
          <LinkCardFooter className={styles.footer}>
            <LinkCardAnchor asChild>
              <Button as="a" role="link" href={href} variant="primary" data-color="accent" className={styles.button}>
                {t('sokLabel')}
              </Button>
            </LinkCardAnchor>
          </LinkCardFooter>
        </LinkCard>
        <Link href={lesMerHref} className={styles.readMore}>
          {t('lesMerLabel')}
        </Link>
      </div>
    </section>
  );
}
