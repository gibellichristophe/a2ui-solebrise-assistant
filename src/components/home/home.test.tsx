// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_MESSAGE_LENGTH } from '@/lib/chat/schema';
import { requestHref } from '@/components/shared/request-href';
import { HOME_SUGGESTIONS, HomeSearch } from './HomeSearch';

vi.mock('next/form', () => ({
  default: ({ action, children, ...rest }: { action: string; children: ReactNode }) => (
    <form action={action} {...rest}>
      {children}
    </form>
  ),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

describe('HomeSearch', () => {
  it('sends the request to the generated page as ?q=', () => {
    render(<HomeSearch />);

    const form = screen.getByRole('search');
    expect(form.getAttribute('action')).toBe('/demande');
    const input = screen.getByRole('searchbox', { name: 'Votre demande' });
    expect(input.getAttribute('name')).toBe('q');
    expect(input.hasAttribute('required')).toBe(true);
    expect(input.getAttribute('maxlength')).toBe(String(MAX_MESSAGE_LENGTH));
    expect(screen.getByRole('button', { name: 'Construire ma page' })).toBeTruthy();
  });

  it('offers a few suggestions that open their page directly', () => {
    render(<HomeSearch />);

    expect(HOME_SUGGESTIONS.length).toBeGreaterThanOrEqual(3);
    for (const suggestion of HOME_SUGGESTIONS) {
      expect(screen.getByRole('link', { name: suggestion }).getAttribute('href')).toBe(requestHref(suggestion));
    }
  });
});
