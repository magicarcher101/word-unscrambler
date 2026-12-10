import { scrabbleScore } from '@/lib/scores';

function pointsClass(score) {
  if (score >= 15) return 'pts pts-hi';
  if (score >= 10) return 'pts pts-mid';
  if (score >= 6) return 'pts pts-ok';
  return 'pts';
}

function wordHtml(word, withScores) {
  if (!/^[a-z]+$/.test(word)) return '';
  if (word.length < 2 || word.length > 15) return `<span class="plain">${word}</span>`;
  if (!withScores) return `<a href="/unscramble/${word}">${word}</a>`;
  const score = scrabbleScore(word);
  return `<a href="/unscramble/${word}">${word} <span class="${pointsClass(score)}">${score}</span></a>`;
}

// One HTML string, not a React node per word. The A–Z pages list tens of
// thousands of words; repeating utility classes on each one made them several
// megabytes. Anchors are plain so the browser does not prefetch every word.
export default function WordList({ words, withScores = false, label = 'Words' }) {
  const html = words.map((word) => wordHtml(word, withScores)).join('');
  return (
    <div
      className="word-list"
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
