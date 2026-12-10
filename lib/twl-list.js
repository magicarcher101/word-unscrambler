import fs from 'fs';
import path from 'path';

let words = null;

// Literal filename so the server bundle traces twl.json only.
export function getTwlWords() {
  if (words) return words;
  const filePath = path.join(process.cwd(), 'public', 'dictionaries', 'twl.json');
  words = JSON.parse(fs.readFileSync(filePath, 'utf8')).map((word) => String(word).toLowerCase());
  return words;
}
