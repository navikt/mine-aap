import { BodyShort } from '@navikt/ds-react';
import styles from './ForventetSaksbehandlingstid.module.css';

interface Props {
  ferdigBehandletDato: string;
}

export default function ForventetSaksbehandlingstid({ ferdigBehandletDato }: Props) {
  const dato = new Intl.DateTimeFormat('nb-NO', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Oslo',
  }).format(new Date(ferdigBehandletDato));

  return <BodyShort className={styles.banner}>Du kan forvente svar på søknaden innen {dato}.</BodyShort>;
}
