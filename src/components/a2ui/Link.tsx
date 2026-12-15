'use client';
import { createComponentImplementation } from '@a2ui/react';
import { LinkApi } from '@/lib/catalog/apis';

const ALLOWED_LINK_HOSTS = ['example.com'];

/** Only https links to the demo domain are rendered as links: put your own domain here. */
export function isAllowedLink(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && ALLOWED_LINK_HOSTS.some(host => hostname === host || hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

/** External link, opened in a new tab; any other URL is shown as plain text. */
export const Link = createComponentImplementation(LinkApi, ({ props }) => {
  if (!props.url || !isAllowedLink(props.url)) {
    return <span className="m3-body-large">{props.label}</span>;
  }
  return (
    <a className="m3-link" href={props.url} target="_blank" rel="noopener noreferrer">
      <span>{props.label}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z" />
      </svg>
      <span className="app-sr-only"> (nouvel onglet)</span>
    </a>
  );
});
