import type { ReactNode } from 'react';
import { Footer } from '@/components/shared/Footer';
import { Header } from '@/components/shared/Header';

/** The site frame: header and footer around the home page and the generated pages. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-site">
      <a className="app-skip-link m3-link" href="#contenu">
        Aller au contenu
      </a>
      <Header />
      <main id="contenu" className="app-site__main">
        {children}
      </main>
      <Footer />
    </div>
  );
}
