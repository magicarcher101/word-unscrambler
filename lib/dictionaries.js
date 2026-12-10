import fs from 'fs';
import path from 'path';

let enableWordsCache = null;

// Literal filename so letter-list routes trace enable.json only, not every dictionary.
export function getEnableWords() {
  if (enableWordsCache) return enableWordsCache;
  const filePath = path.join(process.cwd(), 'public', 'dictionaries', 'enable.json');
  enableWordsCache = JSON.parse(fs.readFileSync(filePath, 'utf8')).map((word) => String(word).toLowerCase());
  return enableWordsCache;
}

let enableIndex = null;

export function getEnableIndex() {
  if (enableIndex) return enableIndex;
  const byStart = {};
  const byEnd = {};
  for (let i = 0; i < 26; i += 1) {
    const letter = String.fromCharCode(97 + i);
    byStart[letter] = [];
    byEnd[letter] = [];
  }
  for (const word of getEnableWords()) {
    if (!/^[a-z]+$/.test(word)) continue;
    const start = byStart[word[0]];
    const end = byEnd[word[word.length - 1]];
    if (start) start.push(word);
    if (end) end.push(word);
  }
  enableIndex = { byStart, byEnd };
  return enableIndex;
}

export function enableWords({ letter, mode, length = null }) {
  const index = getEnableIndex();
  const all = (mode === 'ending' ? index.byEnd : index.byStart)[letter] || [];
  if (!length) return all;
  const matched = [];
  for (const word of all) if (word.length === length) matched.push(word);
  return matched;
}
