import { Alert, Heading, VStack } from '@navikt/ds-react';
import { BehandlingsLinkCard } from 'components/StatusISak/BehandlingsLinkCard/BehandlingsLinkCard';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { Metadata } from 'components/StatusISak/Metadata/Metadata';
import { SnarveierLenkeliste } from 'components/StatusISak/Snarveier/SnarveierLenkeliste';
import { SoknadLinkCard } from 'components/StatusISak/SoknadLinkCard/SoknadLinkCard';
import { redirect } from 'i18n/routing';
import { hentSakerMedBehandlinger } from 'lib/services/apiInternServiceNew';
import type { Behandling } from 'lib/types/apiinternTypes';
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

  const sakerMedBehandlinger = await hentSakerMedBehandlinger();

  if (isError(sakerMedBehandlinger)) {
    return <Alert variant={'error'}>{'Noe gikk galt ved henting av behandlinger'}</Alert>;
  }
  const aktivSak = sakerMedBehandlinger.data.find((sak) => sak.sakStatus === 'SOKNAD_UNDER_BEHANDLING');

  return (
    <VStack gap={'space-16'}>
      <Breadcrumbs
        breadcrumbItems={[
          { label: 'Min side', href: '/minside' },
          { label: 'Oversikt', href: '/aap/mine-aap/nb/oversikt/' },
        ]}
      />
      <Heading level={'1'} size={'xlarge'} spacing>
        {'Arbeidsavklaringspenger'}
      </Heading>
      {aktivSak && (
        <Metadata status="SØKNAD_MOTTATT" godkjentFra="2. september 2026" saksnummer={aktivSak.saksnummer} />
      )}
      <SoknadLinkCard href={`/soknad/${aktivSak?.saksnummer}`} lesMerHref={`/informasjon/${aktivSak?.saksnummer}`} />
      {aktivSak?.behandlinger.filter(ikkeVedtatteBehandling).map((behandling) => (
        <BehandlingsLinkCard
          key={behandling.behandlingReferanse}
          href={`/behandling/${behandling.behandlingReferanse}`}
          title="Søknad om arbeidsavklaringspenger"
          mottatt="1. januar"
          ferdigBehandlet="16. april"
          status="Søknaden står i kø"
        />
      ))}
      <SnarveierLenkeliste />
    </VStack>
  );
};

function ikkeVedtatteBehandling(behandling: Behandling) {
  return !behandling.avsluttet;
}

export default Page;
