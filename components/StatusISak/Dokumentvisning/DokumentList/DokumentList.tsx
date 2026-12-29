import type { Journalpost } from 'lib/types/types';
import styles from './DokumentList.module.css';
import { ListItem } from './ListItem';

interface Props {
  alleJournalposter: Journalpost[];
  locale: string;
}

export function DokumentList({ alleJournalposter, locale }: Props) {
  return (
    <ul className={styles.list}>
      {alleJournalposter.map((journalpost) => (
        <ListItem key={journalpost.journalpostId} journalpost={journalpost} locale={locale} />
      ))}
    </ul>
  );
}
