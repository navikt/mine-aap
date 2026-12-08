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
  ferdigBehandlet: string;
  status: string;
  heading?: string;
  ferdigBehandletLabel?: string;
}

export function BehandlingsLinkCard({
  href,
  title,
  ferdigBehandlet,
  status,
  heading = 'Under behandling',
  ferdigBehandletLabel = 'Du får svar innen',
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
          {ferdigBehandletLabel} {ferdigBehandlet}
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
