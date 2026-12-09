import { Alert, Heading, VStack } from '@navikt/ds-react';
import { BehandlingsLinkCard } from 'components/StatusISak/BehandlingsLinkCard/BehandlingsLinkCard';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { DokumentWidget } from 'components/StatusISak/DokumentWidget/DokumentWidget';
import { Metadata } from 'components/StatusISak/Metadata/Metadata';
import { SnarveierLenkeliste } from 'components/StatusISak/Snarveier/SnarveierLenkeliste';
import { SoknadLinkCard } from 'components/StatusISak/SoknadLinkCard/SoknadLinkCard';
import { redirect } from 'i18n/routing';
import { hentSakerMedBehandlinger } from 'lib/services/apiInternServiceNew';
import { hentAlleJournalposter } from 'lib/services/oppslagService';
import type { Behandling } from 'lib/types/apiinternTypes';
import { isError } from 'lib/utils/api-fetch';
import { søknadBehandling } from 'lib/utils/behandling';
import { isProduction } from 'lib/utils/environments';
import { sakTilSakVisningStatus } from 'lib/utils/sak';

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

  const alleJournalposter = await hentAlleJournalposter();

  if (isError(sakerMedBehandlinger)) {
    return <Alert variant={'error'}>{'Noe gikk galt ved henting av behandlinger'}</Alert>;
  }
  if (isError(alleJournalposter)) {
    return <Alert variant={'error'}>{'Noe gikk galt ved henting av dokumenter'}</Alert>;
  }
  const aktivSak = sakerMedBehandlinger.data.find((sak) => ['FOR_VEDTAK', 'LOPENDE'].includes(sak.ytelsesstatus));

  return (
    <VStack gap={'space-16'}>
      <Breadcrumbs breadcrumbItems={[{ label: 'Min side', href: '/minside' }]} />
      <Heading level={'1'} size={'xlarge'} spacing>
        {'Arbeidsavklaringspenger'}
      </Heading>
      <Metadata status={sakTilSakVisningStatus(aktivSak)} saksnummer={aktivSak?.saksnummer} />
      {!aktivSak && <SoknadLinkCard />}
      {aktivSak?.behandlinger.filter(søknadBehandling).map((behandling) => (
        <BehandlingsLinkCard
          key={behandling.behandlingReferanse}
          href={`/aap/mine-aap//oversikt/${aktivSak.saksnummer}/behandling/${behandling.behandlingReferanse}`}
          title="Søknad om arbeidsavklaringspenger"
          ferdigBehandlet="16. april"
          status="Søknaden står i kø"
        />
      ))}
      <SnarveierLenkeliste />
      <DokumentWidget alleJournalposter={alleJournalposter.data} locale={locale} />
    </VStack>
  );
};

export default Page;
