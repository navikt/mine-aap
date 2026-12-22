import { Heading } from '@navikt/ds-react';
import { DokumentList } from 'components/StatusISak/Dokumentvisning/DokumentList/DokumentList';
import type { Journalpost } from 'lib/types/types';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import styles from './DokumentWidget.module.css';

interface Props {
  alleJournalposter: Journalpost[];
  locale: string;
}

export function DokumentWidget({ alleJournalposter, locale }: Props) {
  const headingId = useId();
  const t = useTranslations('statusisak.dokumentWidget');

  const sisteJournalposter = [...alleJournalposter]
    .sort((a, b) => new Date(b.sorteringsdato).getTime() - new Date(a.sorteringsdato).getTime())
    .slice(0, 3);

  if (sisteJournalposter.length === 0) {
    return (
      <section className={styles.widget} aria-labelledby={headingId}>
        <Heading id={headingId} level="2" size="xsmall" className={styles.heading}>
          {t('ingenDokumenterTittel')}
        </Heading>
        <Link className={styles.link} href={`/${locale}/dokumenter/`}>
          {t('seAlleDokumenter')}
        </Link>
      </section>
    );
  }

  return (
    <section className={styles.widget} aria-labelledby={headingId}>
      <Heading id={headingId} level="2" size="xsmall" className={styles.heading}>
        {t('sisteDokumenterTittel')}
      </Heading>
      <DokumentList alleJournalposter={sisteJournalposter} locale={locale} />
      <Link className={styles.link} href={`/${locale}/dokumenter/`}>
        {t('seAlleDokumenter')}
      </Link>
    </section>
  );
}
