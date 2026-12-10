import { getTwlWords } from '@/lib/dictionaries';
import { scrabbleScore, wwfScore } from '@/lib/scores';
import { formatNumber } from '@/lib/site';

let anagramIndex = null;
const summaryCache = new Map();

function sortKey(word) {
  return word.split('').sort().join('');
}

export function getAnagramIndex() {
  if (anagramIndex) return anagramIndex;
  const index = new Map();
  for (const word of getTwlWords()) {
    if (!/^[a-z]+$/.test(word)) continue;
    const key = sortKey(word);
    let bucket = index.get(key);
    if (!bucket) {
      bucket = [];
      index.set(key, bucket);
    }
    bucket.push(word);
  }
  anagramIndex = index;
  return index;
}

function findAllWords(letters) {
  const index = getAnagramIndex();
  const n = letters.length;
  const results = new Set();
  const seen = new Set();
  for (let mask = 1; mask < (1 << n); mask += 1) {
    let sub = '';
    for (let i = 0; i < n; i += 1) if (mask & (1 << i)) sub += letters[i];
    const key = sortKey(sub);
    if (seen.has(key)) continue;
    seen.add(key);
    const hits = index.get(key);
    if (hits) for (const word of hits) results.add(word);
  }
  return Array.from(results);
}

function pushBest(current, score, word) {
  if (score > current.score) {
    current.score = score;
    current.words = [word];
  } else if (score === current.score) {
    current.words.push(word);
  }
}

function summarize(letters, words) {
  const groups = new Map();
  const bestScrabble = { score: -1, words: [] };
  const bestWwf = { score: -1, words: [] };

  for (const word of words) {
    pushBest(bestScrabble, scrabbleScore(word), word);
    pushBest(bestWwf, wwfScore(word), word);
    let group = groups.get(word.length);
    if (!group) {
      group = [];
      groups.set(word.length, group);
    }
    group.push(word);
  }

  for (const group of groups.values()) {
    group.sort((a, b) => scrabbleScore(b) - scrabbleScore(a) || a.localeCompare(b));
  }

  const lengths = Array.from(groups.keys()).sort((a, b) => b - a);
  const longestLength = lengths[0] || 0;
  const longestWords = longestLength ? groups.get(longestLength).slice() : [];
  bestScrabble.words.sort();
  bestWwf.words.sort();

  const sameLength = groups.get(letters.length) || [];
  const anagrams = sameLength.filter((word) => word !== letters).sort();

  return {
    letters,
    total: words.length,
    groups,
    lengths,
    longestLength,
    longestWords,
    bestScrabble,
    bestWwf,
    anagrams,
    rackScrabble: scrabbleScore(letters),
    rackWwf: wwfScore(letters),
  };
}

export function unscramble(letters) {
  const cached = summaryCache.get(letters);
  if (cached) return cached;
  if (summaryCache.size > 4000) summaryCache.clear();
  const summary = summarize(letters, findAllWords(letters));
  summaryCache.set(letters, summary);
  return summary;
}

function nameList(words) {
  const shown = words.slice(0, 3).map((word) => word.toUpperCase());
  const extra = words.length - shown.length;
  if (extra > 0) return `${shown.join(', ')}, and ${formatNumber(extra)} more`;
  if (shown.length <= 1) return shown[0] || '';
  if (shown.length === 2) return `${shown[0]} and ${shown[1]}`;
  return `${shown[0]}, ${shown[1]}, and ${shown[2]}`;
}

export function describeUnscramble(summary) {
  const upper = summary.letters.toUpperCase();
  if (summary.total === 0) return `No word in the TWL Scrabble list can be made from ${upper}.`;
  const verb = summary.longestWords.length === 1 ? 'is' : 'include';
  return `${formatNumber(summary.total)} TWL words can be made from ${upper}. The longest ${verb} ${nameList(summary.longestWords)}. Scores are tile values before board bonuses.`;
}

export function getStaticUnscrambleWords() {
  const seen = new Set();
  const words = [];
  for (const word of getTwlWords()) {
    if (word.length !== 3 || seen.has(word) || !/^[a-z]{3}$/.test(word)) continue;
    seen.add(word);
    words.push(word);
  }
  return words;
}

// 3–5 letter TWL words only. The word itself is a TWL result, so these URLs
// are not empty. Do not widen the length range.
export function getSitemapUnscrambleWords() {
  const seen = new Set();
  const words = [];
  for (const word of getTwlWords()) {
    if (word.length < 3 || word.length > 5 || seen.has(word) || !/^[a-z]+$/.test(word)) continue;
    seen.add(word);
    words.push(word);
  }
  return words;
}
