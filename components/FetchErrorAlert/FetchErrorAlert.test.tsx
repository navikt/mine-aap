import { FetchErrorAlert } from 'components/FetchErrorAlert/FetchErrorAlert';
import { render, screen } from 'lib/utils/test/customRender';
import { describe, expect, it } from 'vitest';

describe('FetchErrorAlert', () => {
  it('viser meldingen som overskrift på nivå 2', () => {
    render(<FetchErrorAlert message="Noe gikk galt ved henting av dokumenter" />);
    expect(screen.getByRole('heading', { level: 2, name: /Noe gikk galt ved henting av dokumenter/ })).toBeVisible();
  });
});
