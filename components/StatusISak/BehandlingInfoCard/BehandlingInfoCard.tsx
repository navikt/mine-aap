import { BodyShort, Heading, HStack, InfoCard, Tag, VStack } from '@navikt/ds-react';
import { formatDate } from 'lib/utils/date';
import { useTranslations } from 'next-intl';
import styles from './BehandlingInfoCard.module.css';

export interface BehandlingInfoCardProps {
  mottattDato: string;
}

export function BehandlingInfoCard({ mottattDato }: BehandlingInfoCardProps) {
  const t = useTranslations('statusisak.behandlingInfoCard');

  return (
    <InfoCard className={styles.card}>
      <VStack gap={'space-16'}>
        <Heading level={'2'} size={'large'}>
          {t('tittel')}
        </Heading>
        <BodyShort>{t('mottattDatoTekst', { dato: formatDate(mottattDato) })}</BodyShort>
        <HStack>
          <Tag variant="info" size="medium" className={styles.status}>
            {t('statusTag')}
          </Tag>
        </HStack>
      </VStack>
    </InfoCard>
  );
}
