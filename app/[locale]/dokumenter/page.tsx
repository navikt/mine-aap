import { BodyLong, Heading, LocalAlert, VStack } from '@navikt/ds-react';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { DokumentList } from 'components/StatusISak/Dokumentvisning/DokumentList/DokumentList';
import IngenDokumenter from 'components/StatusISak/Dokumentvisning/DokumentNotFound/IngenDokumenter';
import { hentAlleJournalposter } from 'lib/services/oppslagService';
import { isError } from 'lib/utils/api-fetch';

interface PageParams {
  locale: string;
}
const Page = async ({ params }: Readonly<{ params: Promise<PageParams> }>) => {
  const { locale } = await params;

  const alleJournalposter = await hentAlleJournalposter();

  if (isError(alleJournalposter)) {
    return <LocalAlert status="error">{'Noe gikk galt ved henting av dokumenter'}</LocalAlert>;
  }

  const ingenDokumenter = alleJournalposter.data?.length === 0;

  return (
    <VStack gap={'space-16'}>
      <Breadcrumbs
        breadcrumbItems={[
          { label: 'Min side', href: '/minside' },
          { label: 'AAP', href: `/aap/mine-aap/${locale}/` },
        ]}
      />
      <Heading level={'1'} size={'xlarge'}>
        {'Dokumenter'}
      </Heading>
      <BodyLong>{'Her ser du alle dokumenter i AAP-saken din.'}</BodyLong>
      {ingenDokumenter ? (
        <IngenDokumenter />
      ) : (
        <DokumentList alleJournalposter={alleJournalposter.data} locale={locale} />
      )}
    </VStack>
  );
};

export default Page;
