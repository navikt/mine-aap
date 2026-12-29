import { ArrowLeftIcon } from '@navikt/aksel-icons';
import { Alert, BodyShort, Heading, Label, VStack } from '@navikt/ds-react';
import { EttersendelseInnsending } from 'components/ettersendelseinnsending/EttersendelseInnsending';
import LucaGuidePanel from 'components/LucaGuidePanel';
import { PageHeader } from 'components/PageHeader';
import ScanningGuide from 'components/ScanningGuide';
import { Section } from 'components/Section/Section';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { Link, redirect } from 'i18n/routing';
import { hentSøknader } from 'lib/services/innsendingService';
import { unleashService } from 'lib/services/unleash/unleashService';
import { isError } from 'lib/utils/api-fetch';
import { formatFullDate } from 'lib/utils/date';
import { getRequiredEnv } from 'lib/utils/environments';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

interface PageParams {
  uuid: string;
  locale: string;
}

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: `${t('ettersendelse.appTittelMedSkille')} - nav.no`,
  };
}

const Page = async ({ params }: Readonly<{ params: Promise<PageParams> }>) => {
  const { uuid, locale } = await params;
  if (unleashService.isEnabled('MineAapEttersending')) {
    redirect({
      href: `/ettersending`,
      locale,
    });
  }
  const t = await getTranslations('');

  const søknader = await hentSøknader();
  if (isError(søknader)) {
    return <Alert variant={'error'}>{t('dineSøknader.noeGikkGalt')}</Alert>;
  }

  if (søknader.data.length > 0) {
    const søknadFraInnsending = søknader.data.find((søknad) => søknad.innsendingsId === uuid) ?? null;

    if (!søknadFraInnsending) {
      return notFound();
    }

    return (
      <>
        <Breadcrumbs
          breadcrumbItems={[
            { label: 'Min side', href: getRequiredEnv('MIN_SIDE') },
            { label: 'AAP', href: `/aap/mine-aap/` },
          ]}
        />
        <PageHeader>{t('ettersendelse.appTittelMedSkille')}</PageHeader>

        <VStack marginBlock="space-0 space-48">
          <Section>
            <Heading level="2" size="large" spacing>
              {t('ettersendelse.heading')}
            </Heading>

            <LucaGuidePanel>
              <BodyShort spacing>{t('ettersendelse.guide')}</BodyShort>
              <BodyShort spacing>
                {t.rich('ettersendelse.guide2', {
                  a: (chunks) => (
                    <Link target="_blank" href={'https://www.nav.no/start/ettersend-soknad-aap'}>
                      {chunks}
                    </Link>
                  ),
                })}
              </BodyShort>
            </LucaGuidePanel>
            <Label as="p">
              {t('ettersendelse.gjeldendeSøknad', {
                dateTime: formatFullDate(søknadFraInnsending.mottattDato),
              })}
            </Label>

            <div>
              <ScanningGuide />
            </div>
            <EttersendelseInnsending søknad={søknadFraInnsending} />
          </Section>

          <Section>
            <div>
              <Link href="/public">
                <ArrowLeftIcon />
                {t('tilbakeTilMineAAPKnapp')}
              </Link>
            </div>
          </Section>
        </VStack>
      </>
    );
  }
  return notFound();
};

export default Page;
