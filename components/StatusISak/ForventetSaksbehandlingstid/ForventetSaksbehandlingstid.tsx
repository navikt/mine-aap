import { BodyShort } from '@navikt/ds-react';
import { useTranslations } from 'next-intl';
import styles from './ForventetSaksbehandlingstid.module.css';

interface Props {
  ferdigBehandletDato: string;
}

export default function ForventetSaksbehandlingstid({ ferdigBehandletDato }: Props) {
  const t = useTranslations('statusisak');

  const dato = new Intl.DateTimeFormat('nb-NO', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Oslo',
  }).format(new Date(ferdigBehandletDato));

  return <BodyShort className={styles.banner}>{t('forventetSaksbehandlingstid', { dato })}</BodyShort>;
}
