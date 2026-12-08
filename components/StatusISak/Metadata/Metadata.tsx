import { useTranslations } from 'next-intl';
import { MetaDataItem } from './MetaDataItem';
import styles from './Metadata.module.css';

type SakStatus = 'SØKNAD_MOTTATT' | 'AKTIV_SAK' | 'AVSLUTTET_SAK';

export interface MetadataProps {
  status: SakStatus;
  godkjentFra?: string;
  saksnummer?: string;
}

export function Metadata({ status, godkjentFra, saksnummer }: MetadataProps) {
  const t = useTranslations('statusisak.metadata');

  const sakStatusMapping = (sakStatus: SakStatus) => {
    const mapping: Record<SakStatus, string> = {
      SØKNAD_MOTTATT: t('status.søknadMottatt'),
      AKTIV_SAK: t('status.aktivSak'),
      AVSLUTTET_SAK: t('status.avsluttetSak'),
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
