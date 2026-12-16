import { PageBlock } from '@navikt/ds-react/Page';
import { redirect } from 'i18n/routing';
import { unleashService } from 'lib/services/unleash/unleashService';
import type { ReactNode } from 'react';

export default async function OversiktLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!unleashService.isEnabled('StatusISakLansering')) {
    redirect({ href: '/', locale });
  }
  return (
    <PageBlock width="md" gutters>
      {children}
    </PageBlock>
  );
}
