// Vowel Counter Sprint entry: counts ASCII vowels and vowel-free lines.
// Reads the single test file from /input/<id>.in, writes /output/<id>.out.
// Single pass over the raw bytes with a 256-entry vowel table: no decoding,
// no regex, no splitting, no per-line allocation. Lines end at LF (byte 10)
// only; a trailing LF ends the last line without starting a new one, and a
// final line without LF still counts. CommonJS require and a direct
// openSync/readSync into an unpooled buffer keep startup and read overhead low.
const fs = require('node:fs');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const files = fs.readdirSync(inputDir);
const inName = files.find((f) => f.endsWith('.in')) || files[0];

const fd = fs.openSync(inputDir + '/' + inName, 'r');
const size = fs.fstatSync(fd).size;
const buf = Buffer.allocUnsafeSlow(size);
let n = 0;
while (n < size) {
  const r = fs.readSync(fd, buf, n, size - n, n);
  if (r === 0) break;
  n += r;
}
fs.closeSync(fd);

const T = new Uint8Array(256);
T[97] = 1; T[101] = 1; T[105] = 1; T[111] = 1; T[117] = 1;
T[65] = 1; T[69] = 1; T[73] = 1; T[79] = 1; T[85] = 1;

let vowels = 0;
let free = 0;
let has = 0;
let last = 10;
for (let i = 0; i < n; i++) {
  const b = buf[i];
  const v = T[b];
  vowels += v;
  has |= v;
  last = b;
  if (b === 10) {
    free += 1 - has;
    has = 0;
  }
}
if (last !== 10) free += 1 - has;

const outName = inName.endsWith('.in') ? inName.slice(0, -3) + '.out' : inName + '.out';
fs.writeFileSync(outputDir + '/' + outName, vowels + '\n' + free + '\n');
