import { useTranslations } from 'next-intl';
import { MetaDataItem } from './MetaDataItem';
import styles from './Metadata.module.css';

export type SakVisningStatus = 'SØKNAD_MOTTATT' | 'AKTIV_SAK' | 'AVSLUTTET_SAK' | 'INGEN_SAK';

export interface MetadataProps {
  status: SakVisningStatus;
  godkjentFra?: string;
  saksnummer?: string;
}

export function Metadata({ status, godkjentFra, saksnummer }: MetadataProps) {
  const t = useTranslations('statusisak.metadata');

  const sakStatusMapping = (sakStatus: SakVisningStatus) => {
    const mapping: Record<SakVisningStatus, string> = {
      SØKNAD_MOTTATT: t('status.søknadMottatt'),
      AKTIV_SAK: t('status.aktivSak'),
      AVSLUTTET_SAK: t('status.avsluttetSak'),
      INGEN_SAK: t('status.avsluttetSak'),
    };

    return mapping[sakStatus];
  };

  return (
    <dl className={styles.metadata}>
      <MetaDataItem label={t('statusTittel')} value={sakStatusMapping(status)} isStatus />
      {godkjentFra && <MetaDataItem label={t('godkjentFra')} value={godkjentFra} />}
      {saksnummer && <MetaDataItem label={t('saksnummer')} value={saksnummer} />}
    </dl>
  );
}
