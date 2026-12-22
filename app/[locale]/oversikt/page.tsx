import { Heading, VStack } from '@navikt/ds-react';
import { FetchErrorAlert } from 'components/FetchErrorAlert/FetchErrorAlert';
import { BehandlingsLinkCard } from 'components/StatusISak/BehandlingLinkCard/BehandlingsLinkCard';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { DokumentWidget } from 'components/StatusISak/DokumentWidget/DokumentWidget';
import ForventetSaksbehandlingstid from 'components/StatusISak/ForventetSaksbehandlingstid/ForventetSaksbehandlingstid';
import { Metadata } from 'components/StatusISak/Metadata/Metadata';
import { SnarveierLenkeliste } from 'components/StatusISak/Snarveier/SnarveierLenkeliste';
import { SoknadLinkCard } from 'components/StatusISak/SoknadLinkCard/SoknadLinkCard';
import { hentSakerMedBehandlinger } from 'lib/services/apiInternServiceNew';
import { hentAlleJournalposter } from 'lib/services/oppslagService';
import { hentUnleashContext } from 'lib/services/unleash/unleashContext';
import { unleashService } from 'lib/services/unleash/unleashService';
import { isError } from 'lib/utils/api-fetch';
import { behandlingAktivStatus, søknadbehandlingForventetFerdigbehandletDato } from 'lib/utils/behandling';
import { formatDate } from 'lib/utils/date';
import { sakTilSakVisningStatus } from 'lib/utils/sak';
import { getTranslations } from 'next-intl/server';

interface PageParams {
  locale: string;
}
const Page = async ({ params }: Readonly<{ params: Promise<PageParams> }>) => {
  const { locale } = await params;
  const t = await getTranslations('statusisak');

  const [unleashContext, sakerMedBehandlinger, alleJournalposter] = await Promise.all([
    hentUnleashContext(),
    hentSakerMedBehandlinger(),
    hentAlleJournalposter(),
  ]);
  const rolloutGruppe =
    unleashContext.userId && unleashService.isEnabled('StatusISak', unleashContext) ? 'TILTAK' : 'KONTROLL';

  if (isError(sakerMedBehandlinger)) {
    return <FetchErrorAlert message={'Noe gikk galt ved henting av behandlinger'} />;
  }
  if (isError(alleJournalposter)) {
    return <FetchErrorAlert message={'Noe gikk galt ved henting av dokumenter'} />;
  }
  const aktivSak = sakerMedBehandlinger.data.find((sak) => ['FOR_VEDTAK', 'LOPENDE'].includes(sak.ytelsesstatus));
  const sisteSøknadsbehandling = aktivSak?.behandlinger
    .filter((behandling) => behandling.behandlingType === 'SØKNAD')
    .toSorted((a, b) => new Date(b.opprettet).getTime() - new Date(a.opprettet).getTime())
    .at(0);
  const statusNøkkel = sisteSøknadsbehandling && behandlingAktivStatus(sisteSøknadsbehandling);

  return (
    <VStack gap={'space-16'}>
      <Breadcrumbs breadcrumbItems={[{ label: 'Min side', href: '/minside' }]} />
      <Heading level={'1'} size={'xlarge'} spacing>
        {'Arbeidsavklaringspenger'}
      </Heading>
      <Metadata status={sakTilSakVisningStatus(aktivSak)} saksnummer={aktivSak?.saksnummer} />
      {!aktivSak && <SoknadLinkCard />}
      {aktivSak && sisteSøknadsbehandling && rolloutGruppe === 'TILTAK' && (
        <BehandlingsLinkCard
          href={`/aap/mine-aap/${locale}/oversikt/${aktivSak.saksnummer}/behandling/${sisteSøknadsbehandling.behandlingReferanse}`}
          title="Søknad om arbeidsavklaringspenger"
          ferdigBehandlet={
            sisteSøknadsbehandling.avsluttet
              ? ''
              : t('behandlingLinkCard.svarDatoTekst', {
                  dato: formatDate(søknadbehandlingForventetFerdigbehandletDato(sisteSøknadsbehandling)),
                })
          }
          status={statusNøkkel ? t(statusNøkkel) : undefined}
        />
      )}
      {sisteSøknadsbehandling && !sisteSøknadsbehandling.avsluttet && rolloutGruppe === 'KONTROLL' && (
        <ForventetSaksbehandlingstid behandling={sisteSøknadsbehandling} />
      )}
      <SnarveierLenkeliste />
      <DokumentWidget alleJournalposter={alleJournalposter.data} locale={locale} />
    </VStack>
  );
};

export default Page;
