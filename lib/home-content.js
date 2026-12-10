import { absoluteUrl } from '@/lib/site';

export const HOME_TITLE = 'Word Unscrambler for Scrabble and Words with Friends';

export const HOME_PARAGRAPHS = [
  'Type 2 to 15 letters from your rack.',
  'This word unscrambler lists every word those letters can spell in the TWL Scrabble list, including shorter words.',
  "The number beside each result is that word's Scrabble tile score, before any board bonus.",
];

export const HOME_LEAD = HOME_PARAGRAPHS.join(' ');

// First two sentences of the visible lead.
export const HOME_DESCRIPTION = `${HOME_PARAGRAPHS[0]} ${HOME_PARAGRAPHS[1]}`;

export const POPULAR_GROUPS = [
  ['listen', 'silent', 'enlist'],
  ['earth', 'heart'],
  ['stone', 'notes', 'tones'],
  ['least', 'slate', 'steal', 'tales'],
  ['crate', 'trace', 'react'],
  ['stare', 'tears', 'rates'],
  ['angel', 'angle'],
  ['below', 'elbow'],
  ['night', 'thing'],
];

export const HOME_FAQS = [
  {
    question: 'What does the word unscrambler return?',
    answer: 'Enter 2 to 15 letters and press Go. The next page lists every TWL word those letters can spell, including shorter words, with a Scrabble tile score beside each word.',
  },
  {
    question: 'Which word list does it use?',
    answer: 'Unscramble pages use TWL, the Scrabble word list for the US, Canada, and Thailand. The A–Z lists use ENABLE, which this site uses as the Words with Friends list. Some words are in only one of those lists.',
  },
  {
    question: 'Do the scores include board bonuses?',
    answer: 'No. Scores are the face value of the tiles. The small number on a tile or beside a word is Scrabble. The summary also gives a Words with Friends total. Board squares, the 50-point Scrabble bingo, and blank tiles are not included.',
  },
];

export function homeStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'WordUnscrambler',
        url: absoluteUrl('/'),
        description: HOME_LEAD,
      },
      {
        '@type': 'WebApplication',
        name: 'Word Unscrambler',
        url: absoluteUrl('/'),
        description: HOME_LEAD,
      },
      {
        '@type': 'FAQPage',
        mainEntity: HOME_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };
}
