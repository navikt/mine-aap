import { Heading, Tag } from '@navikt/ds-react';
import {
  LinkCard,
  LinkCardAnchor,
  LinkCardDescription,
  LinkCardFooter,
  LinkCardTitle,
} from '@navikt/ds-react/LinkCard';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import styles from './BehandlingsLinkCard.module.css';

export interface BehandlingsLinkCardProps {
  href: string;
  title: string;
  ferdigBehandlet: string;
  status?: string;
  heading?: string;
  ferdigBehandletLabel?: string;
}

export function BehandlingsLinkCard({ href, title, ferdigBehandlet, status }: BehandlingsLinkCardProps) {
  const headingId = useId();
  const t = useTranslations('statusisak.behandlingLinkCard');

  return (
    <section aria-labelledby={headingId}>
      <Heading id={headingId} level="2" size="xsmall" className={styles.heading}>
        {t('tittel')}
      </Heading>
      <LinkCard className={styles.card}>
        <LinkCardTitle as="h3" className={styles.title}>
          <LinkCardAnchor href={href}>{title}</LinkCardAnchor>
        </LinkCardTitle>
        <LinkCardDescription className={styles.description}>
          {t('svarDatoTekst')} {ferdigBehandlet}
        </LinkCardDescription>
        {status && (
          <LinkCardFooter className={styles.footer}>
            <Tag className={styles.status} variant="info" size="medium">
              {status}
            </Tag>
          </LinkCardFooter>
        )}
      </LinkCard>
    </section>
  );
}
