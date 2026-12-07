import { Alert, BodyLong, Heading, VStack } from '@navikt/ds-react';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { DokumentList } from 'components/StatusISak/Dokumentvisning/DokumentList/DokumentList';
import { redirect } from 'i18n/routing';
import { hentAlleJournalposter } from 'lib/services/oppslagService';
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

  const alleJournalposter = await hentAlleJournalposter();

  if (isError(alleJournalposter)) {
    return <Alert variant={'error'}>{'Noe gikk galt ved henting av behandlinger'}</Alert>;
  }

  return (
    <VStack gap={'space-16'}>
      <Breadcrumbs
        breadcrumbItems={[
          { label: 'Min side', href: '/minside' },
          { label: 'AAP', href: '/aap/mine-aap/nb/oversikt/' },
        ]}
      />
      <Heading level={'1'} size={'xlarge'}>
        {'Dokumenter'}
      </Heading>
      <BodyLong>{'Her ser du alle dokumenter i AAP-saken din som er registrert på Charlie Jensen'}</BodyLong>
      <DokumentList alleJournalposter={alleJournalposter.data} locale={locale} />
    </VStack>
  );
};

export default Page;
