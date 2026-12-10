import UnscrambleForm from '@/components/UnscrambleForm';
import HomepageSections from '@/components/HomepageSections';
import { HomeStructuredData, PopularUnscrambles } from '@/components/HomeExtras';
import { HOME_DESCRIPTION, HOME_LEAD, HOME_TITLE } from '@/lib/home-content';
import { pageMetadata } from '@/lib/site';

const metadataBase = pageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: '/',
});

export const metadata = {
  ...metadataBase,
  title: { absolute: HOME_TITLE },
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <HomeStructuredData />
      <section className="bg-gradient-to-b from-blue-50 to-white px-4 py-12">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="mb-3 text-4xl font-bold text-gray-900">Word Unscrambler</h1>
          <p className="mb-8 text-lg text-gray-600">{HOME_LEAD}</p>
          <UnscrambleForm navigateOnSubmit />
        </div>
      </section>

      <PopularUnscrambles />
      <HomepageSections includeFaq />
    </main>
  );
}
