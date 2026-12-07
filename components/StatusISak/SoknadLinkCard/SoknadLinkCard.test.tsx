import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SoknadLinkCard } from './SoknadLinkCard';

describe('SoknadLinkCard', () => {
  it('viser overskrift, illustrasjon, beskrivelse og lenker', () => {
    const { container } = render(<SoknadLinkCard />);

    expect(screen.getByRole('region', { name: 'Dine muligheter' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Dine muligheter' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 3, name: 'Søk om AAP' })).toBeVisible();
    expect(
      screen.getByText('Trenger du hjelp fra Nav på grunn av sykdom eller skade, kan AAP være aktuelt for deg.')
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Søk her' })).toHaveAttribute('href', 'https://www.nav.no/aap#sok');
    expect(screen.getByRole('link', { name: 'Les mer om AAP' })).toHaveAttribute('href', 'https://www.nav.no/aap');
    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.aksel-link-card')).toBeInTheDocument();
    expect(container.querySelector('.aksel-link-card__arrow')).not.toBeInTheDocument();
  });

  it('støtter egne tekster og lenker', () => {
    render(
      <SoknadLinkCard
        href="/soknad"
        lesMerHref="/informasjon"
        heading="Dine moglegheiter"
        title="Søk om arbeidsavklaringspengar"
        description="Informasjon om søknaden"
        sokLabel="Søk no"
        lesMerLabel="Les meir"
      />
    );

    expect(screen.getByRole('region', { name: 'Dine moglegheiter' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Søk om arbeidsavklaringspengar');
    expect(screen.getByText('Informasjon om søknaden')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Søk no' })).toHaveAttribute('href', '/soknad');
    expect(screen.getByRole('link', { name: 'Les meir' })).toHaveAttribute('href', '/informasjon');
  });

  it('aktiverer ikke søknadslenken når brukeren velger å lese mer', async () => {
    const user = userEvent.setup();
    render(<SoknadLinkCard />);
    const sokClick = vi.fn((event: Event) => event.preventDefault());
    const lesMerClick = vi.fn((event: Event) => event.preventDefault());
    screen.getByRole('link', { name: 'Søk her' }).addEventListener('click', sokClick);
    screen.getByRole('link', { name: 'Les mer om AAP' }).addEventListener('click', lesMerClick);

    await user.click(screen.getByRole('link', { name: 'Les mer om AAP' }));

    expect(lesMerClick).toHaveBeenCalledOnce();
    expect(sokClick).not.toHaveBeenCalled();
  });
});
