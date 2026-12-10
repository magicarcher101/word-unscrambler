import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { HOME_FAQS, POPULAR_GROUPS, homeStructuredData } from '@/lib/home-content';

export function HomeStructuredData() {
  return <JsonLd data={homeStructuredData()} />;
}

export function PopularUnscrambles() {
  return (
    <section className="mx-auto max-w-4xl border-b border-gray-100 px-4 py-8">
      <h2 className="mb-1 text-xl font-bold text-gray-800">Popular unscrambles</h2>
      <p className="mb-4 text-sm text-gray-500">Common words. Words in one group use the same letters.</p>
      <ul className="flex flex-wrap gap-2">
        {POPULAR_GROUPS.map((group) => (
          <li key={group[0]} className="flex flex-wrap items-center gap-x-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm">
            {group.map((word, index) => (
              <span key={word} className="inline-flex items-center">
                {index > 0 ? <span className="mr-1 text-gray-300" aria-hidden="true">·</span> : null}
                <Link href={`/unscramble/${word}`} className="font-medium text-blue-700 hover:underline">
                  {word.toUpperCase()}
                </Link>
              </span>
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HomeFaq() {
  return (
    <section className="mx-auto max-w-3xl border-b border-gray-100 px-4 py-10">
      <h2 className="mb-4 text-xl font-semibold text-gray-800">Questions</h2>
      <dl className="space-y-5">
        {HOME_FAQS.map((item) => (
          <div key={item.question}>
            <dt className="font-semibold text-gray-900">{item.question}</dt>
            <dd className="mt-1 text-gray-700">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
