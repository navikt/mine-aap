import { ArrowRightIcon } from '@navikt/aksel-icons';
import { Heading, Tag } from '@navikt/ds-react';
import {
  LinkCard,
  LinkCardAnchor,
  LinkCardDescription,
  LinkCardFooter,
  LinkCardTitle,
} from '@navikt/ds-react/LinkCard';
import { useId } from 'react';
import styles from './BehandlingsLinkCard.module.css';

export interface BehandlingsLinkCardProps {
  href: string;
  title: string;
  mottatt: string;
  ferdigBehandlet: string;
  status: string;
  heading?: string;
  mottattLabel?: string;
  ferdigBehandletLabel?: string;
}

export function BehandlingsLinkCard({
  href,
  title,
  mottatt,
  ferdigBehandlet,
  status,
  heading = 'Under behandling',
  mottattLabel = 'Mottatt',
  ferdigBehandletLabel = 'Ferdig behandlet',
}: BehandlingsLinkCardProps) {
  const headingId = useId();

  return (
    <section className={styles.container} aria-labelledby={headingId}>
      <Heading id={headingId} level="2" size="xsmall" className={styles.heading}>
        {heading}
      </Heading>
      <LinkCard className={styles.card}>
        <LinkCardTitle as="h3" className={styles.title}>
          <LinkCardAnchor href={href}>{title}</LinkCardAnchor>
        </LinkCardTitle>
        <LinkCardDescription className={styles.description}>
          <span>
            {mottattLabel} {mottatt}
          </span>
          <ArrowRightIcon aria-hidden className={styles.dateArrow} />
          <span>
            {ferdigBehandletLabel} {ferdigBehandlet}
          </span>
        </LinkCardDescription>
        <LinkCardFooter className={styles.footer}>
          <Tag className={styles.status} variant="info" size="medium">
            {status}
          </Tag>
        </LinkCardFooter>
      </LinkCard>
    </section>
  );
}
