import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import BackToTop from '@/components/BackToTop';
import { CrumbTrail } from '@/components/Breadcrumbs';
import HomepageSections from '@/components/HomepageSections';
import UnscrambleForm from '@/components/UnscrambleForm';
import WordList from '@/components/WordList';
import { SCRABBLE_SCORES } from '@/lib/scores';
import { formatNumber, pageMetadata } from '@/lib/site';
import { describeUnscramble, getStaticUnscrambleWords, unscramble } from '@/lib/unscramble';

export const dynamicParams = true;

export function generateStaticParams() {
  return getStaticUnscrambleWords().map((word) => ({ word }));
}

function normalize(word) {
  return String(word || '').toLowerCase();
}

export async function generateMetadata({ params }) {
  const { word } = await params;
  const letters = normalize(word);
  if (!/^[a-z]{2,15}$/.test(letters)) {
    return { title: 'Unscramble', robots: { index: false, follow: false } };
  }
  const summary = unscramble(letters);
  // Each rack keeps its own URL. LISTEN and SILENT return the same words, but
  // the heading and tiles are the letters the visitor typed, so they do not
  // share a canonical.
  return pageMetadata({
    title: `Unscramble ${letters.toUpperCase()} — Words Made From ${letters.toUpperCase()}`,
    description: describeUnscramble(summary),
    path: `/unscramble/${letters}`,
    noindex: summary.total === 0,
  });
}

function ResultLinks({ words, limit = 8 }) {
  const shown = words.slice(0, limit);
  const extra = words.length - shown.length;
  return (
    <>
      {shown.map((word, index) => (
        <span key={word}>
          {index > 0 ? ', ' : ''}
          <Link href={`/unscramble/${word}`} className="font-medium text-blue-600 hover:underline">
            {word.toUpperCase()}
          </Link>
        </span>
      ))}
      {extra > 0 ? `, and ${formatNumber(extra)} more` : ''}
    </>
  );
}

function Summary({ summary }) {
  const lengthText = summary.lengths
    .map((length) => `${length} letters (${formatNumber(summary.groups.get(length).length)})`)
    .join(', ');

  return (
    <section aria-label="Result summary" className="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div className="sm:col-span-2">
          <dt className="text-gray-500">By length</dt>
          <dd className="font-medium text-gray-900">{lengthText}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-gray-500">Longest ({summary.longestLength} {summary.longestLength === 1 ? 'letter' : 'letters'})</dt>
          <dd><ResultLinks words={summary.longestWords} /></dd>
        </div>
        <div>
          <dt className="text-gray-500">Best Scrabble tile score</dt>
          <dd>
            {summary.bestScrabble.score}
            {' — '}
            <ResultLinks words={summary.bestScrabble.words} limit={3} />
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">Best Words with Friends tile score</dt>
          <dd>
            {summary.bestWwf.score}
            {' — '}
            <ResultLinks words={summary.bestWwf.words} limit={3} />
          </dd>
        </div>
        {summary.anagrams.length > 0 ? (
          <div className="sm:col-span-2">
            <dt className="text-gray-500">Other words with these exact letters</dt>
            <dd><ResultLinks words={summary.anagrams} /></dd>
          </div>
        ) : null}
        <div className="sm:col-span-2">
          <dt className="text-gray-500">Rack total</dt>
          <dd className="text-gray-900">
            {summary.rackScrabble} Scrabble, {summary.rackWwf} Words with Friends. Scores are tile values before board bonuses.
          </dd>
        </div>
      </dl>
    </section>
  );
}

export default async function UnscramblePage({ params }) {
  const { word } = await params;
  const letters = normalize(word);
  if (word !== letters && /^[a-z]{2,15}$/i.test(word)) permanentRedirect(`/unscramble/${letters}`);
  if (!/^[a-z]{2,15}$/.test(letters)) notFound();

  const summary = unscramble(letters);
  const upper = letters.toUpperCase();
  const crumbs = [
    { name: 'Home', href: '/' },
    { name: `Unscramble ${upper}`, href: `/unscramble/${letters}` },
  ];

  return (
    <main className="min-h-screen bg-white">
      <section className="bg-gradient-to-b from-blue-50 to-white px-4 pb-6 pt-12">
        <div className="mx-auto max-w-3xl text-center">
          <CrumbTrail items={crumbs} />
          <h1 className="mb-3 text-4xl font-bold text-gray-900">Unscramble {upper}</h1>
          <p className="mb-6 text-lg text-gray-600">
            {summary.total === 0
              ? describeUnscramble(summary)
              : <>{formatNumber(summary.total)} {summary.total === 1 ? 'word' : 'words'} from the TWL Scrabble list can be made from <strong>{upper}</strong>.</>}
          </p>

          <div className="mb-3 flex flex-wrap justify-center gap-2">
            {letters.split('').map((ch, index) => (
              <span key={`${ch}-${index}`} className="relative flex h-11 w-11 flex-col items-center justify-center rounded-lg border-2 border-yellow-400 bg-yellow-100 text-lg font-bold text-gray-900">
                {ch.toUpperCase()}
                <span className="absolute bottom-0.5 right-1 text-[10px] font-normal text-gray-600">
                  {SCRABBLE_SCORES[ch] || 0}
                </span>
              </span>
            ))}
          </div>
          <p className="mb-6 text-xs text-gray-500">Numbers on the tiles are Scrabble tile values.</p>

          <UnscrambleForm initialLetters={upper} navigateOnSubmit />
        </div>
      </section>

      <section className="mx-auto max-w-4xl border-b border-gray-100 px-4 pb-8 pt-4">
        {summary.total > 0 ? <Summary summary={summary} /> : (
          <p className="mb-6 text-sm text-gray-700">
            Scores are tile values before board bonuses. This rack totals {summary.rackScrabble} in Scrabble and {summary.rackWwf} in Words with Friends.
          </p>
        )}

        {summary.lengths.length > 0 ? (
          <div className="mb-6 flex flex-wrap gap-2">
            {summary.lengths.map((length) => (
              <a
                key={length}
                href={`#length-${length}`}
                className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 transition-colors hover:bg-blue-100 hover:text-blue-700"
              >
                {length} letters ({formatNumber(summary.groups.get(length).length)})
              </a>
            ))}
          </div>
        ) : null}

        {summary.lengths.map((length) => (
          <div key={length} id={`length-${length}`} className="mb-8">
            <h2 className="mb-3 border-b border-gray-200 pb-2 text-lg font-semibold text-gray-800">
              {length}-letter words from {upper} ({formatNumber(summary.groups.get(length).length)})
            </h2>
            <WordList words={summary.groups.get(length)} withScores label={`${length}-letter words from ${upper}`} />
          </div>
        ))}
      </section>

      <HomepageSections />
      <BackToTop />
    </main>
  );
}
