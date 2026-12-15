import Form from 'next/form';
import Link from 'next/link';
import { MAX_MESSAGE_LENGTH } from '@/lib/chat/schema';
import { REQUEST_PATH, requestHref } from '@/components/shared/request-href';

export const HOME_SUGGESTIONS: readonly string[] = [
  'Installer des panneaux solaires',
  'Choisir une offre d’électricité verte',
  'Recharger ma voiture électrique à la maison',
  'Solébrise en chiffres',
];

/**
 * The request field of the home page: a GET form to /demande?q=…, so it also works
 * without JavaScript; next/form turns it into a client-side navigation.
 */
export function HomeSearch() {
  return (
    <div className="app-home-search">
      <Form action={REQUEST_PATH} role="search" className="app-search">
        <input
          className="m3-text-field"
          type="search"
          name="q"
          aria-label="Votre demande"
          placeholder="Ex. : je veux réduire ma facture d’énergie"
          required
          maxLength={MAX_MESSAGE_LENGTH}
          autoComplete="off"
        />
        <button type="submit" className="m3-button m3-button--medium">
          Construire ma page
        </button>
      </Form>
      <ul className="app-suggestions" aria-label="Suggestions">
        {HOME_SUGGESTIONS.map(suggestion => (
          <li key={suggestion}>
            <Link className="m3-chip" href={requestHref(suggestion)}>
              {suggestion}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
