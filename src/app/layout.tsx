import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/bricolage-grotesque/index.css';
import '@fontsource-variable/figtree/index.css';
import { APPEARANCE_SCRIPT } from '@/components/shared/appearance';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Solébrise : votre page sur mesure', template: '%s | Solébrise' },
  description: 'Démonstration : les pages d’un fournisseur d’énergie fictif, construites par un LLM avec A2UI et Material 3.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* Sets data-theme before the first paint (no flash of the wrong appearance). */}
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
