import type { Journalpost } from 'lib/types/types';

export const setAvsenderMottaker = (journalpost: Journalpost) => {
  if (!journalpost.avsender) {
    return journalpost.mottaker;
  } else {
    return journalpost.avsender;
  }
};
