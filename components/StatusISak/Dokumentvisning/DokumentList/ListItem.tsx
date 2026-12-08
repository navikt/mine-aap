import { ChevronRightIcon } from '@navikt/aksel-icons';
import { format } from 'date-fns';
import { nb, nn } from 'date-fns/locale';
import type { Journalpost } from 'lib/types/types';
import Link from 'next/link';
import styles from './ListItem.module.css';

interface Props {
  journalpost: Journalpost;
  locale: string;
}

export function ListItem({ journalpost, locale }: Props) {
  const dato = format(new Date(journalpost.opprettet), 'd MMMM yyyy', { locale: locale === 'nn' ? nn : nb });
  const avsender = journalpost.avsender;
  const mottaker = journalpost.mottaker;
  const fra = locale === 'nn' ? 'Frå' : 'Fra';

  return (
    <li className={styles.item}>
      <Link className={styles.link} href={`/${locale}/oversikt/dokumenter/${journalpost.journalpostId}/`}>
        <span className={styles.metadata}>
          <time dateTime={journalpost.opprettet}>{dato}</time>
          {(avsender || mottaker) && (
            <>
              <span className={styles.separator} aria-hidden="true">
                •
              </span>
              <span className={styles.sender}>{avsender ? `${fra} ${avsender}` : `Til ${mottaker}`}</span>
            </>
          )}
        </span>
        <span className={styles.title} lang="nb">
          {journalpost.tittel}
        </span>
        <ChevronRightIcon className={styles.chevron} aria-hidden="true" />
      </Link>
    </li>
  );
}
