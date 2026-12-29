import { Tag } from '@navikt/ds-react';
import styles from './Metadata.module.css';

export interface MetaDataItemProps {
  label: string;
  value: string;
  isStatus?: boolean;
}

export function MetaDataItem({ label, value, isStatus = false }: MetaDataItemProps) {
  return (
    <div className={styles.row}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.value}>
        {isStatus ? (
          <Tag className={styles.status} variant="neutral">
            {value}
          </Tag>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}
