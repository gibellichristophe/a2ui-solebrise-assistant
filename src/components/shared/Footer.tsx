import Link from 'next/link';
import { COMPANY_DATA } from '@/lib/data/company-data';
import { Logo } from './Logo';
import { requestHref } from './request-href';

interface FooterLink {
  readonly label: string;
  readonly href: string;
}

const toRequest = (label: string, request = label): FooterLink => ({ label, href: requestHref(request) });

const COLUMNS: ReadonlyArray<{ readonly title: string; readonly links: readonly FooterLink[] }> = [
  {
    title: 'Offres',
    links: [
      toRequest('Électricité', 'Les offres d’électricité Solébrise'),
      toRequest('Gaz naturel', 'Les offres de gaz Solébrise'),
      toRequest('Panneaux solaires', 'Installer des panneaux solaires avec Solébrise'),
      toRequest('Borne de recharge', 'Installer une borne de recharge avec Solébrise'),
    ],
  },
  {
    title: 'Services',
    links: [
      toRequest('Espace client', 'Accéder à mon espace client Solébrise'),
      toRequest('Déménagement', 'Déménager avec Solébrise'),
      toRequest('Économies d’énergie', 'Réduire ma consommation d’énergie'),
      toRequest('Contact', 'Contacter Solébrise et trouver de l’aide'),
    ],
  },
  {
    title: 'L’entreprise',
    links: [
      toRequest('Qui sommes-nous', 'Qui est Solébrise ?'),
      toRequest('Chiffres clés', 'Solébrise en chiffres'),
      toRequest('Activités', 'Les activités de Solébrise'),
      toRequest('Climat', 'Les engagements climat de Solébrise'),
    ],
  },
  {
    title: 'Cette démo',
    links: [
      { label: 'Nouvelle demande', href: '/' },
      { label: 'Assistant conversationnel', href: '/chat' },
    ],
  },
];

const LEGAL: readonly FooterLink[] = [
  toRequest('Mentions légales', 'Mentions légales de Solébrise'),
  toRequest('Données personnelles', 'Protection des données personnelles chez Solébrise'),
  toRequest('Accessibilité', 'Accessibilité du site Solébrise'),
];

function FooterAnchor({ link }: { link: FooterLink }) {
  return <Link href={link.href}>{link.label}</Link>;
}

/** Footer on a raised surface: brand, four link columns, a rule, then the legal line. */
export function Footer() {
  return (
    <footer className="app-footer" data-surface="container">
      <div className="app-footer__inner">
        <div className="app-footer__top">
          <div className="app-footer__brand">
            <Logo />
            <p className="m3-body-medium">{COMPANY_DATA.company.ambition}</p>
          </div>
          {COLUMNS.map(column => (
            <div key={column.title}>
              <h2 className="m3-label-large app-footer__title">{column.title}</h2>
              <ul className="app-footer__links m3-body-large">
                {column.links.map(link => (
                  <li key={link.label}>
                    <FooterAnchor link={link} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="app-footer__bottom m3-body-medium">
          <p>© {new Date().getFullYear()} Solébrise · Entreprise fictive, contenus générés par IA</p>
          <ul className="app-footer__legal">
            {LEGAL.map(link => (
              <li key={link.label}>
                <FooterAnchor link={link} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
