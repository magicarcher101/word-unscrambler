import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import { GoogleAnalytics } from '@next/third-parties/google';
import { HOME_DESCRIPTION, HOME_TITLE } from '@/lib/home-content';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: '%s | WordUnscrambler',
  },
  description: HOME_DESCRIPTION,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <link rel="sitemap" type="application/xml" href={`${SITE_URL}/sitemap.xml`} />
        <Header />
        {children}
      </body>
      <GoogleAnalytics gaId="G-00PK9M8NFM" />
    </html>
  );
}
