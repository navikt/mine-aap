import { Heading, HStack, VStack } from '@navikt/ds-react';
import { FetchErrorAlert } from 'components/FetchErrorAlert/FetchErrorAlert';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import ForventetSaksbehandlingstid from 'components/StatusISak/ForventetSaksbehandlingstid/ForventetSaksbehandlingstid';
import { KlageInformasjonstekst } from 'components/StatusISak/KlageInformasjonstekst/KlageInformasjonstekst';
import { Tidslinje } from 'components/StatusISak/Tidslinje/Tidslinje';
import { hentBehandling } from 'lib/services/apiInternServiceNew';
import { isError } from 'lib/utils/api-fetch';

interface PageParams {
  locale: string;
  saksnummer: string;
  behandlingid: string;
}
const Page = async ({ params }: Readonly<{ params: Promise<PageParams> }>) => {
  const { locale, saksnummer, behandlingid } = await params;
  const behandling = await hentBehandling(saksnummer, behandlingid);

  if (isError(behandling)) {
    return <FetchErrorAlert message={'Noe gikk galt ved henting av behandlingen'} />;
  }

  if (!behandling.data) {
    return <FetchErrorAlert message={'Ingen behandling funnet'} />;
  }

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
        <ForventetSaksbehandlingstid behandling={behandling.data} />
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
