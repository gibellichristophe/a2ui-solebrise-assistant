import Link from 'next/link';
import { AppearanceSwitch } from './AppearanceSwitch';
import { Logo } from './Logo';
import { AUDIENCES, MAIN_NAV, Navbar } from './Navbar';
import { requestHref } from './request-href';

/** The audiences on a raised surface, then the logo, the navigation and the actions. */
export function Header() {
  return (
    <header>
      <div data-surface="container">
        <Navbar entries={AUDIENCES} label="Publics" className="app-header__audiences" small />
      </div>
      <div className="app-header__main">
        <Link className="app-header__home" href="/" aria-label="Solébrise, accueil">
          <Logo />
        </Link>
        <Navbar entries={MAIN_NAV} label="Navigation principale" className="app-header__nav" />
        <div className="app-header__actions">
          <AppearanceSwitch />
          <Link className="m3-button m3-button--tonal app-header__login" href={requestHref('Accéder à mon espace client Solébrise')}>
            Se connecter
          </Link>
          <Link className="m3-button" href={requestHref('Devenir client Solébrise')}>
            Devenir client
          </Link>
        </div>
      </div>
    </header>
  );
}
