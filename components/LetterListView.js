import Link from 'next/link';
import BackToTop from '@/components/BackToTop';
import { CrumbTrail } from '@/components/Breadcrumbs';
import WordList from '@/components/WordList';
import { getLetterPageModel, LETTERS } from '@/lib/letter-list';
import { formatNumber } from '@/lib/site';

function Detail({ model }) {
  if (model.detail.type === 'only') {
    return (
      <p className="mb-6 text-gray-700">
        The only ENABLE words {model.detail.dir} {model.letter.toUpperCase()} are{' '}
        {model.detail.words.map((word, index) => (
          <span key={word}>
            {index > 0 ? ', ' : ''}
            {word.length >= 2 && word.length <= 15 ? (
              <Link href={`/unscramble/${word}`} className="font-medium text-blue-600 hover:underline">
                {word.toUpperCase()}
              </Link>
            ) : (
              word.toUpperCase()
            )}
          </span>
        ))}
        .
      </p>
    );
  }
  return <p className="mb-6 text-gray-700">{model.detail.text}</p>;
}

export default function LetterListView({ letter, mode, length = null }) {
  const model = getLetterPageModel(letter, mode, length);
  const upper = letter.toUpperCase();
  const dir = mode === 'starting' ? 'starting' : 'ending';

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <CrumbTrail items={model.crumbs} />

        <h1 className="mb-2 text-3xl font-bold text-gray-900">{model.heading}</h1>
        <p className="mb-2 text-gray-700">{model.lead}</p>
        <Detail model={model} />

        <div className="mb-8 flex flex-wrap gap-2">
          {LETTERS.map((item) => (
            <Link
              key={item}
              href={model.length
                ? `/${model.length}-letter-words-${dir}-with/${item}`
                : `/words-${dir}-with/${item}`}
              className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold transition-colors ${item === letter ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-blue-100 hover:text-blue-700'}`}
            >
              {item.toUpperCase()}
            </Link>
          ))}
        </div>

        {model.grouped && model.grouped.lengths.length > 1 ? (
          <div className="mb-6 flex flex-wrap gap-2">
            {model.grouped.lengths.map((len) => (
              <a
                key={len}
                href={`#length-${len}`}
                className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 transition-colors hover:bg-blue-100 hover:text-blue-700"
              >
                {len} letters ({formatNumber(model.grouped.groups.get(len).length)})
              </a>
            ))}
          </div>
        ) : null}

        {model.grouped
          ? model.grouped.lengths.map((len) => (
            <section key={len} id={`length-${len}`} className="mb-8">
              <h2 className="mb-3 border-b border-gray-200 pb-2 text-lg font-semibold text-gray-800">
                {len}-letter words {dir} with {upper} ({formatNumber(model.grouped.groups.get(len).length)})
              </h2>
              <WordList words={model.grouped.groups.get(len)} label={`${len}-letter words ${dir} with ${upper}`} />
            </section>
          ))
          : null}

        {!model.grouped && model.words.length > 0 ? (
          <WordList words={model.words} label={model.heading} />
        ) : null}

        <div className="mt-10 border-t border-gray-200 pt-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-800">Related word lists</h2>
          <div className="flex flex-wrap gap-3">
            {model.related.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-4 py-2 text-sm transition-colors ${item.href === '/' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-100 text-gray-700 hover:bg-blue-100 hover:text-blue-700'}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <footer className="mt-8 border-t border-gray-200 px-4 py-6 text-center text-sm text-gray-400">
        <p>© {new Date().getFullYear()} WordUnscrambler</p>
      </footer>
      <BackToTop />
    </main>
  );
}
