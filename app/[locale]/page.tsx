import { Alert, BodyShort, Heading } from '@navikt/ds-react';
import { Card } from 'components/Card/Card';
import { ClientButton } from 'components/ClientButton';
import { DokumentoversiktMedDatafetching } from 'components/DokumentoversiktNy/DokumentoversiktMedDatafetching';
import { ForsideIngress } from 'components/Forside/Ingress/ForsideIngress';
import { Meldekortlenke } from 'components/Meldekortlenke/Meldekortlenke';
import { NyttigÅViteServer } from 'components/NyttigÅVite/NyttigÅViteServer';
import { PageComponentFlexContainer } from 'components/PageComponentFlexContainer/PageComponentFlexContainer';
import { SoknadMedDatafetching } from 'components/Soknad/SoknadMedDatafetching';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { redirect } from 'i18n/routing';
import { logWarning } from 'lib/server/logger';
import { hentSakerMedBehandlinger } from 'lib/services/apiInternServiceNew';
import { hentSøknader } from 'lib/services/innsendingService';
import { unleashService } from 'lib/services/unleash/unleashService';
import type { SakMedBehandlinger } from 'lib/types/apiinternTypes';
import { isError, isSuccess } from 'lib/utils/api-fetch';
import { getRequiredEnv } from 'lib/utils/environments';
import { getTranslations } from 'next-intl/server';

const Page = async ({ params }: { params: Promise<{ locale: string }> }) => {
  const { locale } = await params;
  const t = await getTranslations('');
  let sakerMedBehandlinger: SakMedBehandlinger[] = [];
  try {
    if (unleashService.isEnabled('StatusISak')) {
      const sakerMedBehandlingerRes = await hentSakerMedBehandlinger();
      if (isSuccess(sakerMedBehandlingerRes)) {
        sakerMedBehandlinger = sakerMedBehandlingerRes.data;
      }
    }
  } catch (e) {
    logWarning('feil i StatusISak fordelingsjekk', e);
  }

  if (sakerMedBehandlinger.length > 0) {
    redirect({
      href: '/oversikt',
      locale,
    });
  }

  const søknader = await hentSøknader();

  const sisteSøknadInnsendingNy = isSuccess(søknader) ? søknader.data[0] : null;
  return (
    <div>
      <Breadcrumbs
        breadcrumbItems={[
          { label: 'Min side', href: getRequiredEnv('MIN_SIDE') },
          { label: 'AAP', href: `/aap/mine-aap/` },
        ]}
      />
      <PageComponentFlexContainer>
        <Heading level="1" size="large" spacing>
          {t('appTittelMedSkille')}
        </Heading>
        <ForsideIngress>{t('appIngress')}</ForsideIngress>
      </PageComponentFlexContainer>

      {isError(søknader) && (
        <PageComponentFlexContainer>
          <Alert variant={'error'}>{t('dineSøknader.noeGikkGalt')}</Alert>
        </PageComponentFlexContainer>
      )}

      {sisteSøknadInnsendingNy && (
        <>
          <PageComponentFlexContainer subtleBackground>
            <Heading level="2" size="medium" spacing>
              {t('minSisteSøknad.heading')}
            </Heading>
            <Card>
              <SoknadMedDatafetching søknad={sisteSøknadInnsendingNy} />
            </Card>
          </PageComponentFlexContainer>
          <Meldekortlenke />
        </>
      )}
      {!sisteSøknadInnsendingNy && (
        <>
          <DokumentoversiktMedDatafetching />
          <Meldekortlenke />
          <PageComponentFlexContainer>
            <Heading level="2" size="medium" spacing>
              {t('forside.ettersendelse.tittel')}
            </Heading>
            <Card subtleBlue>
              <BodyShort spacing>{t('forside.ettersendelse.tekst')}</BodyShort>
              <ClientButton url="/ettersendelse" text={t('forside.ettersendelse.knapp')}></ClientButton>
            </Card>
          </PageComponentFlexContainer>
        </>
      )}
      <PageComponentFlexContainer>
        <NyttigÅViteServer />
      </PageComponentFlexContainer>
      <PageComponentFlexContainer>
        <Heading level="2" size="medium" spacing>
          {t('forside.endretSituasjon.heading')}
        </Heading>
        <Card subtleBlue>
          <BodyShort spacing>{t('forside.endretSituasjon.tekst')}</BodyShort>
          <ClientButton
            url="https://innboks.nav.no/s/beskjed-til-oss?category=Endring-aap"
            text={t('forside.endretSituasjon.knapp')}
          ></ClientButton>
        </Card>
      </PageComponentFlexContainer>
      {sisteSøknadInnsendingNy && <DokumentoversiktMedDatafetching />}
    </div>
  );
};

export default Page;
