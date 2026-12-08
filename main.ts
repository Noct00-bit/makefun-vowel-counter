// Vowel Counter Sprint entry: counts ASCII vowels and vowel-free lines.
// Reads the single test file from /input/<id>.in, writes /output/<id>.out.
// Lines end at LF (byte 10) only; a trailing LF ends the last line without
// starting a new one, and a final line without LF still counts.
//
// Counting runs on raw bytes (ASCII bytes never occur inside a multi-byte
// UTF-8 sequence, so no decoding is needed). The hot loop takes 8 bytes at
// a time: a SWAR zero-byte test on (word XOR 0x0a0a0a0a) detects whether
// any byte is LF. LF-free blocks are counted with four lookups into a
// 16-bit table holding the vowel count of each byte pair; blocks that do
// contain an LF fall back to an exact per-byte update, so the SWAR test's
// rare false positives cost a little speed, never correctness. CommonJS
// require and a direct openSync/readSync into an unpooled buffer (whose
// byteOffset is 0, keeping the Uint32Array view aligned) keep startup and
// read overhead low.
const fs = require('node:fs');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const entries = fs.readdirSync(inputDir, { withFileTypes: true });
const pick = entries.find((e) => e.isFile() && e.name.endsWith('.in'))
  || entries.find((e) => e.name.endsWith('.in'))
  || entries[0];
const inName = pick.name;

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

const VOWELS = [97, 101, 105, 111, 117, 65, 69, 73, 79, 85];
const T = new Uint8Array(256);
for (let k = 0; k < 10; k++) T[VOWELS[k]] = 1;
// T16[w] = vowel count of the two bytes of w, built sparsely.
const T16 = new Uint8Array(65536);
for (let k = 0; k < 10; k++) {
  const v = VOWELS[k];
  T16.fill(1, v << 8, (v + 1) << 8);
}
for (let k = 0; k < 10; k++) {
  const v = VOWELS[k];
  for (let hi = 0; hi < 256; hi++) T16[(hi << 8) | v] += 1;
}

let vowels = 0;
let free = 0;
let has = 0;

const words = n >>> 2;
if (words > 0) {
  const u32 = new Uint32Array(buf.buffer, buf.byteOffset, words);
  let j = 0;
  const lim = words - 1;
  for (; j < lim; j += 2) {
    const w0 = u32[j];
    const w1 = u32[j + 1];
    const x0 = w0 ^ 0x0a0a0a0a;
    const x1 = w1 ^ 0x0a0a0a0a;
    const lf = (((x0 - 0x01010101) & ~x0) | ((x1 - 0x01010101) & ~x1)) & 0x80808080;
    if (lf === 0) {
      const c = T16[w0 & 0xffff] + T16[w0 >>> 16] + T16[w1 & 0xffff] + T16[w1 >>> 16];
      vowels += c;
      has |= c;
    } else {
      for (let k = 0; k < 4; k++) {
        const b = (w0 >>> (k << 3)) & 0xff;
        const v = T[b];
        vowels += v;
        has = (has !== 0 ? 1 : 0) | v;
        if (b === 10) { free += has ^ 1; has = 0; }
      }
      for (let k = 0; k < 4; k++) {
        const b = (w1 >>> (k << 3)) & 0xff;
        const v = T[b];
        vowels += v;
        has = (has !== 0 ? 1 : 0) | v;
        if (b === 10) { free += has ^ 1; has = 0; }
      }
    }
  }
  for (; j < words; j++) {
    const w = u32[j];
    const x = w ^ 0x0a0a0a0a;
    if (((x - 0x01010101) & ~x & 0x80808080) === 0) {
      const c = T16[w & 0xffff] + T16[w >>> 16];
      vowels += c;
      has |= c;
    } else {
      for (let k = 0; k < 4; k++) {
        const b = (w >>> (k << 3)) & 0xff;
        const v = T[b];
        vowels += v;
        has = (has !== 0 ? 1 : 0) | v;
        if (b === 10) { free += has ^ 1; has = 0; }
      }
    }
  }
}
for (let i = words << 2; i < n; i++) {
  const b = buf[i];
  const v = T[b];
  vowels += v;
  has = (has !== 0 ? 1 : 0) | v;
  if (b === 10) { free += has ^ 1; has = 0; }
}
if (n > 0 && buf[n - 1] !== 10 && has === 0) free++;

const outName = inName.endsWith('.in') ? inName.slice(0, -3) + '.out' : inName + '.out';
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputDir + '/' + outName, vowels + '\n' + free + '\n');
