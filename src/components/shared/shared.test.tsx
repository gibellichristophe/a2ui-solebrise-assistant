// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Footer } from './Footer';
import { Header } from './Header';
import { readRequest, requestHref } from './request-href';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

describe('requestHref', () => {
  it('turns a request into the URL of its generated page', () => {
    expect(requestHref('Panneaux solaires & batterie')).toBe('/demande?q=Panneaux%20solaires%20%26%20batterie');
  });

  it('reads the request from ?q=: first value, trimmed, never empty', () => {
    expect(readRequest('  Solaire  ')).toBe('Solaire');
    expect(readRequest(['Gaz', 'Solaire'])).toBe('Gaz');
    expect(readRequest('   ')).toBeUndefined();
    expect(readRequest(undefined)).toBeUndefined();
    expect(readRequest('a'.repeat(5000))?.length).toBe(1000);
  });
});

describe('Header', () => {
  it('links the logo to the home page and the navigation to generated pages', () => {
    render(<Header />);

    expect(screen.getByRole('link', { name: 'Solébrise, accueil' }).getAttribute('href')).toBe('/');
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    const solar = within(nav).getByRole('link', { name: 'Solaire' });
    expect(solar.className).toContain('m3-nav-link');
    expect(solar.getAttribute('href')).toMatch(/^\/demande\?q=/);
  });

  it('shows the audiences, the appearance switch and the two account actions', () => {
    render(<Header />);

    expect(within(screen.getByRole('navigation', { name: 'Publics' })).getAllByRole('link').length).toBeGreaterThan(2);
    expect(within(screen.getByRole('radiogroup', { name: 'Apparence' })).getAllByRole('radio')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Devenir client' }).className).toBe('m3-button');
    expect(screen.getByRole('link', { name: 'Se connecter' }).className).toContain('m3-button--tonal');
  });
});

describe('Footer', () => {
  it('shows the link columns and the legal line on a raised surface', () => {
    render(<Footer />);

    const footer = screen.getByRole('contentinfo');
    expect(footer.getAttribute('data-surface')).toBe('container');
    expect(within(footer).getAllByRole('heading', { level: 2 })).toHaveLength(4);
    expect(within(footer).getByText(new RegExp(`© ${new Date().getFullYear()} Solébrise`))).toBeTruthy();
    expect(within(footer).getByRole('link', { name: 'Assistant conversationnel' }).getAttribute('href')).toBe('/chat');
  });
});
