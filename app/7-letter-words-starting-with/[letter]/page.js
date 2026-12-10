import { notFound } from 'next/navigation';
import LetterListView from '@/components/LetterListView';
import { letterMetadata, letterStaticParams, normalizeLetter } from '@/lib/letter-list';

export const dynamicParams = false;
export const generateStaticParams = letterStaticParams;

export async function generateMetadata({ params }) {
  const { letter } = await params;
  const normalized = normalizeLetter(letter);
  if (!normalized) return {};
  return letterMetadata({ letter: normalized, mode: 'starting', length: 7 });
}

export default async function Page({ params }) {
  const { letter } = await params;
  const normalized = normalizeLetter(letter);
  if (!normalized) notFound();
  return <LetterListView letter={normalized} mode="starting" length={7} />;
}
