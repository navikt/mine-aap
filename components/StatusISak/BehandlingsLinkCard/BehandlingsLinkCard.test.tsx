import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BehandlingsLinkCard } from './BehandlingsLinkCard';

describe('BehandlingsLinkCard', () => {
  it('viser overskrift, lenke, datoer og status', () => {
    render(
      <BehandlingsLinkCard
        href="/behandling/123"
        title="Søknad om arbeidsavklaringspenger"
        mottatt="1. januar"
        ferdigBehandlet="16. april"
        status="Søknaden står i kø"
      />
    );

    expect(screen.getByRole('region', { name: 'Under behandling' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Under behandling');
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Søknad om arbeidsavklaringspenger');
    expect(screen.getByRole('link', { name: 'Søknad om arbeidsavklaringspenger' })).toHaveAttribute(
      'href',
      '/behandling/123'
    );
    expect(screen.getByText('Mottatt 1. januar')).toBeVisible();
    expect(screen.getByText('Ferdig behandlet 16. april')).toBeVisible();
    expect(screen.getByText('Søknaden står i kø')).toBeVisible();
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('lar brukeren av komponenten sende inn oversatte tekster', () => {
    render(
      <BehandlingsLinkCard
        href="/nn/behandling/123"
        title="Søknad om arbeidsavklaringspengar"
        mottatt="1. januar"
        ferdigBehandlet="16. april"
        status="Søknaden står i kø"
        heading="Under behandling"
        mottattLabel="Motteken"
        ferdigBehandletLabel="Ferdig behandla"
      />
    );

    expect(screen.getByText('Motteken 1. januar')).toBeVisible();
    expect(screen.getByText('Ferdig behandla 16. april')).toBeVisible();
  });
});
