import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { GeneratedPage } from '@/components/generated-page/GeneratedPage';
import { readRequest } from '@/components/shared/request-href';

interface Props {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const request = readRequest((await searchParams).q);
  return { title: request ?? 'Votre demande' };
}

/** /demande?q=… : the page of one request, built by the model in the browser. */
export default async function RequestPage({ searchParams }: Props) {
  const request = readRequest((await searchParams).q);
  if (!request) redirect('/');
  // A new request gets a new page (and a new model call).
  return <GeneratedPage key={request} question={request} />;
}
