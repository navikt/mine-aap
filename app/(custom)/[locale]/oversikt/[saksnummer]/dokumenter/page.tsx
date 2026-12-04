import { Alert, VStack } from '@navikt/ds-react';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import SingleJournalpost from 'components/StatusISak/Dokumentvisning/SingleJournalpost';
import { TilbakeLink } from 'components/StatusISak/TilbakeLink/TilbakeLink';
import { redirect } from 'i18n/routing';
import { hentJournalposter } from 'lib/services/oppslagService';
import { isError } from 'lib/utils/api-fetch';
import { isProduction } from 'lib/utils/environments';

interface PageParams {
  locale: string;
}
const Page = async ({ params }: Readonly<{ params: Promise<PageParams> }>) => {
  const { locale } = await params;

  if (isProduction()) {
    redirect({
      href: '/',
      locale,
    });
  }
  const journalposter = await hentJournalposter();

  if (isError(journalposter)) {
    return <Alert variant={'error'}>{'Noe gikk galt ved henting av dokumenter'}</Alert>;
  }

  return (
    <VStack gap={'space-16'}>
      <Breadcrumbs
        breadcrumbItems={[
          { label: 'Min side', href: '/minside' },
          { label: 'Oversikt', href: '/aap/mine-aap/nb/oversikt/' },
        ]}
      />
      {journalposter.data.map((journalpost) => (
        <SingleJournalpost key={journalpost.journalpostId} journalpost={journalpost} />
      ))}
      <TilbakeLink />
    </VStack>
  );
};

export default Page;
