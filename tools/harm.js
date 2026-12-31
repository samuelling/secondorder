// harm.js tier : for every idiom, how often do sustained notes grind a semitone apart, and how much of the lead sits in the chord?
const { compose, load } = require('./dump.js'); const t = +process.argv[2];
load(t).forEach((sp, i) => { let clash = 0, tot = 0, worst = {}, hi = 0, lo = 200; for (const sd of [0x1A2B3C4D, 0xC0FFEE, 9, 1234567, 0xBADA55, 0xFEED]) { const S = compose(t, i, sd), ev = S.ev.filter(e => e[2] >= 24 && e[3] >= 1.5);
  const at = {}; for (const e of ev) { if (e[1] != 'bell' || 1) { hi = Math.max(hi, e[2]); lo = Math.min(lo, e[2]); } for (let r = Math.ceil(e[0] / 2) * 2; r < e[0] + e[3]; r += 2) (at[r] = at[r] || []).push(e); }
  for (const r in at) { const a = at[r]; let bad = 0; for (let x = 0; x < a.length; x++) for (let y = x + 1; y < a.length; y++) { const d = Math.abs(a[x][2] - a[y][2]); if (d == 1 || d == 13) { bad = 1; const k = [a[x][1], a[y][1]].sort().join('/'); worst[k] = (worst[k] || 0) + 1; } } clash += bad; tot++; } }
  console.log(sp.label.padEnd(16), 'semitone clashes', (clash / tot * 100).toFixed(1) + '%', 'range', lo + '-' + hi, Object.entries(worst).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x.join(' ')).join(', ')); });
