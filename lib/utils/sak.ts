import type { SakVisningStatus } from 'components/StatusISak/Metadata/Metadata';
import type { SakMedBehandlinger } from 'lib/types/apiinternTypes';

export function sakTilSakVisningStatus(sak: SakMedBehandlinger | undefined): SakVisningStatus {
  if (!sak) {
    return 'INGEN_SAK';
  }

  switch (sak.ytelsesstatus) {
    case 'LOPENDE':
      return 'AKTIV_SAK';
    case 'FOR_VEDTAK':
      return 'SØKNAD_MOTTATT';
    case 'AVSLUTTET':
      return 'AVSLUTTET_SAK';
  }
}
