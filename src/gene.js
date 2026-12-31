// THE GENE. The first draws from a seed, identical at every size: key, tempo, two chord loops, two rhythms, two
// contours, a title and a crew. The 4K carries a byte-squeezed copy of exactly this; tools/test-gene.js proves they agree.
const PROGS = '0526 0565 0536 0356 0653 0654 0263 0253 0035 0362 5602 3625 5604 2605 2056 0256'.split(' ');
const MASKS = [18761, 5193, 5269, 21649, 6489, 17741, 5441, 21065]; // 16 steps, bit n = step n
const SY1 = 'neo hyp cry vec dra syn par ast vox zen qua lum'.split(' ');
const SY2 = 'tron dyne xis lux gon tek rax ion plex nova tix ria'.split(' ');
function gene(seed) {
  let s = seed >>> 0;
  const R = () => (s = (s * 69069 + 1) % 2 ** 32) / 2 ** 32, P = a => a[R() * a.length | 0], W = () => (P(SY1) + P(SY2)).toUpperCase();
  R(); R(); R();
  const g = { seed: seed >>> 0, key: R() * 12 | 0, tempo: R() }, i = R() * 16 | 0;
  g.A = [...PROGS[i]].map(Number); g.B = [...PROGS[(i + 1 + R() * 15 | 0) % 16]].map(Number); g.ma = P(MASKS); g.mb = P(MASKS);
  g.st = P([0, 2, 4]);
  g.ct = Array.from({ length: 32 }, () => P([-2, -1, -1, 1, 1, 2]));
  g.title = W(); g.crew = W();
  g.hue = [R(), R(), R()]; g.R = R; g.P = P; g.W = W;
  return g;
}
const SC = [0, 2, 3, 5, 7, 8, 10]; // natural minor; loops that begin on degree 2 sit in the relative major
const semi = d => SC[(d % 7 + 7) % 7] + 12 * Math.floor(d / 7);
// one bar of the motif over a chord: rhythm a or b, its contour walked from a chord tone, strong beats snapped to chord tones
function motif(g, bar, ch) {
  const m = bar & 1 ? g.mb : g.ma, o = []; let d = ch + g.st;
  for (let i = 0; i < 16; i++) if (m >> i & 1) { if (i) d += g.ct[i + (bar & 1) * 16]; if (!(i & 3)) d -= d - ch & 1; o.push([i, d]); }
  return o;
}
if (typeof module !== 'undefined') module.exports = { gene, motif, semi, SC, PROGS };
