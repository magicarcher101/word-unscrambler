// Face value of the tiles only. No board squares, bingo bonus, or blanks.

export const SCRABBLE_SCORES = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8,
  k: 5, l: 1, m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1,
  u: 1, v: 4, w: 4, x: 8, y: 4, z: 10,
};

export const WWF_SCORES = {
  a: 1, b: 4, c: 4, d: 2, e: 1, f: 4, g: 3, h: 3, i: 1, j: 10,
  k: 5, l: 2, m: 4, n: 2, o: 1, p: 4, q: 10, r: 1, s: 1, t: 1,
  u: 2, v: 5, w: 4, x: 8, y: 3, z: 10,
};

export function tileScore(word, table) {
  let total = 0;
  const letters = String(word || '').toLowerCase();
  for (let i = 0; i < letters.length; i += 1) total += table[letters[i]] || 0;
  return total;
}

export function scrabbleScore(word) {
  return tileScore(word, SCRABBLE_SCORES);
}

export function wwfScore(word) {
  return tileScore(word, WWF_SCORES);
}
