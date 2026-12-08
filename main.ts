// Vowel Counter Sprint entry: counts ASCII vowels and vowel-free lines.
// Reads the single test file from /input/<id>.in, writes /output/<id>.out.
// Single pass over the raw bytes with a 256-entry vowel table: no decoding,
// no regex, no splitting, no per-line allocation. Lines end at LF (byte 10)
// only; a trailing LF ends the last line without starting a new one, and a
// final line without LF still counts.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const files = readdirSync(inputDir);
const inName = files.find((f) => f.endsWith('.in')) || files[0];
const buf = readFileSync(inputDir + '/' + inName);
const u = new Uint8Array(buf.buffer, buf.byteOffset, buf.length);
const n = u.length;

const T = new Uint8Array(256);
T[97] = 1; T[101] = 1; T[105] = 1; T[111] = 1; T[117] = 1;
T[65] = 1; T[69] = 1; T[73] = 1; T[79] = 1; T[85] = 1;

let vowels = 0;
let free = 0;
let has = 0;
let last = 10;
for (let i = 0; i < n; i++) {
  const b = u[i];
  const v = T[b];
  vowels += v;
  has |= v;
  last = b;
  if (b === 10) {
    free += 1 - has;
    has = 0;
  }
}
// A final line with no LF still counts; empty input (last stays 10) has none.
if (last !== 10) free += 1 - has;

const outName = inName.endsWith('.in') ? inName.slice(0, -3) + '.out' : inName + '.out';
writeFileSync(outputDir + '/' + outName, vowels + '\n' + free + '\n');
