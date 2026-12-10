import { Alert, BodyShort, Heading, VStack } from '@navikt/ds-react';
import { BehandlingsLinkCard } from 'components/StatusISak/BehandlingsLinkCard/BehandlingsLinkCard';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { DokumentWidget } from 'components/StatusISak/DokumentWidget/DokumentWidget';
import { MetaDataItem } from 'components/StatusISak/Metadata/MetaDataItem';
import { Metadata } from 'components/StatusISak/Metadata/Metadata';
import { SnarveierLenkeliste } from 'components/StatusISak/Snarveier/SnarveierLenkeliste';
import { SoknadLinkCard } from 'components/StatusISak/SoknadLinkCard/SoknadLinkCard';
import { redirect } from 'i18n/routing';
import { hentSakerMedBehandlinger } from 'lib/services/apiInternServiceNew';
import { hentAlleJournalposter } from 'lib/services/oppslagService';
import { hentUnleashContext } from 'lib/services/unleash/unleashContext';
import { unleashService } from 'lib/services/unleash/unleashService';
import { isError } from 'lib/utils/api-fetch';
import { søknadBehandling, søknadbehandlingForventetFerdigbehandletDato } from 'lib/utils/behandling';
import { formatDate } from 'lib/utils/date';
import { isProduction } from 'lib/utils/environments';
import { sakTilSakVisningStatus } from 'lib/utils/sak';
import { getTranslations } from 'next-intl/server';

interface PageParams {
  locale: string;
}
const Page = async ({ params }: Readonly<{ params: Promise<PageParams> }>) => {
  const { locale } = await params;
  const t = await getTranslations('statusisak.forside');

  if (isProduction()) {
    redirect({
      href: '/',
      locale,
    });
  }
  //TODO: sjekk etter aktiv sak i arena, hvis ja -> redirect til en /sak side med statisk info

  const [unleashContext, sakerMedBehandlinger, alleJournalposter] = await Promise.all([
    hentUnleashContext(),
    hentSakerMedBehandlinger(),
    hentAlleJournalposter(),
  ]);
  const rolloutGruppe = unleashService.isEnabled('StatusISak', unleashContext) ? 'TILTAK' : 'KONTROLL';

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
      {aktivSak?.behandlinger.filter(søknadBehandling).map((behandling) => {
        return rolloutGruppe === 'TILTAK' ? (
          <BehandlingsLinkCard
            key={behandling.behandlingReferanse}
            href={`/aap/mine-aap/${locale}/oversikt/${aktivSak.saksnummer}/behandling/${behandling.behandlingReferanse}`}
            title="Søknad om arbeidsavklaringspenger"
            ferdigBehandlet={formatDate(søknadbehandlingForventetFerdigbehandletDato(behandling))}
            status="Søknaden står i kø"
          />
        ) : (
          // TODO: kontroll-komponent
          <BodyShort key={behandling.behandlingReferanse} style={{ backgroundColor: 'hotpink' }}>
            {t('duFårSvar', {
              date: formatDate(søknadbehandlingForventetFerdigbehandletDato(behandling)),
            })}
          </BodyShort>
        );
      })}

      <SnarveierLenkeliste />
      <DokumentWidget alleJournalposter={alleJournalposter.data} locale={locale} />
    </VStack>
  );
};

export default Page;
