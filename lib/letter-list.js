import { enableWords, getEnableIndex } from '@/lib/dictionaries';
import { scrabbleScore } from '@/lib/scores';
import { formatNumber, pageMetadata } from '@/lib/site';

export const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

const TITLE = {
  starting: {
    0: (letter) => `Words Starting With ${letter} - Word List for Scrabble & WWF`,
    4: (letter) => `4 Letter Words Starting With ${letter} - Scrabble & Words with Friends List`,
    5: (letter) => `5 Letter Words Starting With ${letter} - Wordle & Scrabble Word List`,
    6: (letter) => `6 Letter Words Starting With ${letter} - Scrabble & Words with Friends List`,
    7: (letter) => `7 Letter Words Starting With ${letter} - Scrabble Bingo Word List`,
  },
  ending: {
    0: (letter) => `Words Ending With ${letter} - Word List for Scrabble & WWF`,
    4: (letter) => `4 Letter Words Ending With ${letter} - Scrabble & Words with Friends List`,
    5: (letter) => `5 Letter Words Ending With ${letter} - Wordle & Scrabble Word List`,
    6: (letter) => `6 Letter Words Ending With ${letter} - Scrabble & Words with Friends List`,
    7: (letter) => `7 Letter Words Ending With ${letter} - Scrabble Bingo Word List`,
  },
};

const TILE_NOTES = {
  j: 'J scores 8 in Scrabble and 10 in Words with Friends.',
  q: 'Q scores 10 in both Scrabble and Words with Friends.',
  x: 'X scores 8 in both Scrabble and Words with Friends.',
  z: 'Z scores 10 in both Scrabble and Words with Friends.',
  k: 'K scores 5 in both Scrabble and Words with Friends.',
};

const modelCache = new Map();

export function letterStaticParams() {
  return LETTERS.map((letter) => ({ letter }));
}

export function normalizeLetter(value) {
  const letter = String(value || '').toLowerCase();
  return /^[a-z]$/.test(letter) ? letter : null;
}

export function letterListPath(letter, mode, length = null) {
  if (!length) {
    return mode === 'starting' ? `/words-starting-with/${letter}` : `/words-ending-with/${letter}`;
  }
  const dir = mode === 'starting' ? 'starting' : 'ending';
  return `/${length}-letter-words-${dir}-with/${letter}`;
}

export function letterHeading(letter, mode, length = null) {
  const upper = letter.toUpperCase();
  const dir = mode === 'starting' ? 'Starting' : 'Ending';
  if (!length) return `Words ${dir} With ${upper}`;
  return `${length} Letter Words ${dir} With ${upper}`;
}

function directionPhrase(mode) {
  return mode === 'starting' ? 'starting with' : 'ending with';
}

function formatNames(words) {
  const shown = words.slice(0, 3).map((word) => word.toUpperCase());
  const extra = words.length - shown.length;
  if (extra > 0) return `${shown.join(', ')}, and ${formatNumber(extra)} more`;
  if (shown.length <= 1) return shown[0] || '';
  if (shown.length === 2) return `${shown[0]} and ${shown[1]}`;
  return `${shown[0]}, ${shown[1]}, and ${shown[2]}`;
}

function topScrabble(words) {
  let score = -1;
  let best = [];
  for (const word of words) {
    const value = scrabbleScore(word);
    if (value > score) {
      score = value;
      best = [word];
    } else if (value === score) {
      best.push(word);
    }
  }
  best.sort();
  return { score, words: best };
}

function buildLead(letter, mode, length, words) {
  const upper = letter.toUpperCase();
  const dir = directionPhrase(mode);
  const kind = length ? `${length}-letter ` : '';
  if (words.length === 0) return `ENABLE has no ${kind}words ${dir} ${upper}.`;
  if (words.length === 1) {
    const word = words[0];
    return `ENABLE has one ${kind}word ${dir} ${upper}: ${word.toUpperCase()}, worth ${scrabbleScore(word)} Scrabble points before any board bonus.`;
  }
  const top = topScrabble(words);
  const tie = top.words.length === 1 ? 'on' : 'tied by';
  return `ENABLE has ${formatNumber(words.length)} ${kind}words ${dir} ${upper}. The highest Scrabble tile total on this page is ${top.score}, ${tie} ${formatNames(top.words)}, before any board bonus.`;
}

function isStrictTop(letter, mode) {
  const table = mode === 'starting' ? getEnableIndex().byStart : getEnableIndex().byEnd;
  const count = table[letter].length;
  for (const key of Object.keys(table)) {
    if (key !== letter && table[key].length >= count) return false;
  }
  return count > 0;
}

function mostCommonLengthSentence(words) {
  const counts = new Map();
  for (const word of words) counts.set(word.length, (counts.get(word.length) || 0) + 1);
  let bestLen = 0;
  let bestCount = -1;
  for (const [len, count] of counts) {
    if (count > bestCount || (count === bestCount && len < bestLen)) {
      bestCount = count;
      bestLen = len;
    }
  }
  const noun = bestCount === 1 ? 'word' : 'words';
  return `The most common length in this list is ${bestLen} letters (${formatNumber(bestCount)} ${noun}).`;
}

function countedWords(count, length) {
  return `${formatNumber(count)} ${length}-letter ${count === 1 ? 'word' : 'words'}`;
}

function neighborSentence(letter, mode, length) {
  const prev = enableWords({ letter, mode, length: length - 1 }).length;
  const next = enableWords({ letter, mode, length: length + 1 }).length;
  const dir = directionPhrase(mode);
  return `ENABLE also has ${countedWords(prev, length - 1)} and ${countedWords(next, length + 1)} ${dir} ${letter.toUpperCase()}.`;
}

function buildDetail(letter, mode, length, words) {
  const upper = letter.toUpperCase();
  const dir = directionPhrase(mode);

  if (words.length === 0) {
    const all = enableWords({ letter, mode }).slice().sort();
    if (all.length === 0) return { type: 'text', text: `No word in the ENABLE list is ${dir} ${upper}.` };
    if (all.length <= 10) return { type: 'only', words: all, dir, letter };
    return {
      type: 'text',
      text: `ENABLE has ${formatNumber(all.length)} words ${dir} ${upper} at other lengths, but none with ${length} letters.`,
    };
  }

  if (letter === 'q' && mode === 'starting') {
    let qu = 0;
    for (const word of words) if (word.startsWith('qu')) qu += 1;
    const bare = words.length - qu;
    if (bare === 0) return { type: 'text', text: 'Every word on this page starts with QU.' };
    return {
      type: 'text',
      text: `${formatNumber(qu)} of the words on this page start with QU, and ${formatNumber(bare)} do not.`,
    };
  }

  if (letter === 'd' && mode === 'ending') {
    let ed = 0;
    for (const word of words) if (word.endsWith('ed')) ed += 1;
    if (ed > 0 && ed * 2 >= words.length) {
      return { type: 'text', text: `${formatNumber(ed)} of the words on this page end in -ed.` };
    }
  }

  if (letter === 'g' && mode === 'ending') {
    let ing = 0;
    for (const word of words) if (word.endsWith('ing')) ing += 1;
    if (ing > 0 && ing * 2 >= words.length) {
      return { type: 'text', text: `${formatNumber(ing)} of the words on this page end in -ing.` };
    }
  }

  if (!length && letter === 'x' && mode === 'starting') {
    const ending = getEnableIndex().byEnd.x.length;
    return {
      type: 'text',
      text: `More ENABLE words end in X (${formatNumber(ending)}) than start with it, and X scores 8 in both Scrabble and Words with Friends.`,
    };
  }

  if (!length && isStrictTop(letter, mode)) {
    const text = mode === 'starting'
      ? `More ENABLE words start with ${upper} than with any other letter.`
      : `More ENABLE words end in ${upper} than in any other letter.`;
    return { type: 'text', text };
  }

  if (!length && TILE_NOTES[letter]) return { type: 'text', text: TILE_NOTES[letter] };
  if (!length) return { type: 'text', text: mostCommonLengthSentence(words) };
  return { type: 'text', text: neighborSentence(letter, mode, length) };
}

function detailPlain(detail) {
  if (detail.type === 'text') return detail.text;
  const names = detail.words.map((word) => word.toUpperCase()).join(', ');
  return `The only ENABLE words ${detail.dir} ${detail.letter.toUpperCase()} are ${names}.`;
}

function groupByLength(words) {
  const groups = new Map();
  for (const word of words) {
    let group = groups.get(word.length);
    if (!group) {
      group = [];
      groups.set(word.length, group);
    }
    group.push(word);
  }
  return { groups, lengths: Array.from(groups.keys()).sort((a, b) => a - b) };
}

function crumbsFor(letter, mode, length) {
  const path = letterListPath(letter, mode, length);
  if (!length) {
    return [
      { name: 'Home', href: '/' },
      { name: letterHeading(letter, mode), href: path },
    ];
  }
  const dir = mode === 'starting' ? 'Starting' : 'Ending';
  return [
    { name: 'Home', href: '/' },
    { name: `${length} Letter Words`, href: letterListPath('a', mode, length) },
    { name: `${dir} With ${letter.toUpperCase()}`, href: path },
  ];
}

function relatedFor(letter, mode, length) {
  const upper = letter.toUpperCase();
  const other = mode === 'starting' ? 'ending' : 'starting';
  const items = [];
  const add = (targetMode, targetLength, label) => {
    if (targetLength && enableWords({ letter, mode: targetMode, length: targetLength }).length === 0) return;
    items.push({ href: letterListPath(letter, targetMode, targetLength), label });
  };
  if (length) {
    add(other, length, `${length} letter words ${other} with ${upper}`);
    add(mode, null, `All words ${mode === 'starting' ? 'starting' : 'ending'} with ${upper}`);
  } else {
    const dir = mode === 'starting' ? 'starting' : 'ending';
    add(other, null, `Words ${other === 'starting' ? 'starting' : 'ending'} with ${upper}`);
    add(mode, 5, `5 letter words ${dir} with ${upper}`);
    add(mode, 7, `7 letter words ${dir} with ${upper}`);
  }
  items.push({ href: '/', label: 'Unscramble letters →' });
  return items;
}

export function getLetterPageModel(letter, mode, length = null) {
  const key = `${mode}:${length || 0}:${letter}`;
  const cached = modelCache.get(key);
  if (cached) return cached;

  const words = enableWords({ letter, mode, length });
  const lead = buildLead(letter, mode, length, words);
  const detail = buildDetail(letter, mode, length, words);
  const extra = detailPlain(detail);
  const combined = `${lead} ${extra}`;
  const model = {
    letter,
    mode,
    length,
    words,
    grouped: length ? null : groupByLength(words),
    lead,
    detail,
    title: TITLE[mode][length || 0](letter.toUpperCase()),
    heading: letterHeading(letter, mode, length),
    path: letterListPath(letter, mode, length),
    crumbs: crumbsFor(letter, mode, length),
    related: relatedFor(letter, mode, length),
    description: combined.length > 320 ? lead : combined,
    noindex: words.length === 0,
  };
  modelCache.set(key, model);
  return model;
}

export function letterMetadata({ letter, mode, length = null }) {
  const model = getLetterPageModel(letter, mode, length);
  return pageMetadata({
    title: model.title,
    description: model.description,
    path: model.path,
    noindex: model.noindex,
  });
}

export function indexableLetterPaths() {
  const paths = [];
  for (const letter of LETTERS) {
    for (const mode of ['starting', 'ending']) {
      if (enableWords({ letter, mode }).length > 0) paths.push(letterListPath(letter, mode));
      for (const length of [4, 5, 6, 7]) {
        if (enableWords({ letter, mode, length }).length > 0) {
          paths.push(letterListPath(letter, mode, length));
        }
      }
    }
  }
  return paths;
}
