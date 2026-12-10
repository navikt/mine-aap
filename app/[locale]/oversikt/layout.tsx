import { PageBlock } from '@navikt/ds-react/Page';
import type { ReactNode } from 'react';

export default function OversiktLayout({ children }: { children: ReactNode }) {
  return (
    <PageBlock width="md" gutters>
      {children}
    </PageBlock>
  );
}
