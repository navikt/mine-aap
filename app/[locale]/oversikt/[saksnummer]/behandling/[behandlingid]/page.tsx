import { Heading, HStack, LocalAlert, VStack } from '@navikt/ds-react';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import ForventetSaksbehandlingstid from 'components/StatusISak/ForventetSaksbehandlingstid/ForventetSaksbehandlingstid';
import { KlageInformasjonstekst } from 'components/StatusISak/KlageInformasjonstekst/KlageInformasjonstekst';
import { Tidslinje } from 'components/StatusISak/Tidslinje/Tidslinje';
import { redirect } from 'i18n/routing';
import { hentBehandling } from 'lib/services/apiInternServiceNew';
import { isError } from 'lib/utils/api-fetch';
import { isProduction } from 'lib/utils/environments';

interface PageParams {
  locale: string;
  saksnummer: string;
  behandlingid: string;
}
const Page = async ({ params }: Readonly<{ params: Promise<PageParams> }>) => {
  const { locale, saksnummer, behandlingid } = await params;
  if (isProduction()) {
    redirect({
      href: '/',
      locale,
    });
  }
  const behandling = await hentBehandling(saksnummer, behandlingid);

  if (isError(behandling)) {
    return <LocalAlert status="error">{'Noe gikk galt ved henting av behandlingen'}</LocalAlert>;
  }

  if (!behandling.data) {
    return <LocalAlert status="error">{'Ingen behandling funnet'}</LocalAlert>;
  }

  const ferdigBehandletDato = '2026-04-15T22:00:00Z';

  return (
    <HStack justify={'center'}>
      <VStack gap={'space-16'}>
        <Breadcrumbs
          breadcrumbItems={[
            { label: 'Min side', href: '/minside' },
            { label: 'AAP', href: `/aap/mine-aap/${locale}/oversikt` },
          ]}
        />
        <Heading level={'1'} size={'xlarge'} spacing>
          {mapBehandlingstypeTilHeading(behandling.data.behandlingType)}
        </Heading>
        <ForventetSaksbehandlingstid ferdigBehandletDato={ferdigBehandletDato} />
        <Tidslinje behandling={behandling.data} />
        <KlageInformasjonstekst />
      </VStack>
    </HStack>
  );
};
function mapBehandlingstypeTilHeading(behandlingsType: string) {
  switch (behandlingsType) {
    case 'SØKNAD':
      return 'Status på søknad om Arbeidsavklaringspenger';
    case 'KLAGE':
      return 'Status på klage';
    default:
      return behandlingsType;
  }
}

export default Page;
