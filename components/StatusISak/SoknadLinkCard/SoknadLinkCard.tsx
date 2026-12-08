import { Button, Heading, Link } from '@navikt/ds-react';
import {
  LinkCard,
  LinkCardAnchor,
  LinkCardDescription,
  LinkCardFooter,
  LinkCardIcon,
  LinkCardTitle,
} from '@navikt/ds-react/LinkCard';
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
  heading = 'Dine muligheter',
  title = 'Søk om AAP',
  description = 'Trenger du hjelp fra Nav på grunn av sykdom eller skade, kan AAP være aktuelt for deg.',
  sokLabel = 'Søk her',
  lesMerLabel = 'Les mer om AAP',
}: SoknadLinkCardProps) {
  const headingId = useId();

  return (
    <section className={styles.container} aria-labelledby={headingId}>
      <Heading id={headingId} level="2" size="xsmall" className={styles.heading}>
        {heading}
      </Heading>
      <div className={styles.panel}>
        <LinkCard className={styles.card} arrow={false}>
          <LinkCardIcon className={styles.illustration}>
            <SoknadIllustrasjon />
          </LinkCardIcon>
          <LinkCardTitle as="h3" className={styles.title}>
            {title}
          </LinkCardTitle>
          <LinkCardDescription className={styles.description}>{description}</LinkCardDescription>
          <LinkCardFooter className={styles.footer}>
            <LinkCardAnchor asChild>
              <Button as="a" role="link" href={href} variant="primary" data-color="accent" className={styles.button}>
                {sokLabel}
              </Button>
            </LinkCardAnchor>
          </LinkCardFooter>
        </LinkCard>
        <Link href={lesMerHref} className={styles.readMore}>
          {lesMerLabel}
        </Link>
      </div>
    </section>
  );
}
