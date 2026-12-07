import { render as renderWithProvider } from '@testing-library/react';
import messagesNn from 'lib/translations/nn.json';
import { render, screen } from 'lib/utils/test/customRender';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { Metadata } from './Metadata';

describe('Metadata', () => {
  it('viser bare status når valgfrie felt mangler', () => {
    render(<Metadata status="SØKNAD_MOTTATT" />);

    expect(screen.getAllByRole('term')).toHaveLength(1);
    expect(screen.getByRole('term')).toHaveTextContent('Status');
    expect(screen.getByRole('definition')).toHaveTextContent('Søknad mottatt');
  });

  it('viser alle tre felt i riktig rekkefølge', () => {
    render(<Metadata status="AKTIV_SAK" godkjentFra="2. september 2026" saksnummer="123 456 789" />);

    expect(screen.getAllByRole('term').map((element) => element.textContent)).toEqual([
      'Status',
      'Godkjent fra',
      'Saksnummer',
    ]);
    expect(screen.getAllByRole('definition').map((element) => element.textContent)).toEqual([
      'Du har AAP',
      '2. september 2026',
      '123 456 789',
    ]);
  });

  it('viser godkjent fra uten saksnummer', () => {
    render(<Metadata status="AKTIV_SAK" godkjentFra="2. september 2026" />);

    expect(screen.getAllByRole('term').map((element) => element.textContent)).toEqual(['Status', 'Godkjent fra']);
    expect(screen.getByText('2. september 2026')).toBeVisible();
  });

  it('utelater tomme valgfrie felt', () => {
    render(<Metadata status="SØKNAD_MOTTATT" godkjentFra="" saksnummer="" />);

    expect(screen.getAllByRole('term')).toHaveLength(1);
    expect(screen.getAllByRole('definition')).toHaveLength(1);
  });

  it('viser status og saksnummer som en beskrivelsesliste', () => {
    const { container } = render(<Metadata status="SØKNAD_MOTTATT" saksnummer="123 456 789" />);

    expect(container.firstElementChild?.tagName).toBe('DL');
    expect(screen.getAllByRole('term').map((element) => element.textContent)).toEqual(['Status', 'Saksnummer']);
    expect(screen.getAllByRole('definition').map((element) => element.textContent)).toEqual([
      'Søknad mottatt',
      '123 456 789',
    ]);
  });

  it('bruker nynorske etiketter og statustekster', () => {
    renderWithProvider(
      <NextIntlClientProvider locale="nn" messages={messagesNn}>
        <Metadata status="AVSLUTTET_SAK" godkjentFra="2. september 2026" saksnummer="sak1" />
      </NextIntlClientProvider>
    );

    expect(screen.getByText('Godkjend frå')).toBeVisible();
    expect(screen.getByText('Du har ikkje AAP')).toBeVisible();
    expect(screen.getByText('sak1')).toBeVisible();
  });

  it.each([
    ['SØKNAD_MOTTATT', 'Søknad mottatt'],
    ['AKTIV_SAK', 'Du har AAP'],
    ['AVSLUTTET_SAK', 'Du har ikke AAP'],
  ] as const)('oversetter statusen %s', (status, tekst) => {
    render(<Metadata status={status} />);

    expect(screen.getByRole('definition')).toHaveTextContent(tekst);
  });
});
