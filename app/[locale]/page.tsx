import { Heading, LocalAlert, VStack } from '@navikt/ds-react';
import { ArenaLenkeliste } from 'components/StatusISak/ArenaLenkeliste/ArenaLenkeliste';
import { BehandlingInfoCard } from 'components/StatusISak/BehandlingInfoCard/BehandlingInfoCard';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { DokumentWidget } from 'components/StatusISak/DokumentWidget/DokumentWidget';
import { SnarveierLenkeliste } from 'components/StatusISak/Snarveier/SnarveierLenkeliste';
import { redirect } from 'i18n/routing';
import { harLøpendeArenaVedtak } from 'lib/services/apiInternServiceNew';
import { hentSøknader } from 'lib/services/innsendingService';
import { hentAlleJournalposter } from 'lib/services/oppslagService';
import { unleashService } from 'lib/services/unleash/unleashService';
import { isError, isSuccess } from 'lib/utils/api-fetch';
import { getRequiredEnv } from 'lib/utils/environments';
import { getTranslations } from 'next-intl/server';

interface PageParams {
  locale: string;
}
const Page = async ({ params }: Readonly<{ params: Promise<PageParams> }>) => {
  const { locale } = await params;
  const t = await getTranslations('');
  if (unleashService.isEnabled('StatusISakLansering')) {
    const løpendeArenaVedtak = await harLøpendeArenaVedtak();
    if (isSuccess(løpendeArenaVedtak) && løpendeArenaVedtak.data === false) {
      redirect({
        href: `/oversikt`,
        locale,
      });
    }
  }
  const [søknader, alleJournalposter] = await Promise.all([hentSøknader(), hentAlleJournalposter()]);

  if (isError(søknader) || isError(alleJournalposter)) {
    return (
      <VStack gap={'space-16'}>
        <Breadcrumbs
          breadcrumbItems={[
            { label: 'Min side', href: getRequiredEnv('MIN_SIDE') },
            { label: 'AAP', href: `/aap/mine-aap/` },
          ]}
        />
        <Heading level={'1'} size={'xlarge'} spacing>
          {t('appTittelMedSkille')}
        </Heading>
        <LocalAlert status="error">{'Noe gikk galt ved henting av søknader eller dokumenter'}</LocalAlert>
      </VStack>
    );
  }

  const sisteSøknadInnsendingNy = søknader.data[0];
  return (
    <VStack gap={'space-16'}>
      <Breadcrumbs
        breadcrumbItems={[
          { label: 'Min side', href: getRequiredEnv('MIN_SIDE') },
          { label: 'AAP', href: `/aap/mine-aap/` },
        ]}
      />
      <Heading level={'1'} size={'xlarge'} spacing>
        {t('appTittelMedSkille')}
      </Heading>

      {sisteSøknadInnsendingNy && <BehandlingInfoCard mottattDato={sisteSøknadInnsendingNy.mottattDato} />}
      <SnarveierLenkeliste />
      <ArenaLenkeliste />
      <DokumentWidget alleJournalposter={alleJournalposter.data} locale={locale} />
    </VStack>
  );
};

export default Page;
