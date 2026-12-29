import { LocalAlert, LocalAlertHeader, LocalAlertTitle } from '@navikt/ds-react/LocalAlert';

interface Props {
  message: string;
}

export function FetchErrorAlert({ message }: Props) {
  return (
    <LocalAlert status="error">
      <LocalAlertHeader>
        <LocalAlertTitle>{message}</LocalAlertTitle>
      </LocalAlertHeader>
    </LocalAlert>
  );
}
