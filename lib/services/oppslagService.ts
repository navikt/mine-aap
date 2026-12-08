import 'server-only';

import { mockDokumenter } from 'lib/mock/mockDokumenter';
import mockJournalpost from 'lib/mock/mockJournalpost';
import mockJournalposter from 'lib/mock/mockJournalposter';
import { fetchPdf, fetchProxy } from 'lib/services/fetchProxy';
import type { HentDokumenterResponse, HentDokumenterV2Response, Journalpost } from 'lib/types/types';
import type { FetchResponse } from 'lib/utils/api-fetch';
import { isMock } from 'lib/utils/environments';

const oppslagApiBaseUrl = process.env.OPPSLAG_URL;
const oppslagAudience = process.env.OPPSLAG_AUDIENCE ?? '';

/* TODO: Bruker fetchProxy fra saksbehandling. Må testes at backenden for oppslag returnerer samme statuskoder som behandlingsflyt og de andre backendappene våre */

export async function hentDokumenter(): Promise<FetchResponse<HentDokumenterResponse>> {
  if (isMock()) {
    return { type: 'SUCCESS', status: 200, data: mockDokumenter };
    // return { type: 'ERROR', status: 500, apiException: { message: 'error' } };
  }
  const url = `${oppslagApiBaseUrl}/dokumenter`;
  return await fetchProxy<HentDokumenterResponse>(url, oppslagAudience, 'GET');
}

export async function hentDokument(journalPostId: string, dokumentInfoId: string) {
  const url = `${oppslagApiBaseUrl}/dokumenter/${journalPostId}/${dokumentInfoId}`;
  return await fetchPdf(url, oppslagAudience);
}

export async function hentJournalposter(): Promise<FetchResponse<HentDokumenterV2Response>> {
  if (isMock()) {
    return { type: 'SUCCESS', status: 200, data: [mockJournalpost] };
    // return { type: 'ERROR', status: 500, apiException: { message: 'error' } };
  }
  const url = `${oppslagApiBaseUrl}/v2/dokumenter`;
  return await fetchProxy<HentDokumenterV2Response>(url, oppslagAudience, 'GET');
}

export async function hentAlleJournalposter(): Promise<FetchResponse<Journalpost[]>> {
  if (isMock()) {
    return { type: 'SUCCESS', status: 200, data: mockJournalposter };
    // return { type: 'ERROR', status: 500, apiException: { message: 'error' } };
  }
  const url = `${oppslagApiBaseUrl}/v2/dokumenter`;
  return await fetchProxy<Journalpost[]>(url, oppslagAudience, 'GET');
}
