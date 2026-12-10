import { Box, LocalAlert, VStack } from '@navikt/ds-react';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import DokumentNotFound from 'components/StatusISak/Dokumentvisning/DokumentNotFound/DokumentNotFound';
import SingleJournalpost from 'components/StatusISak/Dokumentvisning/SingleJournalpost';
import { redirect } from 'i18n/routing';
import { hentAlleJournalposter } from 'lib/services/oppslagService';
import { isError } from 'lib/utils/api-fetch';
import { isProduction } from 'lib/utils/environments';

interface PageParams {
  locale: string;
  journalpostId: string;
}

export default async function Page({ params }: { params: Promise<PageParams> }) {
  const { locale, journalpostId } = await params;

  if (isProduction()) {
    redirect({ href: '/', locale });
  }

  const alleJournalposter = await hentAlleJournalposter();

  if (isError(alleJournalposter)) {
    return <LocalAlert status="error">Noe gikk galt ved henting av dokumenter</LocalAlert>;
  }

  const journalpost = alleJournalposter.data.find((item) => item.journalpostId === journalpostId);

  return (
    <Box asChild paddingBlock="space-24" paddingInline="space-16" background="raised">
      <VStack gap="space-24">
        <Breadcrumbs
          breadcrumbItems={[
            { label: 'Min side', href: '/minside' },
            { label: 'AAP', href: `/aap/mine-aap/${locale}/oversikt/` },
            { label: 'Dokumenter', href: `/aap/mine-aap/${locale}/oversikt/dokumenter/` },
          ]}
        />
        {journalpost ? <SingleJournalpost journalpost={journalpost} /> : <DokumentNotFound />}
      </VStack>
    </Box>
  );
}
