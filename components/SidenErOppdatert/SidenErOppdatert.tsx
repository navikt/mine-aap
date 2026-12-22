'use client';

import { InformationSquareIcon } from '@navikt/aksel-icons';
import { InfoCard } from '@navikt/ds-react';
import { useTranslations } from 'next-intl';

export const SidenErOppdatert = () => {
  const t = useTranslations('forside.sidenErEndret');
  return (
    <InfoCard data-color="info">
      <InfoCard.Header icon={<InformationSquareIcon aria-hidden />}>
        <InfoCard.Title>{t('title')}</InfoCard.Title>
      </InfoCard.Header>
      <InfoCard.Content>{t('message')}</InfoCard.Content>
    </InfoCard>
  );
};
