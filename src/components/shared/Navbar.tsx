import Link from 'next/link';
import type { NavEntry } from '@/types';
import { requestHref } from './request-href';

export const MAIN_NAV: readonly NavEntry[] = [
  { label: 'Électricité', request: 'Les offres d’électricité Solébrise' },
  { label: 'Gaz', request: 'Les offres de gaz Solébrise' },
  { label: 'Solaire', request: 'Installer des panneaux solaires avec Solébrise' },
  { label: 'Mobilité électrique', request: 'Recharger une voiture électrique avec Solébrise' },
  { label: 'Aide', request: 'Contacter Solébrise et trouver de l’aide' },
];

export const AUDIENCES: readonly NavEntry[] = [
  { label: 'Particuliers', request: 'Les offres Solébrise pour les particuliers' },
  { label: 'Professionnels', request: 'Les offres Solébrise pour les professionnels' },
  { label: 'Entreprises & collectivités', request: 'Les solutions Solébrise pour les entreprises et les collectivités' },
  { label: 'L’entreprise', request: 'Solébrise en chiffres' },
];

interface Props {
  readonly entries: readonly NavEntry[];
  readonly label: string;
  readonly className: string;
  readonly small?: boolean;
}

/** A row of links, each one to the generated page of its request. */
export function Navbar({ entries, label, className, small = false }: Props) {
  return (
    <nav className={className} aria-label={label}>
      {entries.map(entry => (
        <Link key={entry.label} className={small ? 'm3-nav-link m3-nav-link--small' : 'm3-nav-link'} href={requestHref(entry.request)}>
          {entry.label}
        </Link>
      ))}
    </nav>
  );
}
