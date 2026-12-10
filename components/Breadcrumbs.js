import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { absoluteUrl } from '@/lib/site';

export function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  };
}

export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-500">
      <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 p-0">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.href}-${index}`} className="flex items-center gap-x-2">
              {index > 0 ? <span aria-hidden="true">›</span> : null}
              {item.href && !last ? (
                <Link href={item.href} className="hover:text-blue-600">{item.name}</Link>
              ) : (
                <span>{item.name}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function CrumbTrail({ items }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(items)} />
      <Breadcrumbs items={items} />
    </>
  );
}
