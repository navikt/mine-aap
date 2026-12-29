import { ArrowLeftIcon } from '@navikt/aksel-icons';
import { Alert, Heading } from '@navikt/ds-react';
import { PageHeader } from 'components/PageHeader';
import { Section } from 'components/Section/Section';
import { SoknadMedDatafetching } from 'components/Soknad/SoknadMedDatafetching';
import { Breadcrumbs } from 'components/StatusISak/Breadcrumbs/Breadcrumbs';
import { Link } from 'i18n/routing';
import { hentSøknader } from 'lib/services/innsendingService';
import { isError } from 'lib/utils/api-fetch';
import { getRequiredEnv } from 'lib/utils/environments';
import { getTranslations } from 'next-intl/server';

const Page = async () => {
  const t = await getTranslations('');

  const søknader = await hentSøknader();

  return (
    <>
      <Breadcrumbs
        breadcrumbItems={[
          { label: 'Min side', href: getRequiredEnv('MIN_SIDE') },
          { label: 'AAP', href: `/aap/mine-aap/` },
        ]}
      />
      <PageHeader>{t('ettersendelse.appTittelMedSkille')}</PageHeader>
      <Section>
        <div>
          <Heading level="2" size="medium" spacing>
            {t('dineSøknader.heading')}
          </Heading>
          {isError(søknader) ? (
            <Alert variant={'error'}>{t('dineSøknader.noeGikkGalt')}</Alert>
          ) : (
            søknader.data.map((søknad) => <SoknadMedDatafetching key={søknad.innsendingsId} søknad={søknad} />)
          )}
        </div>
      </Section>
      <Section>
        <div>
          <Link href="/public">
            <ArrowLeftIcon />
            {t('tilbakeTilMineAAPKnapp')}
          </Link>
        </div>
      </Section>
    </>
  );
};

export default Page;
