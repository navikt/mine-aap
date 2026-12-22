'use client';

import { InformationSquareIcon } from '@navikt/aksel-icons';
import { InfoCard } from '@navikt/ds-react';

export const SidenErOppdatert = () => {
  return (
    <InfoCard data-color="info">
      <InfoCard.Header icon={<InformationSquareIcon aria-hidden />}>
        <InfoCard.Title>Siden er blitt forbedret</InfoCard.Title>
      </InfoCard.Header>
      <InfoCard.Content>
        Informasjonen er plassert litt annerledes, men du finner fremdeles den samme informasjonen som før.
      </InfoCard.Content>
    </InfoCard>
  );
};
