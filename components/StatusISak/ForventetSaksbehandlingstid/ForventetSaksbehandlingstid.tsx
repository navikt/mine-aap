import { BodyShort } from '@navikt/ds-react';
import { isBefore } from 'date-fns';
import type { Behandling } from 'lib/types/apiinternTypes';
import { søknadbehandlingForventetFerdigbehandletDato } from 'lib/utils/behandling';
import { formatDate } from 'lib/utils/date';
import { useTranslations } from 'next-intl';
import styles from './ForventetSaksbehandlingstid.module.css';

interface Props {
  behandling: Behandling;
}

export default function ForventetSaksbehandlingstid({ behandling }: Props) {
  const t = useTranslations('statusisak');

  const forventetFerdigDato = søknadbehandlingForventetFerdigbehandletDato(behandling);
  if (!forventetFerdigDato) {
    return null;
  }
  const tekst =
    forventetFerdigDato && isBefore(forventetFerdigDato, new Date())
      ? t('forside.duFårSvar', {
          date: formatDate(forventetFerdigDato),
        })
      : t('forside.duFårSvarForsinket');

  return <BodyShort className={styles.banner}>{tekst}</BodyShort>;
}
