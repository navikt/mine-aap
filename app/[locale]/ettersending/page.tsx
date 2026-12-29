import { BodyLong, Heading, VStack } from '@navikt/ds-react';
import { FetchErrorAlert } from 'components/FetchErrorAlert/FetchErrorAlert';
import { EttersendingMedFileUploadAksel } from 'components/fileuploadaksel/EttersendingMedFileUploadAksel';
import { SidenErOppdatert } from 'components/SidenErOppdatert/SidenErOppdatert';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { Link, redirect } from 'i18n/routing';
import { hentSøknader } from 'lib/services/innsendingService';
import { unleashService } from 'lib/services/unleash/unleashService';
import { isError } from 'lib/utils/api-fetch';
import { getRequiredEnv } from 'lib/utils/environments';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: `${t('ettersendelse.appTittelMedSkille')} - nav.no`,
  };
}

interface PageParams {
  locale: string;
}

const Page = async ({ params }: Readonly<{ params: Promise<PageParams> }>) => {
  const { locale } = await params;
  if (!unleashService.isEnabled('MineAapEttersending')) {
    redirect({
      href: `/ettersendelse`,
      locale,
    });
  }
  const t = await getTranslations('');

  const søknader = await hentSøknader();
  if (isError(søknader)) {
    return <FetchErrorAlert message={t('dineSøknader.noeGikkGalt')} />;
  }

  return (
    <VStack gap={'space-16'} marginBlock={'space-0 space-24'}>
      <Breadcrumbs
        breadcrumbItems={[
          { label: 'Min side', href: getRequiredEnv('MIN_SIDE') },
          { label: 'AAP', href: `/aap/mine-aap/` },
        ]}
      />
      <Heading level={'1'} size={'xlarge'} spacing>
        {t('ettersendelse.appTittelMedSkille')}
      </Heading>

      <SidenErOppdatert />

      <BodyLong>
        {t.rich('ettersendelse.ingress', {
          a: (chunks) => (
            <Link target="_blank" href={'https://www.nav.no/start/ettersend-soknad-aap'}>
              {chunks}
            </Link>
          ),
        })}
      </BodyLong>
      <BodyLong>
        {t.rich('ettersendelse.klage', {
          a: (chunks) => (
            <Link target="_blank" href={'https://www.nav.no/klage#arbeidsavklaringspenger-aap'}>
              {chunks}
            </Link>
          ),
        })}
      </BodyLong>
      <BodyLong>
        {t.rich('ettersendelse.beholdAapVedUtenlandsopphold', {
          a: (chunks) => (
            <Link target="_blank" href={'https://www.nav.no/soknader#arbeidsavklaringspenger-aap'}>
              {chunks}
            </Link>
          ),
        })}
      </BodyLong>
      <EttersendingMedFileUploadAksel søknader={søknader.data} />
    </VStack>
  );
};

export default Page;
