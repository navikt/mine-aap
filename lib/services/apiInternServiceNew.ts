import { sakMedSøknadBehandlingMock } from 'lib/mock/mockbehandlinger';
import { fetchProxy } from 'lib/services/fetchProxy';
import type {
  ArenaLopendeVedtakResponse,
  Behandling,
  SakerMedBehandlingerResponse,
  SakMedBehandlinger,
} from 'lib/types/apiinternTypes';
import { type FetchResponse, isError } from 'lib/utils/api-fetch';
import { isMock } from 'lib/utils/environments';

const apiInternBaseUrl = process.env.API_INTERN_URL;
const apiInternAudience = process.env.API_INTERN_AUDIENCE ?? '';

export async function hentSakerMedBehandlinger(): Promise<FetchResponse<SakerMedBehandlingerResponse>> {
  if (isMock()) {
    return {
      type: 'SUCCESS',
      status: 200,
      data: sakMedSøknadBehandlingMock,
    };
  }
  return fetchProxy<SakerMedBehandlingerResponse>(
    `${apiInternBaseUrl}/mine-aap/saker-med-behandlinger`,
    apiInternAudience,
    'GET'
  );
}

export async function hentBehandling(
  saksnummer: string,
  behandlingReferanse: string
): Promise<FetchResponse<Behandling | undefined>> {
  if (isMock()) {
    return {
      type: 'SUCCESS',
      data: sakMedSøknadBehandlingMock
        .find((e: SakMedBehandlinger) => e.saksnummer === saksnummer)
        ?.behandlinger.find((behandling: Behandling) => behandling.behandlingReferanse === behandlingReferanse),
    };
  }
  const sakerMedBehandlinger = await fetchProxy<SakerMedBehandlingerResponse>(
    `${apiInternBaseUrl}/mine-aap/saker-med-behandlinger`,
    apiInternAudience,
    'GET'
  );
  if (isError(sakerMedBehandlinger)) {
    return sakerMedBehandlinger;
  }
  const behandling = sakerMedBehandlinger.data
    .find((sak) => sak.saksnummer === saksnummer)
    ?.behandlinger.find((behandling) => behandling.behandlingReferanse === behandlingReferanse);
  return {
    type: 'SUCCESS',
    data: behandling,
  };
}
export async function harLøpendeArenaVedtak(): Promise<FetchResponse<ArenaLopendeVedtakResponse>> {
  if (isMock()) {
    return {
      type: 'SUCCESS',
      status: 200,
      data: false,
    };
  }
  return fetchProxy<ArenaLopendeVedtakResponse>(
    `${apiInternBaseUrl}/mine-aap/arena/person/vedtak/lopende`,
    apiInternAudience,
    'GET'
  );
}
