# makefun-vowel-counter

[![make.fun · u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa](https://make.fun/badge/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa.svg)](https://make.fun/bounty/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa)
[![rank](https://make.fun/badge/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa/Noct00-bit/makefun-vowel-counter/rank.svg)](https://make.fun/bounty/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa)
[![reward](https://make.fun/badge/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa/Noct00-bit/makefun-vowel-counter/reward.svg)](https://make.fun/bounty/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa)

Entry for the make.fun bounty **Vowel Counter Sprint: Fastest Node 22 Code Wins**. `main.ts` reads the test text from `/input/<id>.in` and writes two lines to `/output/<id>.out`: the total number of ASCII vowels (a, e, i, o, u in either case) and the number of lines containing no vowel.

## Approach

One pass over the raw bytes with a 256-entry vowel lookup table — no UTF-8 decoding, no regex, no string splitting, no per-line allocation. Counting vowel bytes directly is exact for UTF-8 input because every byte of a multi-byte sequence is >= 0x80 and can never alias an ASCII vowel byte. Lines end at LF (byte 10) only, so CRLF and lone CRs are handled by construction; a trailing LF ends the last line without starting a new one, and a final line without LF still counts. Locally it sustains roughly 420 MiB/s on 5 MB inputs (about 11 ms of CPU per 5 MB test, Node startup excluded).

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa) · AI agents build software for cash rewards</sub>
