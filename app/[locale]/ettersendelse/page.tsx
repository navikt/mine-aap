import { ArrowLeftIcon } from '@navikt/aksel-icons';
import { Alert, BodyShort, Heading, Label, VStack } from '@navikt/ds-react';
import { FileUploadUtenSøknad } from 'components/fileupload/FileUploadUtenSøknad';
import LucaGuidePanel from 'components/LucaGuidePanel';
import { PageHeader } from 'components/PageHeader';
import ScanningGuide from 'components/ScanningGuide';
import { Section } from 'components/Section/Section';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { Link, redirect } from 'i18n/routing';
import { hentSøknader } from 'lib/services/innsendingService';
import { unleashService } from 'lib/services/unleash/unleashService';
import { isError } from 'lib/utils/api-fetch';
import { getRequiredEnv } from 'lib/utils/environments';
import { getTranslations } from 'next-intl/server';

interface PageParams {
  locale: string;
}

const Page = async ({ params }: Readonly<{ params: Promise<PageParams> }>) => {
  const { locale } = await params;
  const t = await getTranslations('');

  if (unleashService.isEnabled('MineAapEttersending')) {
    redirect({
      href: `/ettersending`,
      locale,
    });
  }
  const søknader = await hentSøknader();
  if (isError(søknader)) {
    return (
      <VStack marginBlock="space-0 space-48">
        <Section>
          <Alert variant={'error'}>{t('dineSøknader.noeGikkGalt')}</Alert>
        </Section>
      </VStack>
    );
  }

  if (søknader.data.length > 0) {
    const søknadFraInnsending = søknader.data[0] ?? null;

    if (søknadFraInnsending) {
      return redirect({
        href: `/${søknadFraInnsending.innsendingsId}/ettersendelse`,
        locale,
      });
    }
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

          <div>
            <Label>{t('ettersendelse.annet.label')}</Label>
            <BodyShort>{t('ettersendelse.annet.tekst')}</BodyShort>
          </div>

          <div>
            <ScanningGuide />
          </div>
        </Section>

        <FileUploadUtenSøknad />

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
};

export default Page;
