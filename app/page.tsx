import type { Metadata } from 'next';
import Portfolio from '@/components/portfolio/Portfolio';

const TITLE = 'Avinash — Business, Technology, Things Built';
const DESCRIPTION =
  'Avinash is an independent entrepreneur working across digital products and digital content operations. He builds Reelay, a live console that relays TikToks to Instagram as Reels, and continues to develop his clipping business.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'Avinash',
    'independent entrepreneur',
    'digital builder',
    'content operations',
    'content clipping campaigns',
    'creator ecosystems',
    'workflow automation',
    'product experimentation',
    'Reelay',
    'TikTok to Instagram Reels',
    'AI experiments',
    'Android assistant concepts',
  ],
  authors: [{ name: 'Avinash' }],
  creator: 'Avinash',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Avinash — Portfolio',
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Avinash',
  jobTitle: 'Independent Entrepreneur and Digital Builder',
  description:
    'Avinash works across business and technology: digital products, digital content operations, automation and AI experiments.',
  knowsAbout: [
    'Digital entrepreneurship',
    'Business models',
    'Content operations',
    'Content clipping campaigns',
    'Content distribution',
    'Workflow automation',
    'Product development',
    'AI API integration',
    'Android assistant concepts',
    'Product experimentation',
  ],
  email: 'mailto:avinashactuallyexists@gmail.com',
  sameAs: ['https://github.com/jharakhi368-cpu'],
  owns: [
    {
      '@type': 'CreativeWork',
      name: 'Reelay',
      description: 'A live TikTok-to-Instagram Reels relay console.',
      url: 'https://reelay-r1eg.onrender.com/login',
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        // Structured data describes only the facts supplied for this portfolio.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <Portfolio />
    </>
  );
}
