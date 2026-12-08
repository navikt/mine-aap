import { BodyLong, Heading } from '@navikt/ds-react';
import styles from './KlageInformasjonstekst.module.css';

//TODO: Slette komponent og flytte innholdet inn i tidslinjen
export const KlageInformasjonstekst = () => {
  return (
    <article className={styles.container}>
      <Heading level="2" size="medium" spacing>
        Klage
      </Heading>
      <BodyLong size="medium">
        Du kan klage hvis du mener svaret fra oss (vedtaket) er feil. I vedtaket står det hvordan du går fram for å
        klage. Klagefristen er vanligvis seks uker fra du fikk svar fra oss.
      </BodyLong>
    </article>
  );
};
